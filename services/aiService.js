

import { GoogleGenAI } from "@google/genai";

const generateAIResponse = async (prompt) => {

    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY
    });

    const interaction = await ai.interactions.create({
        model: "gemini-3.1-flash-lite",
        input: prompt
    });

    return interaction.output_text;
};

export default generateAIResponse;



