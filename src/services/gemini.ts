import { GoogleGenAI, Type } from "@google/genai";
import { ClothingItem } from "../types";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000; // 1 second

export const geminiService = {
  generateOutfit: async (
    wardrobe: ClothingItem[],
    preferences: {
      styles: string[];
      occasion: string;
      weather: string;
      comfort: string;
      mood?: string;
    }
  ) => {
    if (!apiKey) {
      throw new Error("API Key de Gemini no configurada. Por favor, añadela en los Secretos.");
    }

    const isWardrobeEmpty = wardrobe.length === 0;
    
    const wardrobeContext = isWardrobeEmpty 
      ? "No tengo prendas en mi armario digital todavía."
      : `Tengo el siguiente armario digital (lista de prendas): ${JSON.stringify(wardrobe.map(i => ({ id: i.id, name: i.name, type: i.type, color: i.color, style: i.style })))}`;

    const prompt = `
      Eres un estilista experto. 
      ${wardrobeContext}
      Objetivo: Generar un outfit completo (Superior, Inferior, Calzado como mínimo).
      Preferencias: ${preferences.styles.join(", ")}, ${preferences.occasion}, ${preferences.weather}, ánimo: ${preferences.mood || "normal"}.
      REGLAS:
      1. Usa el máximo de prendas reales posibles del armario digital (selectedIds).
      2. Si faltan piezas para completar el look o si nada del armario combina bien, SUGIERE prendas nuevas en 'conceptualItems'.
      3. Siempre intenta que el outfit final sea coherente y estilizado.
      4. Respuesta JSON: {selectedIds: string[], explanation: string, conceptualItems?: {name, type, color, style, imageKeyword}[]}.
    `;

    let lastError: any = null;
    for (let i = 0; i < MAX_RETRIES; i++) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-1.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                selectedIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                explanation: { type: Type.STRING },
                conceptualItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      type: { type: Type.STRING },
                      color: { type: Type.STRING },
                      style: { type: Type.STRING },
                      imageKeyword: { type: Type.STRING, description: "Palabra clave en inglés para buscar una imagen representativa (ej: 'leather jacket', 'denim skirt')" }
                    }
                  }
                }
              },
              required: ["selectedIds", "explanation"]
            }
          }
        });

        const text = response.text;
        if (!text) throw new Error("No se recibió respuesta de la IA");
        return JSON.parse(text);
      } catch (error: any) {
        lastError = error;
        // Check if it's a rate limit error (429)
        const isRateLimit = error?.message?.includes("429") || error?.status === 429 || error?.code === 429;
        
        if (isRateLimit && i < MAX_RETRIES - 1) {
          const delay = INITIAL_RETRY_DELAY * Math.pow(2, i);
          console.warn(`Gemini rate limit hit. Retrying in ${delay}ms... (Attempt ${i + 1}/${MAX_RETRIES})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        throw error;
      }
    }
    throw lastError;
  },

  analyzeClothingImage: async (base64Image: string) => {
    if (!apiKey) {
      throw new Error("API Key de Gemini no configurada.");
    }

    const prompt = `
      Analiza esta prenda de vestir y extrae sus características principales.
      Responde en JSON con el siguiente formato:
      {
        "name": "Nombre descriptivo en español",
        "type": "Superior" | "Inferior" | "Calzado" | "Abrigo" | "Accesorio",
        "color": "Nombre del color en español",
        "hexColor": "Código hexadecimal aproximado",
        "style": ["Lista de estilos que encajan"],
        "description": "Breve descripción"
      }
      Sé preciso con el tipo y el color.
    `;

    try {
      // Remove data:image/jpeg;base64, if present
      const base64Data = base64Image.split(',')[1] || base64Image;

      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data
                }
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["Superior", "Inferior", "Calzado", "Abrigo", "Accesorio"] },
              color: { type: Type.STRING },
              hexColor: { type: Type.STRING },
              style: { type: Type.ARRAY, items: { type: Type.STRING } },
              description: { type: Type.STRING }
            },
            required: ["name", "type", "color", "hexColor", "style"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No se recibió respuesta de la IA");
      return JSON.parse(text);
    } catch (error) {
      console.error("Error analyzing image with Gemini:", error);
      throw error;
    }
  }
};
