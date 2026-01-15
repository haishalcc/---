
import { GoogleGenAI, Type } from "@google/genai";

// Fix: Localized initialization and direct use of process.env.API_KEY per guidelines
export async function enhanceAppData(appName: string, url: string) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `根据应用名称 "${appName}" 和链接 "${url}"，生成一段简短的中文描述（50字以内）并推荐一个最合适的分类。分类仅限于：工作、社交、娱乐、工具、购物、金融、其他。`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            category: { type: Type.STRING }
          },
          required: ["description", "category"]
        }
      }
    });

    // Fix: Accessing .text property directly (not as a function)
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}
