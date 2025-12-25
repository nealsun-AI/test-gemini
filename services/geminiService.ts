import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from '../types';

let genAI: GoogleGenAI | null = null;

const getGenAI = () => {
  if (!genAI) {
    // Vite 本地环境使用 import.meta.env.VITE_API_KEY
    // 云端环境使用 process.env.API_KEY
    const apiKey = (import.meta as any).env?.VITE_API_KEY || (process as any).env?.API_KEY;
    
    if (!apiKey) {
      throw new Error("API Key 未找到。请在 .env 文件中设置 VITE_API_KEY='你的KEY'");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
};

const generateImage = async (prompt: string): Promise<string | null> => {
  try {
    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "16:9" } }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return part.inlineData.data;
    }
    return null;
  } catch (error) {
    console.error("图片生成失败:", error);
    return null;
  }
};

export const generateConsultingArticle = async (topic: string): Promise<string> => {
  const ai = getGenAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{ role: "user", parts: [{ text: `请根据以下主题撰写文章：${topic}` }] }],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.7,
      maxOutputTokens: 6000,
    }
  });

  let text = response.text;
  if (!text) throw new Error("生成失败。");

  const imageRegex = /\[IMAGE:\s*(.*?)\]/g;
  const matches = [...text.matchAll(imageRegex)];

  for (const match of matches) {
    const fullTag = match[0];
    const prompt = match[1];
    const base64Data = await generateImage(prompt);
    if (base64Data) {
      text = text.replace(fullTag, `\n![${prompt}](data:image/png;base64,${base64Data})\n`);
    } else {
      text = text.replace(fullTag, '');
    }
  }
  return text;
};