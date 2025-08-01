import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';

class GeminiService {
  private apiKey: string | undefined;
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    this.initialize();
  }

  private initialize() {
    if (!this.apiKey) {
      console.warn('Gemini API key not found. Please add VITE_GEMINI_API_KEY to your .env file.');
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(this.apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    } catch (error) {
      console.error('Error initializing Gemini API:', error);
    }
  }

  isConfigured(): boolean {
    return !!this.apiKey && !!this.genAI && !!this.model;
  }

  async generateResponse(
    prompt: string, 
    language: string = 'en', 
    systemInstruction?: string, 
    history?: Array<{role: string, parts: Array<{text: string}>}>,
    userInsights?: any,
    maxRetries: number = 3
  ): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('Gemini API is not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
    }

    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await this.performGenerateResponse(prompt, language, systemInstruction, history, userInsights);
      } catch (error) {
        lastError = error as Error;
        const errorMessage = error instanceof Error ? error.message : String(error);
        
        // Only retry for overload errors
        if ((errorMessage.includes('surchargé') || errorMessage.includes('overloaded') || errorMessage.includes('503')) && attempt < maxRetries) {
          // Exponential backoff: wait 1s, then 2s, then 4s
          const waitTime = Math.pow(2, attempt) * 1000;
          console.log(`Gemini API overloaded, retrying in ${waitTime}ms (attempt ${attempt + 1}/${maxRetries + 1})`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
        
        // For other errors or max retries reached, throw immediately
        throw error;
      }
    }
    
    throw lastError;
  }

  private async performGenerateResponse(
    prompt: string, 
    language: string = 'en', 
    systemInstruction?: string, 
    history?: Array<{role: string, parts: Array<{text: string}>}>,
    userInsights?: any
  ): Promise<string> {
    try {
      // Set safety settings to allow more creative content
      const safetySettings = [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        },
      ];

      // Prepare chat options
      const chatOptions: any = {
        safetySettings,
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        }
      };

      // Create language instruction based on language code
      const languageNames: Record<string, string> = {
        'en': 'English',
        'fr': 'French',
        'it': 'Italian',
        'de': 'German',
        'el': 'Greek',
        'hi': 'Hindi',
        'ar': 'Arabic'
      };
      
      const languageName = languageNames[language] || 'English';
      const languageInstruction = `IMPORTANT: You must respond ONLY in ${languageName}. All your responses must be written entirely in ${languageName}, regardless of the language of the user's question.`;
      
      // Build user context from insights if available
      let userContextInstruction = '';
      if (userInsights) {
        userContextInstruction = `

###USER PROFILE CONTEXT###
Based on previous interactions, here's what we know about this user:

SUMMARY: ${userInsights.summary || 'No summary available'}

INTERESTS: ${userInsights.interests?.join(', ') || 'None identified'}

NEEDS: ${userInsights.needs?.join(', ') || 'None identified'}

TECHNICAL LEVEL: ${userInsights.technicalLevel || 'intermediate'}

DETECTED PERSONA: ${userInsights.personaType ? `${userInsights.personaType.toUpperCase()} (${userInsights.personaConfidence}% confidence)` : 'Not detected'}

RECOMMENDED PRODUCTS: ${userInsights.suggestedProducts?.map((p: any) => `${p.title} (${p.confidence}% match - ${p.reason})`).join(', ') || 'None yet'}

INSTRUCTIONS FOR PERSONALIZATION:
- Use this context to provide more relevant and personalized responses
- Reference their interests and needs when appropriate
- Adapt your communication style to their technical level
- Proactively suggest products from their recommended list when the conversation naturally leads to it
- If they ask about products, prioritize those with higher confidence scores
- Be natural and conversational - don't explicitly mention that you have this profile information
###END USER PROFILE CONTEXT###`;
      }

      // Combine language instruction with any provided system instruction
      let finalSystemInstruction = languageInstruction;
      if (systemInstruction) {
        finalSystemInstruction = `${languageInstruction}\n\n${systemInstruction}${userContextInstruction}`;
      } else if (userContextInstruction) {
        finalSystemInstruction = `${languageInstruction}${userContextInstruction}`;
      }
      
      // Add the final system instruction
      chatOptions.systemInstruction = {
        parts: [{ text: finalSystemInstruction }]
      };

      // Add history if provided
      if (history && history.length > 0) {
        chatOptions.history = history;
      }

      // Start chat with options
      const chat = this.model.startChat(chatOptions);

      // Generate content
      const result = await chat.sendMessage(prompt);
      const response = result.response.text();

      // Clean up triple quotation marks that Gemini sometimes adds
      const cleanedResponse = response
        .replace(/"""/g, '') // Remove all triple quotes
        .replace(/```/g, '') // Also remove code block markers if they appear inappropriately
        .trim(); // Remove any leading/trailing whitespace

      return cleanedResponse;
    } catch (error) {
      
      // Check for specific error types and provide user-friendly messages
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      // For overload errors, re-throw the original error so retry logic can handle it
      if (errorMessage.includes('overloaded') || errorMessage.includes('surchargé') || errorMessage.includes('503')) {
        throw error;
      }
      
      // For other errors, provide user-friendly messages
      if (errorMessage.includes('429') || errorMessage.includes('quota')) {
        const userFriendlyMessage = 'Vous avez atteint la limite quotidienne de conversations. Veuillez réessayer plus tard.';
        console.error('Error generating response from Gemini:', userFriendlyMessage);
        throw new Error(userFriendlyMessage);
      } else if (errorMessage.includes('rate limit')) {
        const userFriendlyMessage = 'Trop de requêtes en peu de temps. Veuillez patienter un moment avant de réessayer.';
        console.error('Error generating response from Gemini:', userFriendlyMessage);
        throw new Error(userFriendlyMessage);
      }
      
      console.error('Error generating response from Gemini:', error);
      
      throw error;
    }
  }

  async generateTranslation(text: string, fromLanguage: string, toLanguage: string): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('Gemini API is not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
    }

    try {
      const prompt = `
Translate the following text from ${fromLanguage} to ${toLanguage}. 
Preserve all formatting, line breaks, and special characters.
Only return the translated text, without any additional explanations or notes.

Text to translate:
"""
${text}
"""`;

      const result = await this.model.generateContent(prompt);
      const response = result.response.text();
      
      // Clean up triple quotation marks and other formatting artifacts
      const cleanedResponse = response
        .replace(/"""/g, '') // Remove all triple quotes
        .replace(/```/g, '') // Remove code block markers
        .trim(); // Remove leading/trailing whitespace
      
      return cleanedResponse;
    } catch (error) {
      console.error('Error generating translation from Gemini:', error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();