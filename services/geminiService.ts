import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface AIResponse {
  text: string;
  groundingLinks?: { title: string; uri: string }[];
}

export const askChefAssistant = async (query: string, contextItem?: string): Promise<AIResponse> => {
  try {
    const model = 'gemini-2.5-flash';
    const systemInstruction = "You are a friendly, expert Nigerian Chef Assistant for the 'LagosEats' app. You help users with questions about Nigerian cuisine, ingredients, and spices. You can also suggest real places in Lagos using Google Maps. Keep answers concise (under 100 words), enthusiastic, and culturally relevant to Lagos/Nigeria.";
    
    const contextPrompt = contextItem 
      ? `The user is looking at this item: ${contextItem}. ` 
      : '';
      
    const prompt = `${contextPrompt}User Question: ${query}`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleMaps: {} }],
      }
    });

    const links: { title: string; uri: string }[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    chunks.forEach((chunk: any) => {
        if (chunk.web?.uri) {
            links.push({ title: chunk.web.title || 'Web Source', uri: chunk.web.uri });
        } else if (chunk.maps?.sourcePlace?.uri) {
             links.push({ title: chunk.maps.sourcePlace.name || 'Map Location', uri: chunk.maps.sourcePlace.uri });
        } else if (chunk.maps?.uri) {
             links.push({ title: chunk.maps.title || 'Location', uri: chunk.maps.uri });
        }
    });

    return { 
      text: response.text || "I'm having trouble connecting to the kitchen right now. Please try again!",
      groundingLinks: links
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "Sorry, the chef is busy cooking! Please try again later." };
  }
};

// New Structured AI Service for the Kitchen Assistant
export interface AIIngredient {
  name: string;
  quantity: string;
  approxPriceNaira: number; // Estimated price in Naira
}

export interface AIKitchenResponse {
  title: string;
  summary: string;
  ingredients: AIIngredient[];
  instructions?: string[]; // For recipes
  timeline?: string[]; // For meal plans or event schedules
  totalEstimatedCost: number;
}

export const generateKitchenPlan = async (
  mode: 'recipe' | 'event' | 'timetable',
  details: string
): Promise<AIKitchenResponse | null> => {
  try {
    const model = 'gemini-3-flash-preview'; // Keeping this for complex reasoning/json tasks
    
    let prompt = "";
    if (mode === 'recipe') {
      prompt = `Generate a Nigerian-focused recipe for: ${details}. Include a shopping list for a Market Runner. Estimate prices in Naira (NGN).`;
    } else if (mode === 'event') {
      prompt = `Plan a Nigerian event menu for: ${details}. Suggest dishes, calculate bulk ingredients needed for the headcount, and estimate total cost in Naira (NGN).`;
    } else {
      prompt = `Create a meal timetable for: ${details}. Include a shopping list for the week's ingredients with prices in Naira (NGN).`;
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: `
          You are the "LagosEats Kitchen Intelligence". 
          Return ONLY valid JSON.
          Context: Lagos, Nigeria market prices (current rough estimates).
          
          Schema:
          {
            "title": "Creative Title of the plan/dish",
            "summary": "Short, fun description (max 2 sentences)",
            "ingredients": [
              { "name": "Item name (e.g. 1 Paint Rubber of Garri)", "quantity": "Specific qty", "approxPriceNaira": 5000 }
            ],
            "instructions": ["Step 1...", "Step 2..."] (Optional, use for recipes),
            "timeline": ["Monday: ...", "Tuesday: ..."] (Optional, use for timetables or event schedules),
            "totalEstimatedCost": 0 (Sum of ingredients)
          }
        `
      }
    });

    const text = response.text;
    if (!text) return null;
    
    return JSON.parse(text) as AIKitchenResponse;

  } catch (error) {
    console.error("AI Planning Error:", error);
    return null;
  }
};