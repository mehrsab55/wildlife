
import { GoogleGenAI, Type } from "@google/genai";
import { SpeciesIdentification, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const identifyWildlife = async (
  mediaData: string,
  mediaType: 'image' | 'audio'
): Promise<SpeciesIdentification> => {
  const model = 'gemini-3-flash-preview';
  const mediaPart = {
    inlineData: {
      data: mediaData.split(',')[1] || mediaData,
      mimeType: mediaType === 'image' ? 'image/jpeg' : 'audio/pcm;rate=16000',
    },
  };

  const prompt = mediaType === 'image' 
    ? "شناسایی موجود زنده در تصویر به فارسی. نام رایج، علمی، توضیحات کامل، دسته‌بندی (پستانداران، پرندگان، خزندگان، آبزیان، گیاهان، سایر) و وضعیت حفاظتی."
    : "شناسایی گونه از روی صدا به فارسی. نام رایج، علمی، توضیحات، دسته‌بندی و وضعیت حفاظتی.";

  const response = await ai.models.generateContent({
    model,
    contents: { parts: [mediaPart, { text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          commonName: { type: Type.STRING },
          scientificName: { type: Type.STRING },
          description: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          category: { 
            type: Type.STRING, 
            enum: ['پستانداران', 'پرندگان', 'خزندگان', 'آبزیان', 'گیاهان', 'سایر'] 
          },
          conservationStatus: { type: Type.STRING }
        },
        required: ["commonName", "scientificName", "description", "confidence", "category"]
      }
    }
  });

  return JSON.parse(response.text || '{}') as SpeciesIdentification;
};

export const askWildlifeAssistant = async (message: string, history: ChatMessage[]): Promise<ChatMessage> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: message,
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction: "شما یک دستیار هوشمند محیط‌بان در ایران هستید. پاسخ‌های شما باید علمی، دقیق و به زبان فارسی باشد. از ابزار جستجو برای ارائه اطلاعات به‌روز درباره حیات وحش ایران، قوانین سازمان محیط زیست و راهنمای فوریت‌های حیات وحش استفاده کنید."
    },
  });

  const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || "منبع",
    uri: chunk.web?.uri || ""
  })).filter((l: any) => l.uri) || [];

  return {
    role: 'assistant',
    content: response.text || "متاسفم، مشکلی در پردازش پیش آمد.",
    timestamp: new Date().toISOString(),
    links: links
  };
};
