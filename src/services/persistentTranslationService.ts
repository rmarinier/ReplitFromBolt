import { supabaseClient } from './supabaseClient';
import { translationService } from './translationService';

export interface ProductTranslation {
  id: string;
  product_key: string;
  content_key: string;
  source_language: string;
  target_language: string;
  source_content: string;
  translated_content: string;
  translation_status: 'pending' | 'completed' | 'error';
  created_at: string;
  updated_at: string;
}

export interface TranslationStats {
  totalTranslations: number;
  byStatus: Record<string, number>;
  byLanguage: Record<string, number>;
  cacheSize: number;
  isSupabaseAvailable: boolean;
}

class PersistentTranslationService {
  private cache = new Map<string, string>();
  private isSupabaseAvailable = true;
  private errorCache = new Map<string, number>(); // Cache for error tracking with timestamps
  private translationBatchCache = new Map<string, Record<string, string>>(); // Cache for batched translations
  private readonly ERROR_RETRY_DELAY = 30 * 60 * 1000; // 30 minutes

  private getCacheKey(productKey: string, contentKey: string, targetLanguage: string): string {
    return `${productKey}:${contentKey}:${targetLanguage}`;
  }

  private async checkSupabaseConnection(): Promise<boolean> {
    try {
      const { error } = await supabaseClient.from('product_translations').select('id').limit(1);
      this.isSupabaseAvailable = !error;
      return this.isSupabaseAvailable;
    } catch (error) {
      console.warn('Supabase connection failed, falling back to in-memory cache:', error);
      this.isSupabaseAvailable = false;
      return false;
    }
  }

  async getTranslationStats(): Promise<TranslationStats> {
    const stats: TranslationStats = {
      totalTranslations: 0,
      byStatus: {},
      byLanguage: {},
      cacheSize: this.cache.size,
      isSupabaseAvailable: this.isSupabaseAvailable
    };

    // Check if Supabase is available
    if (!this.isSupabaseAvailable) {
      await this.checkSupabaseConnection();
    }

    if (!this.isSupabaseAvailable) {
      // Return stats based on cache only
      return stats;
    }

    try {
      // Get total count and status breakdown
      const { data: allTranslations, error } = await supabaseClient
        .from('product_translations')
        .select('translation_status, target_language');

      if (error) {
        console.warn('Error fetching translation stats from Supabase:', error);
        return stats;
      }

      if (allTranslations) {
        stats.totalTranslations = allTranslations.length;

        // Count by status
        allTranslations.forEach(translation => {
          const status = translation.translation_status || 'unknown';
          stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;
        });

        // Count by language
        allTranslations.forEach(translation => {
          const language = translation.target_language || 'unknown';
          stats.byLanguage[language] = (stats.byLanguage[language] || 0) + 1;
        });
      }
    } catch (error) {
      console.warn('Failed to fetch translation stats from Supabase:', error);
      this.isSupabaseAvailable = false;
    }

    return stats;
  }

  async hasTranslations(productKey: string, targetLanguage: string): Promise<boolean> {
    // Check if Supabase is available
    if (!this.isSupabaseAvailable) {
      await this.checkSupabaseConnection();
    }

    if (!this.isSupabaseAvailable) {
      // Check in-memory cache for any translations for this product and language
      for (const cacheKey of this.cache.keys()) {
        if (cacheKey.startsWith(`${productKey}:`) && cacheKey.endsWith(`:${targetLanguage}`)) {
          return true;
        }
      }
      return false;
    }

    try {
      const { data, error } = await supabaseClient
        .from('product_translations')
        .select('id')
        .eq('product_key', productKey)
        .eq('target_language', targetLanguage)
        .eq('translation_status', 'completed')
        .limit(1);

      if (error) {
        console.warn('Error checking translations in Supabase:', error);
        return false;
      }

      return data && data.length > 0;
    } catch (error) {
      console.warn('Failed to check translations in Supabase:', error);
      this.isSupabaseAvailable = false;
      return false;
    }
  }

  // New method to get all translations for a product and language in one batch
  async getBatchTranslations(
    productKey: string,
    targetLanguage: string
  ): Promise<Record<string, string>> {
    // Check if we have this batch in cache
    const batchCacheKey = `${productKey}:${targetLanguage}`;
    if (this.translationBatchCache.has(batchCacheKey)) {
      return this.translationBatchCache.get(batchCacheKey) || {};
    }
    
    // Check if Supabase is available
    if (!this.isSupabaseAvailable) {
      await this.checkSupabaseConnection();
    }

    if (!this.isSupabaseAvailable) {
      return {};
    }

    try {
      console.log(`🔍 Fetching all translations for ${productKey} in ${targetLanguage} in one batch`);
      
      const { data, error } = await supabaseClient
        .from('product_translations')
        .select('content_key, translated_content')
        .eq('product_key', productKey)
        .eq('target_language', targetLanguage)
        .eq('translation_status', 'completed');

      if (error) {
        console.warn('Error fetching batch translations from Supabase:', error);
        return {};
      }

      // Convert to a map of content_key -> translated_content
      const translationsMap: Record<string, string> = {};
      
      if (data && data.length > 0) {
        console.log(`✅ Found ${data.length} translations for ${productKey} in ${targetLanguage}`);
        
        data.forEach(item => {
          // Check for error patterns in the translation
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
          
          const containsErrorMessage = errorPatterns.some(pattern => 
            item.translated_content.includes(pattern)
          );
          
          if (!containsErrorMessage) {
            // Clean the translation content before adding to map
            const cleanedContent = item.translated_content
              .replace(/"""/g, '') // Remove all triple quotes
              .replace(/```/g, '') // Also remove code block markers
              .trim(); // Remove any leading/trailing whitespace
            
            translationsMap[item.content_key] = cleanedContent;
            
            // Also update the individual cache
            const cacheKey = this.getCacheKey(productKey, item.content_key, targetLanguage);
            this.cache.set(cacheKey, cleanedContent);
          }
        });
        
        // Cache the batch result
        this.translationBatchCache.set(batchCacheKey, translationsMap);
      } else {
        console.log(`No translations found for ${productKey} in ${targetLanguage}`);
      }

      return translationsMap;
    } catch (error) {
      console.warn('Failed to fetch batch translations from Supabase:', error);
          // Clean the translation content before caching and returning
          const cleanedContent = data.translated_content
            .replace(/"""/g, '') // Remove all triple quotes
            .replace(/```/g, '') // Also remove code block markers
            .trim(); // Remove any leading/trailing whitespace
          
      this.isSupabaseAvailable = false;
          this.cache.set(cacheKey, cleanedContent);
          return cleanedContent;
      }
  }

  async getExistingTranslation(
    productKey: string,
    contentKey: string,
    targetLanguage: string
  ): Promise<string | null> {
    const cacheKey = this.getCacheKey(productKey, contentKey, targetLanguage);
    
    // Check in-memory cache first
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey) || null;
    }

    // Check if Supabase is available
    if (!this.isSupabaseAvailable) {
      await this.checkSupabaseConnection();
    }

    if (!this.isSupabaseAvailable) {
      return null;
    }

    try {
      const { data, error } = await supabaseClient
        .from('product_translations')
        .select('translated_content, translation_status')
        .eq('product_key', productKey)
        .eq('content_key', contentKey)
        .eq('target_language', targetLanguage)
        .maybeSingle();

      if (error) {
        console.warn('Error fetching translation from Supabase:', error);
        return null;
      }

      // Only use completed translations
      if (data?.translated_content && data.translation_status === 'completed') {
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
        
        const containsErrorMessage = errorPatterns.some(pattern => 
          data.translated_content.includes(pattern)
        );
        
        if (containsErrorMessage) {
          console.warn('Translation contains error message, marking as invalid:', data.translated_content);
          
          // Mark this translation as error in the database
          try {
            await supabaseClient
              .from('product_translations')
              .update({ translation_status: 'error' })
              .eq('product_key', productKey)
              .eq('content_key', contentKey)
              .eq('target_language', targetLanguage);
          } catch (updateError) {
            console.warn('Failed to update translation status:', updateError);
          }
          
          return null;
        }
        
        // Cache the valid result
        this.cache.set(cacheKey, data.translated_content);
        return data.translated_content;
      }
    } catch (error) {
      console.warn('Failed to fetch translation from Supabase:', error);
      this.isSupabaseAvailable = false;
    }

    return null;
  }

  async saveTranslation(
    productKey: string,
    contentKey: string,
    sourceLanguage: string,
    targetLanguage: string,
    sourceContent: string,
    translatedContent: string
  ): Promise<void> {
    // Check for error patterns in the translated content
    const errorPatterns = [
      'An error occurred while generating the response',
      'Une erreur est survenue lors de la génération de la réponse',
      'Si è verificato un errore durante la generazione della risposta',
      'Beim Generieren der Antwort ist ein Fehler aufgetreten',
      'Παρουσιάστηκε σφάλμα κατά τη δημιουργία της απάντησης',
      'प्रतिक्रिया उत्पन्न करते समय एक त्रुटि हुई',
      'حدث خطأ أثناء إنشاء الرد'
    ];
    
    const containsErrorMessage = errorPatterns.some(pattern => 
      translatedContent.includes(pattern)
    );
    
    if (containsErrorMessage) {
      console.warn('Not saving translation that contains error message:', translatedContent);
      
      // Track this error in the error cache
      const errorCacheKey = this.getCacheKey(productKey, contentKey, targetLanguage);
      this.errorCache.set(errorCacheKey, Date.now());
      
      return;
    }
    
    const cacheKey = this.getCacheKey(productKey, contentKey, targetLanguage);
    
    // Always cache in memory
    this.cache.set(cacheKey, translatedContent);

    // Try to save to Supabase if available
    if (!this.isSupabaseAvailable) {
      await this.checkSupabaseConnection();
    }

    if (!this.isSupabaseAvailable) {
      console.warn('Supabase not available, translation saved only in memory cache');
      return;
    }

    try {
      const { error } = await supabaseClient
        .from('product_translations')
        .upsert({
          product_key: productKey,
          content_key: contentKey,
          source_language: sourceLanguage,
          target_language: targetLanguage,
          source_content: sourceContent,
          translated_content: translatedContent,
          translation_status: 'completed'
        }, {
          onConflict: 'product_key,content_key,target_language'
        });

      if (error) {
        console.warn('Error saving translation to Supabase:', error);
        this.isSupabaseAvailable = false;
      }
    } catch (error) {
      console.warn('Failed to save translation to Supabase:', error);
      this.isSupabaseAvailable = false;
    }
  }

  async translateProductContent(
    content: any,
    targetLanguage: string,
    productKey: string, 
    sourceLanguage: string = 'fr', 
    useBatchLoading: boolean = false
  ): Promise<any> {
    if (!content || targetLanguage === sourceLanguage) {
      return content;
    }

    // For batch loading optimization
    let batchTranslations: Record<string, string> = {};
    
    // If using batch loading and content is an object, pre-load all translations
    if (useBatchLoading && typeof content === 'object' && content !== null && !Array.isArray(content)) {
      batchTranslations = await this.getBatchTranslations(productKey, targetLanguage);
      console.log(`Loaded ${Object.keys(batchTranslations).length} translations in batch for ${productKey}`);
    }

    if (typeof content === 'string') {
      // Check for existing translation
      const existing = await this.getExistingTranslation(
        productKey,
        'content',
        targetLanguage
      );

      if (existing) {
        return existing;
      }
      
      // Check if we recently had an error for this translation
      const errorCacheKey = this.getCacheKey(productKey, 'content', targetLanguage);
      const lastErrorTime = this.errorCache.get(errorCacheKey);
      if (lastErrorTime && Date.now() - lastErrorTime < this.ERROR_RETRY_DELAY) {
        console.log('Skipping translation due to recent error, returning original content');
        return content;
      }

      try {
        // Translate using the translation service
        const translated = await translationService.translateText(
          content,
          sourceLanguage,
          targetLanguage
        );
        
        // Clean up triple quotation marks and other formatting artifacts
        const cleanedTranslated = translated
          .replace(/"""/g, '') // Remove all triple quotes
          .replace(/```/g, '') // Also remove code block markers if they appear inappropriately
          .trim(); // Remove any leading/trailing whitespace
        
        // Check if the translation contains error messages
        const errorPatterns = [
          'An error occurred while generating the response',
          'Une erreur est survenue lors de la génération de la réponse',
          'Si è verificato un errore durante la generazione della risposta',
          'Beim Generieren der Antwort ist ein Fehler aufgetreten',
          'Παρουσιάστηκε σφάλμα κατά τη δημιουργία της απάντησης',
          'प्रतिक्रिया उत्पन्न करते समय एक त्रुटि हुई',
          'حدث خطأ أثناء إنشاء الرد'
        ];
        
        const containsErrorMessage = errorPatterns.some(pattern => 
          cleanedTranslated.includes(pattern)
        );
        
        if (containsErrorMessage) {
          console.warn('Translation contains error message, returning original content:', cleanedTranslated);
          
          // Track this error in the error cache
          this.errorCache.set(errorCacheKey, Date.now());
          
          return content;
        }

        // Save the translation
        await this.saveTranslation(
          productKey,
          'content',
          sourceLanguage,
          targetLanguage,
          content,
          cleanedTranslated
        );

        return cleanedTranslated;
      } catch (error) {
        console.warn('Translation failed, returning original content:', error);
        
        // Track this error in the error cache
        this.errorCache.set(errorCacheKey, Date.now());
        
        return content;
      }
    }

    if (Array.isArray(content)) {
      const translatedArray = [];
      for (let i = 0; i < content.length; i++) {
        const item = content[i];
        const translatedItem = await this.translateProductContent(
          item,
          targetLanguage,
          `${productKey}_array_${i}`,
          sourceLanguage
        );
        translatedArray.push(translatedItem);
      }
      return translatedArray;
    }

    if (typeof content === 'object' && content !== null) {
      const translatedObject: any = {};
      
      for (const [key, value] of Object.entries(content)) {
        if (typeof value === 'string' && value.trim()) {
          // Check for existing translation
          
          // First check in the batch translations if available
          if (Object.keys(batchTranslations).length > 0 && key in batchTranslations) {
            // Clean the batch translation content as well
            const cleanedBatchTranslation = batchTranslations[key]
              .replace(/"""/g, '') // Remove all triple quotes
              .replace(/```/g, '') // Also remove code block markers
              .trim(); // Remove any leading/trailing whitespace
            translatedObject[key] = cleanedBatchTranslation;
            continue;
          }
          
          const existing = await this.getExistingTranslation(
            productKey,
            key,
            targetLanguage
          );

          if (existing) {
            // Clean existing translations as well
            const cleanedExisting = existing
              .replace(/"""/g, '') // Remove all triple quotes
              .replace(/```/g, '') // Also remove code block markers
              .trim(); // Remove any leading/trailing whitespace
            translatedObject[key] = cleanedExisting;
          } else {
            // Check if we recently had an error for this translation
            const errorCacheKey = this.getCacheKey(productKey, key, targetLanguage);
            const lastErrorTime = this.errorCache.get(errorCacheKey);
            if (lastErrorTime && Date.now() - lastErrorTime < this.ERROR_RETRY_DELAY) {
              console.log(`Skipping translation of ${key} due to recent error, returning original content`);
              translatedObject[key] = value;
              continue;
            }
            
            try {
              // Translate the string value
              const translated = await translationService.translateText(
                value,
                sourceLanguage,
                targetLanguage
              );
              
              // Clean up triple quotation marks and other formatting artifacts
              const cleanedTranslated = translated
                .replace(/"""/g, '') // Remove all triple quotes
                .replace(/```/g, '') // Also remove code block markers if they appear inappropriately
                .trim(); // Remove any leading/trailing whitespace
              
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
              
              const containsErrorMessage = errorPatterns.some(pattern => 
                cleanedTranslated.includes(pattern)
              );
              
              if (containsErrorMessage) {
                console.warn(`Translation of ${key} contains error message, returning original content:`, cleanedTranslated);
                
                // Track this error in the error cache
                this.errorCache.set(errorCacheKey, Date.now());
                
                translatedObject[key] = value;
                continue;
              }

              // Save the translation
              await this.saveTranslation(
                productKey,
                key,
                sourceLanguage,
                targetLanguage,
                value,
                cleanedTranslated
              );

              translatedObject[key] = cleanedTranslated;
            } catch (error) {
              console.warn(`Translation failed for key ${key}, using original:`, error);
              
              // Track this error in the error cache
              this.errorCache.set(errorCacheKey, Date.now());
              
              translatedObject[key] = value;
            }
          }
        } else if (typeof value === 'object') {
          // Recursively translate nested objects
          translatedObject[key] = await this.translateProductContent(
            value,
            targetLanguage,
            `${productKey}_${key}`,
            sourceLanguage
          );
        } else {
          // Keep non-string values as-is
          translatedObject[key] = value;
        }
      }
      
      return translatedObject;
    }

    return content;
  }

  async cleanupTranslations(): Promise<void> {
    // Check if Supabase is available
    if (!this.isSupabaseAvailable) {
      await this.checkSupabaseConnection();
    }

    if (!this.isSupabaseAvailable) {
      console.warn('Supabase not available, cannot cleanup translations from database');
      return;
    }

    try {
      const { error } = await supabaseClient
        .from('product_translations')
        .delete()
        .eq('translation_status', 'error');

      if (error) {
        console.warn('Error cleaning up translations from Supabase:', error);
        throw new Error(`Failed to cleanup translations: ${error.message}`);
      }

      console.log('Successfully cleaned up error translations from database');
    } catch (error) {
      console.warn('Failed to cleanup translations from Supabase:', error);
      this.isSupabaseAvailable = false;
      throw error;
    }
  }

  // Method to clear all translations from the database
  async clearAllTranslations(): Promise<void> {
    // Clear in-memory caches
    this.cache.clear();
    this.errorCache.clear();

    // Check if Supabase is available
    if (!this.isSupabaseAvailable) {
      await this.checkSupabaseConnection();
    }

    if (!this.isSupabaseAvailable) {
      console.warn('Supabase not available, cannot clear translations from database');
      throw new Error('Database connection unavailable');
    }

    try {
      // Delete all translations from the database
      const { error } = await supabaseClient
        .from('product_translations')
        .delete()
        .gte('created_at', '1970-01-01'); // This will match all rows since all timestamps are after 1970

      if (error) {
        console.warn('Error clearing translations from Supabase:', error);
        throw new Error(`Failed to clear translations: ${error.message}`);
      }

      console.log('Successfully cleared all translations from database');
    } catch (error) {
      console.warn('Failed to clear translations from Supabase:', error);
      this.isSupabaseAvailable = false;
      throw error;
    }
  }

  // Method to delete translations for a specific product and language
  async deleteProductTranslations(productKey: string, targetLanguage: string): Promise<void> {
    console.log(`Deleting translations for product ${productKey} in language ${targetLanguage}`);
    
    // Clear relevant entries from in-memory cache
    for (const cacheKey of [...this.cache.keys()]) {
      if (cacheKey.startsWith(`${productKey}:`) && cacheKey.endsWith(`:${targetLanguage}`)) {
        this.cache.delete(cacheKey);
      }
    }
    
    // Clear relevant entries from error cache
    for (const errorCacheKey of [...this.errorCache.keys()]) {
      if (errorCacheKey.startsWith(`${productKey}:`) && errorCacheKey.endsWith(`:${targetLanguage}`)) {
        this.errorCache.delete(errorCacheKey);
      }
    }

    // Check if Supabase is available
    if (!this.isSupabaseAvailable) {
      await this.checkSupabaseConnection();
    }

    if (!this.isSupabaseAvailable) {
      console.warn('Supabase not available, translations deleted only from memory cache');
      return;
    }

    try {
      // Delete translations for this product and language from the database
      const { error } = await supabaseClient
        .from('product_translations')
        .delete()
        .eq('product_key', productKey)
        .eq('target_language', targetLanguage);

      if (error) {
        console.warn(`Error deleting translations for ${productKey} in ${targetLanguage}:`, error);
        throw new Error(`Failed to delete translations: ${error.message}`);
      }

      console.log(`Successfully deleted translations for ${productKey} in ${targetLanguage}`);
    } catch (error) {
      console.warn(`Failed to delete translations for ${productKey} in ${targetLanguage}:`, error);
      this.isSupabaseAvailable = false;
      throw error;
    }
  }

  // Method to clear cache if needed
  clearCache(): void {
    this.cache.clear();
    this.translationBatchCache.clear();
    this.translationBatchCache.clear();
    this.errorCache.clear();
  }

  // Method to get cache status
  getCacheStatus(): { size: number, isSupabaseAvailable: boolean, errorCacheSize: number } {
    return {
      size: this.cache.size,
      batchCacheSize: this.translationBatchCache.size,
      isSupabaseAvailable: this.isSupabaseAvailable,
      errorCacheSize: this.errorCache.size
    };
  }
}

export const persistentTranslationService = new PersistentTranslationService();