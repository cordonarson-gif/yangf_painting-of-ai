
import { GoogleGenAI } from "@google/genai";
import { AppModel, ImageSize, AspectRatio } from "../types";

export class GeminiService {
  private static getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  static async generateImage(
    prompt: string,
    model: AppModel = AppModel.FLASH_IMAGE,
    config?: { size?: ImageSize; ratio?: AspectRatio }
  ): Promise<string> {
    const ai = this.getAI();
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: config?.ratio || "1:1",
          ...(model === AppModel.PRO_IMAGE ? { imageSize: config?.size || "1K" } : {})
        },
        ...(model === AppModel.PRO_IMAGE ? { tools: [{ googleSearch: {} }] } : {})
      }
    });

    let imageUrl = '';
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) {
      throw new Error("Model failed to generate an image.");
    }

    return imageUrl;
  }

  static async editImage(
    base64Image: string,
    mimeType: string,
    prompt: string
  ): Promise<string> {
    const ai = this.getAI();
    
    // We use Flash for editing as requested for speed/efficiency
    const response = await ai.models.generateContent({
      model: AppModel.FLASH_IMAGE,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: mimeType
            }
          },
          { text: prompt }
        ]
      }
    });

    let imageUrl = '';
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) {
      throw new Error("Failed to edit image.");
    }

    return imageUrl;
  }

  static async analyzeImage(base64Image: string, mimeType: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: AppModel.FLASH_TEXT,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: mimeType
            }
          },
          { text: "Analyze this image and suggest 3 creative ways to edit or transform it with simple text prompts. Be concise." }
        ]
      }
    });

    return response.text || "No analysis available.";
  }
}
