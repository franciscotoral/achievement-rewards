import { GoogleGenAI } from "@google/genai";

const getMotivationalMessage = async (achievementTitle: string): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
        return "Great job on your achievement!";
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Based on the achievement of \"${achievementTitle}\", write a short, inspiring, and motivational message for the user. Keep it under 25 words. Be positive and encouraging.`,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating motivational message:", error);
    return "Incredible work! Keep up the momentum!";
  }
};

export default getMotivationalMessage;