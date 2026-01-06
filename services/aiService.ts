/**
 * AI Service - Google Gemini Integration
 * 
 * This service handles all AI interactions using Google's Gemini API
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini AI with API key from environment variables
const getGeminiAI = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_api_key_here') {
    console.warn('⚠️ Gemini API key not configured. Please add your API key to .env file.');
    return null;
  }
  
  return new GoogleGenerativeAI(apiKey);
};

export const aiService = {
  /**
   * Chat with AI assistant
   * @param message User's message
   * @param history Optional conversation history
   */
  async chat(message: string, history?: any[]): Promise<string> {
    try {
      const genAI = getGeminiAI();
      
      if (!genAI) {
        return "🔑 AI servisi yapılandırılmamış. Lütfen .env dosyasına Gemini API anahtarınızı ekleyin.\n\nAPI anahtarı almak için: https://makersuite.google.com/app/apikey";
      }

      // Use Gemini Pro model
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });

      // Build conversation history if provided
      let prompt = message;
      if (history && history.length > 0) {
        const conversationContext = history
          .map((h: any) => `${h.role}: ${h.content}`)
          .join('\n');
        prompt = `${conversationContext}\nuser: ${message}`;
      }

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
      
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      
      if (error.message?.includes('API_KEY_INVALID')) {
        return "❌ Geçersiz API anahtarı. Lütfen .env dosyasındaki VITE_GEMINI_API_KEY değerini kontrol edin.";
      }
      
      return `❌ AI yanıt verirken bir hata oluştu: ${error.message || 'Bilinmeyen hata'}`;
    }
  },

  /**
   * Generate a coaching session plan
   */
  async generateSessionPlan(clientName: string, goal: string): Promise<string> {
    try {
      const genAI = getGeminiAI();
      
      if (!genAI) {
        return "AI servisi yapılandırılmamış.";
      }

      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      
      const prompt = `Sen profesyonel bir fitness ve yaşam koçusun. 

Müşteri Adı: ${clientName}
Hedef: ${goal}

Lütfen bu müşteri için detaylı bir koçluk seansı planı oluştur. Plan şunları içermeli:
1. Seansın genel hedefi
2. Yapılacak aktiviteler ve egzersizler
3. Motivasyon teknikleri
4. Ölçülebilir başarı kriterleri
5. Sonraki adımlar için öneriler

Plan Türkçe olmalı ve profesyonel bir tonda yazılmalı.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
      
    } catch (error: any) {
      console.error('Session plan generation error:', error);
      return `Seans planı oluşturulurken hata: ${error.message}`;
    }
  },
};
