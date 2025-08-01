import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Loader2, AlertCircle, RefreshCw, CheckCircle, X } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface TranslationIndicatorProps {
  isTranslating: boolean;
  translationError?: string | null;
  sourceLanguage: string;
  targetLanguage: string;
  hasTranslations?: boolean;
  onRegenerate?: () => void;
  className?: string;
}

export default function TranslationIndicator({
  isTranslating,
  translationError,
  sourceLanguage,
  targetLanguage,
  hasTranslations = false,
  onRegenerate,
  className = ''
}: TranslationIndicatorProps) {
  const { t } = useTranslation();
  const { actualTheme } = useTheme();
  const [isVisible, setIsVisible] = useState(true);
  const [isAutoFading, setIsAutoFading] = useState(false);

  // Auto-fade effect when translation is completed
  React.useEffect(() => {
    if (!isTranslating && !translationError && isVisible && !isAutoFading && sourceLanguage !== targetLanguage) {
      setIsAutoFading(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setIsAutoFading(false);
      }, 2000); // 2 seconds delay

      return () => clearTimeout(timer);
    }
  }, [isTranslating, translationError, isVisible, isAutoFading, sourceLanguage, targetLanguage]);

  // Reset visibility when translation starts
  React.useEffect(() => {
    if (isTranslating && sourceLanguage !== targetLanguage) {
      setIsVisible(true);
      setIsAutoFading(false);
    }
  }, [isTranslating, sourceLanguage, targetLanguage]);

  if (sourceLanguage === targetLanguage) {
    return null; // Pas d'indicateur si même langue ou si fermé
  }

  if (!isVisible && !isTranslating) {
    return null; // Ne pas afficher si fermé et pas en cours de traduction
  }

  const languageNames: Record<string, string> = {
    'en': 'English',
    'fr': 'Français',
    'it': 'Italiano',
    'de': 'Deutsch',
    'el': 'Ελληνικά',
    'hi': 'हिन्दी',
    'ar': 'العربية'
  };

  const getStatusColor = () => {
    if (isTranslating) return 'bg-blue-500';
    if (translationError) return 'bg-red-500';
    if (hasTranslations) return 'bg-green-500';
    return 'bg-yellow-500';
  };

  const getStatusIcon = () => {
    if (isTranslating) return <Loader2 size={16} className="animate-spin" />;
    if (translationError) return <AlertCircle size={16} />;
    if (hasTranslations) return <CheckCircle size={16} />;
    return <Globe size={16} />;
  };

  const getStatusText = () => {
    if (isTranslating) return 'Traduction en cours...';
    if (translationError) return 'Erreur de traduction';
    if (hasTranslations) return 'Traductions sauvegardées. Régénérer ?';
    return 'Traduction disponible';
  };

  return (
    <div className={`fixed top-16 right-4 z-40 ${className}`}>
      <div className={`
        px-3 py-2 rounded-lg shadow-lg text-sm max-w-xs text-white transition-opacity duration-1000
        ${getStatusColor()}
        ${isAutoFading ? 'opacity-0' : 'opacity-100'}
      `}>
        <div className="flex items-center space-x-2">
          {getStatusIcon()}
          
          <div className="flex-1">
            <div className="font-medium">{getStatusText()}</div>
            <div className="text-xs opacity-90">
              {languageNames[sourceLanguage]} → {languageNames[targetLanguage]}
            </div>
          </div>

          {/* Bouton de régénération */}
          {onRegenerate && !isTranslating && (
            <button
              onClick={onRegenerate}
              className="p-1 hover:bg-white/20 rounded transition-colors"
              title="Régénérer les traductions"
            >
              <RefreshCw size={14} />
            </button>
          )}
          
          {/* Bouton de fermeture */}
          <button
            onClick={() => {
              setIsVisible(false);
              setIsAutoFading(false);
            }}
            className="p-1 hover:bg-white/20 rounded transition-colors"
            title="Fermer"
          >
            <X size={14} />
          </button>
        </div>
        
        {translationError && (
          <div className="mt-1 text-xs opacity-90">
            Contenu original affiché
          </div>
        )}

        {hasTranslations && !isTranslating && (
          <div className="mt-1 text-xs opacity-90">
            Cliquez sur l'icône <RefreshCw size={10} className="inline" /> pour mettre à jour
          </div>
        )}
      </div>
    </div>
  );
}