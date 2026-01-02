
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
// We assume process.env.API_KEY is available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a coaching session plan based on a topic and client goal.
 */
export const generateSessionPlan = async (clientName: string, goal: string): Promise<string> => {
  try {
    const prompt = `
      Uzman bir yönetici koçusunuz. ${clientName} adında bir danışan için 45 dakikalık yapılandırılmış bir koçluk oturumu planı oluşturun.
      Danışanın ana hedefi veya konusu: "${goal}".
      
      Yanıtı Markdown formatında verin. Yanıt dili Türkçe olmalı.
      Şunları ekleyin:
      1. Isınma (5 dk)
      2. Temel Keşif Soruları (20 dk)
      3. Aksiyon Planlaması (15 dk)
      4. Kapanış (5 dk)
    `;

    // Updated model to gemini-3-flash-preview for basic text tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Plan oluşturulamadı.";
  } catch (error) {
    console.error("Error generating session plan:", error);
    return "YZ Koç ile iletişim kurulurken bir hata oluştu.";
  }
};

/**
 * Chat with the AI Coach for quick advice.
 */
export const chatWithAICoach = async (message: string, history: {role: string, parts: {text: string}[]}[] = []): Promise<string> => {
  try {
    // We map simple history to the format Gemini expects if we were using a ChatSession,
    // but here we will just do a single turn generation with context for simplicity in this stateless service,
    // or use the Chat API if we persist state properly.
    // For this demo, let's use the Chat API.

    // Updated model to gemini-3-flash-preview for basic text tasks
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: "Zenith YZ adında destekleyici, empatik ve bilge bir yaşam koçusun. Cevapları kısa, cesaret verici ve uygulanabilir tut. Cevapları Türkçe ver.",
      },
      history: history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: h.parts
      }))
    });

    const result = await chat.sendMessage({ message });
    return result.text || "Dinliyorum...";
  } catch (error) {
    console.error("Error chatting with AI:", error);
    return "Bilgi tabanıma şu anda bağlanmakta sorun yaşıyorum.";
  }
};
