import fs from 'fs';
import axios from 'axios';
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const detectDisease = asyncHandler(async (req, res) => {
    
    if (!req.file) {
        throw new ApiError(400, "No image uploaded for analysis");
    }

    const localFilePath = req.file.path;
    console.log(`Analyzing Plant Image: ${localFilePath}`);

    try {
        
        const fileData = fs.readFileSync(localFilePath);
        const base64Image = fileData.toString('base64');

        
        const plantIdResponse = await axios.post(
            'https://crop.kindwise.com/api/v1/identification?details=description', 
            { images: [base64Image], similar_images: true }, 
            { 
                headers: { 
                    'Api-Key': process.env.PLANT_ID_API_KEY, 
                    'Content-Type': 'application/json' 
                } 
            }
        );

        const result = plantIdResponse.data.result;
        const isHealthy = result.is_healthy ? result.is_healthy.binary : false;
        
        
        const suggestions = result.classification?.suggestions || [];
        const bestMatch = suggestions[0] || { name: "Unknown", probability: 0 };
        const diseaseName = isHealthy ? "Healthy Plant" : bestMatch.name;

        
        let treatmentData = { chemical: [], organic: [], prevention: "" };

        if (!isHealthy && bestMatch.name !== "Unknown") {
            try {
                
                const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
                const prompt = `The plant has a disease called "${diseaseName}". Provide treatment steps in JSON format: { "chemical": ["medicine names"], "organic": ["natural remedies"], "prevention": "one tip" }. Output ONLY valid JSON.`;
                
                const aiResult = await model.generateContent(prompt);
                const response = await aiResult.response;
                const text = response.text();
                
                const cleanJson = text.replace(/```json|```/g, '').trim();
                treatmentData = JSON.parse(cleanJson);
            } catch (err) {
                console.error("Gemini Error:", err.message);
                treatmentData.organic = ["Consult a local agricultural expert as AI diagnosis failed."];
            }
        }

        const responseData = {
            disease_name: diseaseName,
            confidence: (bestMatch.probability * 100).toFixed(1) + "%",
            status: isHealthy ? "HEALTHY" : "CRITICAL",
            treatment: treatmentData,
            source: "LIVE_ANALYSIS"
        };

        return res.status(200).json(
            new ApiResponse(200, responseData, "Plant analysis completed successfully")
        );

    } catch (error) {
        console.error("Analysis Error:", error.message);
        throw new ApiError(500, error.message || "Failed to analyze plant disease.");
    } finally {
        if (fs.existsSync(localFilePath)) {
            try {
                fs.unlinkSync(localFilePath);
                console.log("Temp file cleaned up.");
            } catch (unlinkError) {
                console.error("Failed to delete temp file:", unlinkError.message);
            }
        }
    }
});