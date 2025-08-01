import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { translationService } from '../services/translationService';

interface AutoTranslationContextType {
  isAutoTranslationEnabled: boolean;
  setAutoTranslationEnabled: (enabled: boolean) => void;
  isTranslating: boolean;
  translationProgress: number;
  clearTranslationCache: () => void;
  getCacheStats: () => any;
}

const AutoTranslationContext = createContext<AutoTranslationContextType | undefined>(undefined);

interface AutoTranslationProviderProps {
  children: React.ReactNode;
}

export function AutoTranslationProvider({ children }: AutoTranslationProviderProps) {
  const { i18n } = useTranslation();
  const [isAutoTranslationEnabled, setIsAutoTranslationEnabled] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationProgress, setTranslationProgress] = useState(0);

  // Charger les préférences depuis localStorage
  useEffect(() => {
    const saved = localStorage.getItem('auto_translation_enabled');
    if (saved !== null) {
      setIsAutoTranslationEnabled(JSON.parse(saved));
    }
  }, []);

  // Sauvegarder les préférences
  const setAutoTranslationEnabled = (enabled: boolean) => {
    setIsAutoTranslationEnabled(enabled);
    localStorage.setItem('auto_translation_enabled', JSON.stringify(enabled));
  };

  const clearTranslationCache = () => {
    translationService.clearCache();
  };

  const getCacheStats = () => {
    return translationService.getCacheStats();
  };

  // Afficher une notification quand la traduction automatique est active
  useEffect(() => {
    if (isAutoTranslationEnabled && i18n.language !== 'fr') {
      // Afficher une notification discrète
      const notification = document.createElement('div');
      notification.className = 'fixed top-20 right-4 bg-digital-orange-1 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm';
      notification.innerHTML = `
        <div class="flex items-center space-x-2">
          <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          <span>Traduction automatique activée</span>
        </div>
      `;
      
      document.body.appendChild(notification);
      
      // Supprimer après 3 secondes
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 3000);
    }
  }, [i18n.language, isAutoTranslationEnabled]);

  const value: AutoTranslationContextType = {
    isAutoTranslationEnabled,
    setAutoTranslationEnabled,
    isTranslating,
    translationProgress,
    clearTranslationCache,
    getCacheStats
  };

  return (
    <AutoTranslationContext.Provider value={value}>
      {children}
    </AutoTranslationContext.Provider>
  );
}

export function useAutoTranslationContext() {
  const context = useContext(AutoTranslationContext);
  if (context === undefined) {
    throw new Error('useAutoTranslationContext must be used within an AutoTranslationProvider');
  }
  return context;
}