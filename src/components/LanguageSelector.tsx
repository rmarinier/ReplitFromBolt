import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'el', name: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ar', name: 'العربية', flag: '🇦🇪' }
];

interface LanguageSelectorProps {
  onLanguageChange?: (languageCode: string) => void;
  variant?: 'header' | 'agent';
  className?: string;
}

export default function LanguageSelector({ 
  onLanguageChange, 
  variant = 'header',
  className = '' 
}: LanguageSelectorProps) {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const selectorRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLanguageChange = (languageCode: string) => {
    i18n.changeLanguage(languageCode);
    localStorage.setItem('i18nextLng', languageCode);
    setIsOpen(false);
    
    if (onLanguageChange) {
      onLanguageChange(languageCode);
    }

    // Announce language change to screen readers
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = `${t('aiAgent.languageSelector.label')} ${getCurrentLanguage().name}`;
    document.body.appendChild(announcement);
    setTimeout(() => document.body.removeChild(announcement), 1000);
  };

  const getCurrentLanguage = () => {
    return SUPPORTED_LANGUAGES.find(lang => lang.code === i18n.language) || SUPPORTED_LANGUAGES[0];
  };

  const currentLanguage = getCurrentLanguage();

  if (variant === 'agent') {
    return (
      <div className={`relative ${className}`} ref={selectorRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="hover:bg-grey-100 dark:hover:bg-grey-800 p-1 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-digital-orange-1 dark:focus:ring-digital-orange-1"
          aria-label={t('aiAgent.languageSelector.tooltip')}
          title={t('aiAgent.languageSelector.tooltip')}
        >
          <Globe size={18} aria-hidden="true" className="text-grey-600 dark:text-grey-400" />
        </button>
        
        {isOpen && (
          <div className="absolute top-full right-0 mt-2 bg-white dark:bg-grey-800 rounded-lg shadow-lg border border-grey-300 dark:border-grey-700 py-2 min-w-[200px] z-10 transition-colors duration-300">
            <div className="px-3 py-1 text-xs font-semibold text-grey-600 dark:text-grey-400 border-b border-grey-200 dark:border-grey-700 mb-1 transition-colors duration-300">
              {t('aiAgent.languageSelector.label')}
            </div>
            {SUPPORTED_LANGUAGES.map((language) => (
              <button
                key={language.code}
                onClick={() => handleLanguageChange(language.code)}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-grey-100 dark:hover:bg-grey-700 transition-colors flex items-center space-x-2 ${
                  i18n.language === language.code ? 'bg-digital-orange-1/10 text-digital-orange-1' : 'text-grey-900 dark:text-grey-100'
                }`}
              >
                <span className="text-base">{language.flag}</span>
                <span>{language.name}</span>
                {i18n.language === language.code && (
                  <span className="ml-auto text-digital-orange-1">✓</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} ref={selectorRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-grey-100 dark:bg-grey-800 hover:bg-grey-200 dark:hover:bg-grey-700 transition-colors focus:outline-none focus:ring-2 focus:ring-digital-orange-1 dark:focus:ring-digital-orange-1"
        aria-label={t('aiAgent.languageSelector.tooltip')}
      >
        <Globe size={16} aria-hidden="true" className="text-grey-600 dark:text-grey-400" />
        <span className="text-sm font-medium text-grey-900 dark:text-grey-100">{currentLanguage.flag} {currentLanguage.name}</span>
        <ChevronDown size={14} className={`transition-transform text-grey-600 dark:text-grey-400 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 bg-white dark:bg-grey-800 rounded-lg shadow-lg border border-grey-300 dark:border-grey-700 py-2 min-w-[200px] z-10 transition-colors duration-300">
          <div className="px-3 py-1 text-xs font-semibold text-grey-600 dark:text-grey-400 border-b border-grey-200 dark:border-grey-700 mb-1 transition-colors duration-300">
            {t('aiAgent.languageSelector.label')}
          </div>
          {SUPPORTED_LANGUAGES.map((language) => (
            <button
              key={language.code}
              onClick={() => handleLanguageChange(language.code)}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-grey-100 dark:hover:bg-grey-700 transition-colors flex items-center space-x-2 ${
                i18n.language === language.code ? 'bg-digital-orange-1/10 text-digital-orange-1' : 'text-grey-900 dark:text-grey-100'
              }`}
            >
              <span className="text-base">{language.flag}</span>
              <span>{language.name}</span>
              {i18n.language === language.code && (
                <span className="ml-auto text-digital-orange-1">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}