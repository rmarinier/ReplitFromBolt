import { geminiService } from './geminiService';

interface TranslationCache {
  [key: string]: {
    [language: string]: string;
    timestamp: number;
  };
}

class TranslationService {
  private cache: TranslationCache = {};
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 heures
  private readonly SUPPORTED_LANGUAGES = ['en', 'fr', 'it', 'de', 'el', 'hi', 'ar'];
  private errorCache = new Map<string, number>(); // Cache for tracking errors
  private readonly ERROR_RETRY_DELAY = 30 * 60 * 1000; // 30 minutes
  
  constructor() {
    this.loadCacheFromStorage();
  }

  private loadCacheFromStorage() {
    try {
      const cached = localStorage.getItem('translation_cache');
      if (cached) {
        this.cache = JSON.parse(cached);
      }
    } catch (error) {
      console.warn('Failed to load translation cache:', error);
    }
  }

  private saveCacheToStorage() {
    try {
      localStorage.setItem('translation_cache', JSON.stringify(this.cache));
    } catch (error) {
      console.warn('Failed to save translation cache:', error);
    }
  }

  private getCacheKey(text: string, fromLang: string, toLang: string): string {
    return `${fromLang}-${toLang}-${btoa(text.substring(0, 100))}`;
  }

  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_DURATION;
  }

  async translateText(text: string, fromLanguage: string, toLanguage: string): Promise<string> {
    // Si les langues sont identiques, retourner le texte original
    if (fromLanguage === toLanguage) {
      return text;
    }

    // Vérifier le cache
    const cacheKey = this.getCacheKey(text, fromLanguage, toLanguage);
    const cached = this.cache[cacheKey];
    
    if (cached && this.isCacheValid(cached.timestamp)) {
      return cached[toLanguage] || text;
    }
    
    // Check if we recently had an error for this translation
    const lastErrorTime = this.errorCache.get(cacheKey);
    if (lastErrorTime && Date.now() - lastErrorTime < this.ERROR_RETRY_DELAY) {
      console.log('Skipping translation due to recent error, returning original content');
      return text;
    }

    try {
      // Utiliser la méthode spécifique de traduction de Gemini
      const translation = await geminiService.generateTranslation(text, fromLanguage, toLanguage);
      
      // Check if the translation contains error messages
      const errorPatterns = [
        'An error occurred while generating the response',
        'Une erreur est survenue lors de la génération de la réponse',
        'Si è verificato un errore durante la generazione della risposta',
        'Beim Generieren der Antwort ist ein Fehler aufgetreten',
        'Παρουσιάστηκε σφάλμα κατά τη δημιουργία της απάντησης',
        'प्रतिक्रिया उत्पन्न करते समय एक त्रुटि हुई',
        'حدث خطأ أثناء إنشاء الرد',
        "Hi there! It's Alex from Orange Business",
        "Hello! I'm Alex from Orange Business",
        "Hi, I'm Alex, your Orange Business",
        "Bonjour! Je suis Alex d'Orange Business",
        "Ciao! Sono Alex di Orange Business",
        "Hallo! Ich bin Alex von Orange Business"
      ];
      
      // Mettre en cache
      this.cache[cacheKey] = {
        [toLanguage]: translation,
        timestamp: Date.now()
      };
      
      this.saveCacheToStorage();
      
      return translation;
    } catch (error) {
      console.error('Translation failed:', error);
      
      // Track this error in the error cache
      this.errorCache.set(cacheKey, Date.now());
      
      return text; // Retourner le texte original en cas d'erreur
    }
  }

  async translateProductContent(content: any, fromLanguage: string, toLanguage: string): Promise<any> {
    if (typeof content === 'string') {
      return await this.translateText(content, fromLanguage, toLanguage);
    }
    
    if (Array.isArray(content)) {
      const translatedArray = [];
      for (const item of content) {
        translatedArray.push(await this.translateProductContent(item, fromLanguage, toLanguage));
      }
      return translatedArray;
    }
    
    if (typeof content === 'object' && content !== null) {
      const translatedObject: any = {};
      for (const [key, value] of Object.entries(content)) {
        translatedObject[key] = await this.translateProductContent(value, fromLanguage, toLanguage);
      }
      return translatedObject;
    }
    
    return content;
  }

  clearCache() {
    this.cache = {};
    this.errorCache.clear();
    localStorage.removeItem('translation_cache');
  }

  getCacheStats() {
    const entries = Object.keys(this.cache).length;
    const validEntries = Object.values(this.cache).filter(entry => 
      this.isCacheValid(entry.timestamp)
    ).length;
    
    return {
      totalEntries: entries,
      validEntries,
      expiredEntries: entries - validEntries,
      errorCacheSize: this.errorCache.size
    };
  }
}

export const translationService = new TranslationService();