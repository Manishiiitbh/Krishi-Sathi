import axios from 'axios';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const getFarmingAdvice = asyncHandler(async (req, res) => {
    const { city, crop, stage } = req.body;
    
    if (!city || !crop) {
        throw new ApiError(400, "City and Crop are strictly required!");
    }

    let weatherData;
    try {
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.WEATHER_API_KEY}&units=metric`;
        const weatherRes = await axios.get(weatherUrl);
        weatherData = {
            temp: Math.round(weatherRes.data.main.temp),
            condition: weatherRes.data.weather[0].main,
            humidity: weatherRes.data.main.humidity,
            wind: weatherRes.data.wind.speed 
        };
    } catch (error) {
        console.error("Weather API Error:", error.message);
        weatherData = { temp: "N/A", condition: "Unknown", humidity: "N/A", wind: "N/A" };
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); 
        const prompt = `Act as an Indian Agricultural Scientist. 
            City: ${city}, Crop: ${crop}, Stage: ${stage}.
            Current Weather: ${weatherData.temp}°C, ${weatherData.condition}.
            Provide 3 short, actionable sentences of advice for this farmer in English.`;

        const result = await model.generateContent(prompt);
        let adviceText = result.response.text();

        const adviceArray = adviceText
            .split('\n')
            .map(line => line.replace(/^\d+\.\s*/, '').trim()) 
            .filter(line => line.length > 0);

        return res.status(200).json(
            new ApiResponse(
                200, 
                { 
                    weather: weatherData, 
                    advice: adviceArray 
            }, 
            "Farming advice generated successfully!"
        )
);
    } catch (error) {
            console.error("Gemini Error:", error.message);
            throw new ApiError(500, "AI Engine failed to generate advice.");
    }
});