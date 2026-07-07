import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function fetchMandiData(crop) {
    
    const formattedCrop = crop.charAt(0).toUpperCase() + crop.slice(1).toLowerCase();

    const dataPath = path.join(__dirname, '../data/mspData.json');
    console.log(dataPath);
   
    try {
        const fileContent = fs.readFileSync(dataPath, 'utf-8');
        const mspDatabase = JSON.parse(fileContent);

        const searchKey = crop.toLowerCase().trim();
        const price = mspDatabase[searchKey];

        if (price) {
            console.log(`✅ [DB READ] Fetched national MSP for ${formattedCrop}`);
            return {
                source: "OFFICIAL_GOVT_DATA_2024_25",
                crop: formattedCrop,
                market: "National MSP (Central Govt)",
                price_per_quintal: price,
                summary: `The official 2024-25 Minimum Support Price (MSP) for ${formattedCrop} is ${price}/quintal.`
            };
        } else {
            throw new ApiError(404, `No official MSP data found for "${formattedCrop}". Try searching for Wheat, Paddy, or Maize.`);
        }
    } catch (error) {
        console.error("Database Read Error:", error.message);
        throw new ApiError(500, "Failed to read pricing database.");
    }
}

export const getMspRate = asyncHandler(async (req, res) => {
    const { crop } = req.body;

    console.log("Request Received:", req.body);

    if (!crop) {
        throw new ApiError(400, "Crop name is strictly required in the request body.");
    }

    const mspData = await fetchMandiData(crop);

    return res.status(200).json(
        new ApiResponse(200, mspData, "National MSP data retrieved successfully")
    );
});