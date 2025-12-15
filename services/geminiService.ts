import { GoogleGenAI } from "@google/genai";

let genAI: GoogleGenAI | null = null;

if (process.env.API_KEY) {
  genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export const getGameOverMessage = async (score: number, highScore: number): Promise<string> => {
  if (!genAI) {
    return "Game Over! Better luck next time.";
  }

  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      The player just lost in the game of Snake.
      Their score: ${score}.
      Their high score: ${highScore}.
      
      Give a short, witty, 1-sentence comment to the player. 
      If the score is low (under 50), roast them gently.
      If it's a new high score, congratulate them excitedly.
      If it's decent but not a high score, give a stoic philosophical quote about snakes or failure.
      
      Keep it under 140 characters. No emojis.
    `;

    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error fetching AI commentary:", error);
    return "Game Over! The snake has spoken.";
  }
};