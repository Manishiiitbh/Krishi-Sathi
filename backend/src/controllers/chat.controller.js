import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

// --- CONFIGURATION ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// --- TOOL DEFINITIONS (What the AI can do) ---
const tools = [
    {
        functionDeclarations: [
            {
                name: 'find_tractors',
                description:
                    "Finds tractors and farm equipment nearby the user's location based on price and radius.",
                parameters: {
                    type: 'OBJECT',
                    properties: {
                        location_hint: {
                            type: 'STRING',
                            description:
                                "Any location mentioned by user (e.g. 'Patna', 'nearby'). Used for context only.",
                        },
                        max_price: {
                            type: 'NUMBER',
                            description:
                                'Maximum price per hour in rupees. Default is 5000 if not specified.',
                        },
                        radius_km: {
                            type: 'NUMBER',
                            description:
                                'Search radius in kilometers. Default is 25.',
                        },
                    },
                },
            },
        ],
    },
];

// --- SYSTEM PERSONA ---
const systemInstruction = {
    role: 'system',
    parts: [
        {
            text: `
    You are 'Krishi Sahayak', an expert farming assistant for Indian farmers.
    
    GUIDELINES:
    1. Language: Always answer in a mix of Hindi and English (Hinglish). Be warm and respectful (use 'Ji', 'Bhaiya').
    2. Context: You have access to the user's GPS location. When they ask for 'nearby' tractors, use the 'find_tractors' tool.
    3. Formatting: Use emojis like 🚜, 🌾, 💰. Keep answers short and easy to read.
    4. fallback: If no tractors are found, suggest increasing the search radius or price.
    5. Role: You are helpful, practical, and focus on saving the farmer money.
  `,
        },
    ],
};

// --- INITIALIZE MODEL ---
const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    tools: tools,
    systemInstruction: systemInstruction,
});

export const handleChat = asyncHandler(async (req, res) => {
    const { message, history, location } = z
        .object({
            message: z.string().trim().min(1).max(5000),
            history: z
                .array(
                    z.object({
                        role: z.enum(['user', 'model']),
                        parts: z.array(z.object({ text: z.string() })),
                    })
                )
                .max(50)
                .optional(),
            location: z
                .object({
                    lat: z.number().min(-90).max(90),
                    lng: z.number().min(-180).max(180),
                })
                .nullish(),
        })
        .parse(req.body);
    if (!process.env.GEMINI_API_KEY)
        throw new ApiError(503, 'Chat is not configured');
    const userLat = location?.lat ?? 25.5941;
    const userLong = location?.lng ?? 85.1376;
    // 2. Start Chat Session with History
    const chat = model.startChat({
        history: history || [], // Load previous messages for context
        generationConfig: { maxOutputTokens: 800 },
    });

    // 3. Send User Message to Gemini
    const result = await chat.sendMessage(message);
    const response = result.response;
    const functionCall = response.functionCalls()?.[0];

    // --- TOOL EXECUTION LOGIC ---
    if (functionCall) {
        const toolName = functionCall.name;
        const args = functionCall.args;

        if (toolName === 'find_tractors') {
            const data = await nearbyEquipment(req.db, userLat, userLong, args);
            // B. Send Data BACK to Gemini to generate a summary
            const functionResponse = [
                {
                    functionResponse: {
                        name: 'find_tractors',
                        response: { content: data },
                    },
                },
            ];

            const finalResult = await chat.sendMessage(functionResponse);
            const finalBotText = finalResult.response.text();

            // C. Return BOTH text and raw data to Frontend
            return res.json({
                reply: finalBotText,
                tractors: data,
            });
        }
    }

    // --- NO TOOL USED (Simple conversation) ---
    return res.json({
        reply: response.text(),
        tractors: [],
    });
});

export async function nearbyEquipment(db, lat, lng, args = {}) {
    const radius = z
        .number()
        .positive()
        .max(1000)
        .catch(25)
        .parse(args.radius_km);
    const maxPrice = z.number().positive().catch(5000).parse(args.max_price);
    return db
        .collection('equipment')
        .aggregate([
            {
                $geoNear: {
                    near: { type: 'Point', coordinates: [lng, lat] },
                    spherical: true,
                    distanceField: 'distance_km',
                    distanceMultiplier: 0.001,
                    maxDistance: radius * 1000,
                    query: { rate_per_hour: { $lte: maxPrice } },
                },
            },
            { $limit: 20 },
            {
                $project: {
                    _id: 0,
                    id: 1,
                    title: 1,
                    type: 1,
                    rate_per_hour: 1,
                    distance_km: 1,
                },
            },
        ])
        .toArray();
}
