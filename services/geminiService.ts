import { GoogleGenAI, Type } from "@google/genai";
import { Habit, UserStats } from "../types";

// NOTE: In a real production app, you might want to proxy this request
// or handle the key more securely. For this demo, we assume process.env.API_KEY is available.
const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const getAICoachResponse = async (
  stats: UserStats, 
  habits: Habit[], 
  message: string,
  mode: 'motivate' | 'roast' | 'suggest' = 'motivate'
): Promise<string> => {
  if (!API_KEY) return "AI Coach is offline (Missing API Key).";

  const habitSummary = habits.map(h => 
    `- ${h.title} (Streak: ${h.streak}, Today: ${h.completedToday ? 'Done' : 'Pending'})`
  ).join('\n');

  let systemPrompt = "You are a gamified life coach RPG NPC. Keep it short (max 2 sentences).";
  
  if (mode === 'roast') {
    systemPrompt += " You are a harsh, sarcastic drill sergeant. Roast the user for their laziness or low stats.";
  } else if (mode === 'motivate') {
    systemPrompt += " You are an epic fantasy mentor. Speak in RPG metaphors about leveling up and slaying dragons (tasks).";
  } else {
    systemPrompt += " Suggest a new habit based on the user's current list. Format: just the habit name and a brief reason.";
  }

  const prompt = `
    User Stats:
    Level: ${stats.level}
    HP: ${stats.hp}/${stats.maxHp}
    Streak: ${stats.streak}
    
    Current Habits:
    ${habitSummary}

    User says: "${message}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 150,
      }
    });
    return response.text || "The oracles are silent...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The connection to the ether is weak. Try again later.";
  }
};

export const generateQuest = async (habits: Habit[]): Promise<{title: string, xp: number, description: string}> => {
  if (!API_KEY) return { title: "Manual Override", xp: 50, description: "Complete all habits today!" };

  const habitNames = habits.map(h => h.title).join(', ');
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a daily RPG quest title and description based on these habits: ${habitNames}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            xp: { type: Type.INTEGER }
          }
        }
      }
    });
    
    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No text response");
  } catch (e) {
    return { title: "Daily Grind", xp: 50, description: "Keep your streak alive!" };
  }
};