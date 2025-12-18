
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { GenderPreference, StyleVibe, OutfitRecommendation, ClosetItem } from "../types";

export const getOutfitRecommendation = async (
  profile: { gender: GenderPreference; vibe: StyleVibe },
  context: { weather: string; occasion: string },
  closetItems: ClosetItem[]
): Promise<OutfitRecommendation> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const closetContext = closetItems.length > 0 
    ? `The user has the following items in their virtual closet: ${closetItems.map(i => i.description).join(", ")}. Please prioritize using these items in the recommendation.`
    : "The user's closet is currently empty, so suggest pieces from any high-end collection.";

  const prompt = `
    You are a high-end personal fashion stylist. 
    Create a complete outfit recommendation for a user who wears ${profile.gender}.
    Their style preference is ${profile.vibe}.
    
    Context:
    - Weather: ${context.weather}
    - Occasion: ${context.occasion}
    
    ${closetContext}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: "You are a professional luxury fashion stylist. Respond in JSON format only.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          pieces: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          whyItWorks: { type: Type.STRING },
          styleTip: { type: Type.STRING },
          visualPrompt: { 
            type: Type.STRING, 
            description: "A detailed descriptive prompt to generate an image of this specific outfit on a fashion model." 
          }
        },
        required: ["headline", "pieces", "whyItWorks", "styleTip", "visualPrompt"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}') as OutfitRecommendation;
  } catch (e) {
    throw new Error("Failed to parse stylist recommendation.");
  }
};

export const generateOutfitImage = async (prompt: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `High-fashion editorial photography of: ${prompt}. Clean white background, 8k resolution, professional lighting.` }]
    },
    config: {
      imageConfig: {
        aspectRatio: "3:4"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};

export const analyzeClosetItem = async (base64Image: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: "Describe this piece of clothing concisely: include color, material, and category (e.g., 'Navy wool blazer', 'Light wash denim jeans')." }
      ]
    }
  });
  return response.text?.trim() || "Unknown clothing item";
};
