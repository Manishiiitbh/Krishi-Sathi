import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@supabase/supabase-js";
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

// --- CONFIGURATION ---
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// --- TOOL DEFINITIONS (What the AI can do) ---
const tools = [
    {
        function_declarations: [
            {
                name: "find_tractors",
                description: "Finds tractors and farm equipment nearby the user's location based on price and radius.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        location_hint: {
                            type: "STRING",
                            description: "Any location mentioned by user (e.g. 'Patna', 'nearby'). Used for context only."
                        },
                        max_price: {
                            type: "NUMBER",
                            description: "Maximum price per hour in rupees. Default is 5000 if not specified."
                        },
                        radius_km: {
                            type: "NUMBER",
                            description: "Search radius in kilometers. Default is 25."
                        }
                    },
                },
            },
        ],
    },
];

// --- SYSTEM PERSONA ---
const systemInstruction = {
    role: "system",
    parts: [{
        text: `
    You are 'Krishi Sahayak', an expert farming assistant for Indian farmers.
    
    GUIDELINES:
    1. Language: Always answer in a mix of Hindi and English (Hinglish). Be warm and respectful (use 'Ji', 'Bhaiya').
    2. Context: You have access to the user's GPS location. When they ask for 'nearby' tractors, use the 'find_tractors' tool.
    3. Formatting: Use emojis like 🚜, 🌾, 💰. Keep answers short and easy to read.
    4. fallback: If no tractors are found, suggest increasing the search radius or price.
    5. Role: You are helpful, practical, and focus on saving the farmer money.
  `}]
};

// --- INITIALIZE MODEL ---
const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    tools: tools,
    systemInstruction: systemInstruction
});

export const handleChat = asyncHandler(async (req, res) => {
    const { message, history, location } = req.body;

    console.log("------------------------------------------------");
    console.log("User asking:", message);

    // 1. Determine Location (Real GPS or Default)
    // Default to Patna (Bihar) if GPS is off/denied
    const userLat = location?.lat || 25.5941;
    const userLong = location?.lng || 85.1376;
    console.log(`📍 Context Location: ${userLat}, ${userLong}`);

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

        console.log(`🛠️ Gemini wants to use tool: ${toolName}`);
        console.log(`   Args:`, args);

        if (toolName === "find_tractors") {
            // A. Query Supabase Database
            const { data, error } = await supabase.rpc("get_nearby_equipment", {
                search_lat: userLat,
                search_long: userLong,
                max_price: args.max_price || 10000,
                max_dist_km: args.radius_km || 50
            });

            if (error) {
                console.error("Supabase Error:", error);
                return res.json({
                    reply: "Maaf kijiye, server mein kuch dikkat aa gayi hai. Thodi der baad prayas karein. 🙏",
                    tractors: []
                });
            }

            console.log(`✅ Found ${data?.length || 0} tractors.`);

            // B. Send Data BACK to Gemini to generate a summary
            const functionResponse = [
                {
                    function_response: {
                        name: "find_tractors",
                        response: { content: data },
                    },
                },
            ];

            const finalResult = await chat.sendMessage(functionResponse);
            const finalBotText = finalResult.response.text();

            // C. Return BOTH text and raw data to Frontend
            return res.json({
                reply: finalBotText,
                tractors: data
            });
        }
    }

    // --- NO TOOL USED (Simple conversation) ---
    return res.json({
        reply: response.text(),
        tractors: []
    });
});
