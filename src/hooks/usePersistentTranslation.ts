import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { persistentTranslationService } from '../services/persistentTranslationService';
import { useTheme } from '../contexts/ThemeContext';

interface ProductContent {
  [key: string]: any;
}

interface UsePersistentTranslationOptions {
  productKey: string;
  sourceLanguage?: string;
  enableAutoTranslation?: boolean;
  preGenerateAll?: boolean;
}

export function usePersistentTranslation(
  originalContent: ProductContent,
  options: UsePersistentTranslationOptions
) {
  const { i18n } = useTranslation();
  const { actualTheme } = useTheme();
  const [translatedContent, setTranslatedContent] = useState<ProductContent>(originalContent);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [hasTranslations, setHasTranslations] = useState(false);

  const {
    productKey,
    sourceLanguage = 'fr',
    enableAutoTranslation = true,
    preGenerateAll = false
  } = options;

  // Helper function to format error messages for better UX
  const formatErrorMessage = (error: any): string => {
    const errorMessage = error?.message || error?.toString() || 'Unknown error';
    
   // Check for Alex persona responses
   if (errorMessage.includes("Alex from Orange Business") || 
       errorMessage.includes("Alex, your Orange Business")) {
     return 'Translation error: Invalid response format';
   }
   
    // Check for Gemini API quota exceeded errors
    if (errorMessage.includes('You exceeded your current quota') || 
        errorMessage.includes('quota') || 
        errorMessage.includes('429')) {
      return 'API quota exceeded. Translation paused.';
    }
    
    // Check for other common API errors
    if (errorMessage.includes('daily conversation limit')) {
      return 'Translation service temporarily unavailable. Please try again later.';
    }
    
    // Generic translation error
    return 'Translation temporarily unavailable';
  };

  // Effet pour vérifier et charger les traductions
  useEffect(() => {
    console.log(`[usePersistentTranslation] Hook called for ${productKey}`);
    console.log(`[usePersistentTranslation] Current language: ${i18n.language}`);
    console.log(`[usePersistentTranslation] Source language: ${sourceLanguage}`);
    console.log(`[usePersistentTranslation] Auto translation enabled: ${enableAutoTranslation}`);
    console.log(`[usePersistentTranslation] Current theme: ${actualTheme}`);

    const loadTranslations = async () => {
      if (!enableAutoTranslation) {
        console.log(`[usePersistentTranslation] Auto translation disabled, using original content`);
        setTranslatedContent(originalContent);
        return;
      }

      // Si on est dans la langue source, pas besoin de traduction
      if (i18n.language === sourceLanguage) {
        console.log(`[usePersistentTranslation] Same language as source, using original content`);
        setTranslatedContent(originalContent);
        
        // Optionnel : pré-générer toutes les traductions en arrière-plan
        if (preGenerateAll) {
          console.log(`[usePersistentTranslation] Starting background pre-generation for all languages`);
          persistentTranslationService.preGenerateTranslations(
            originalContent,
            productKey,
            sourceLanguage
          ).catch(error => {
            console.warn('Background translation generation failed:', error);
          });
        }
        return;
      }

      console.log(`[usePersistentTranslation] Starting translation process`);
      setIsTranslating(true);
      setTranslationError(null);

      try {
        // Vérifier si des traductions existent déjà
        console.log(`[usePersistentTranslation] Checking if translations exist for ${productKey} in ${i18n.language}`);
        let translationsExist = await persistentTranslationService.hasTranslations(
          productKey,
          i18n.language
        );
        console.log(`[usePersistentTranslation] Translations exist: ${translationsExist}`);
        setHasTranslations(translationsExist);

        console.log(`🔍 Loading translations for ${productKey} (${sourceLanguage} → ${i18n.language})`);

        // Charger ou générer les traductions avec optimisation par lots
        const translated = await persistentTranslationService.translateProductContent(
          originalContent,
          i18n.language,
          productKey,
          sourceLanguage,
          true // Activer le chargement par lots
        );

        console.log(`[usePersistentTranslation] Translation completed, setting translated content`);
        console.log(`[usePersistentTranslation] Translated title:`, translated.title);
        setTranslatedContent(translated);
        console.log(`✅ Translations loaded for ${productKey}`);

      } catch (error) {
        console.error('[usePersistentTranslation] Translation loading failed:', error);
        const userFriendlyError = formatErrorMessage(error);
        setTranslationError(userFriendlyError);
        setTranslatedContent(originalContent);
      } finally {
        console.log(`[usePersistentTranslation] Translation process finished`);
        setIsTranslating(false);
      }
    };

    loadTranslations();
  }, [i18n.language, productKey, sourceLanguage, enableAutoTranslation, preGenerateAll, actualTheme]);

  // Fonction pour forcer la régénération des traductions
  const regenerateTranslations = async () => {
    if (i18n.language === sourceLanguage) return;

    console.log(`[usePersistentTranslation] Regenerating translations for ${productKey}`);
    setIsTranslating(true);
    setTranslationError(null);

    try {
      // Supprimer d'abord les traductions existantes pour ce produit et cette langue
      await persistentTranslationService.deleteProductTranslations(productKey, i18n.language);
      
      console.log(`🔄 Regenerating translations for ${productKey}`);
      
      // Fixed parameter order
      const translated = await persistentTranslationService.translateProductContent(
        originalContent,
        i18n.language,
        productKey,
        sourceLanguage,
        true // Activer le chargement par lots
      );

      setTranslatedContent(translated);
      setHasTranslations(true);
      
    } catch (error) {
      console.error('Translation regeneration failed:', error);
      const userFriendlyError = formatErrorMessage(error);
      setTranslationError(userFriendlyError);
    } finally {
      setIsTranslating(false);
    }
  };

  console.log(`[usePersistentTranslation] Returning content with title:`, translatedContent.title);

  return {
    content: translatedContent,
    isTranslating,
    translationError,
    hasTranslations,
    sourceLanguage,
    targetLanguage: i18n.language,
    regenerateTranslations
  };
}