import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { getRandomKeywords, personaColors, type Keyword, getKeywordsByProduct } from '../data/keywords';
import { useTranslation } from 'react-i18next';

interface KeywordSelectorProps {
  selectedKeywords: string[]; // Maintenant des IDs de mots-clés
  onKeywordAdd: (keywordId: string) => void;
  onKeywordRemove: (keywordId: string) => void;
  relevantOfferIds?: string[];
  className?: string;
}

export default function KeywordSelector({ 
  selectedKeywords, 
  onKeywordAdd, 
  onKeywordRemove,
  relevantOfferIds = [],
  className = '' 
}: KeywordSelectorProps) {
  const [suggestedKeywords, setSuggestedKeywords] = useState<Keyword[]>([]);
  const [sortedKeywordIds, setSortedKeywordIds] = useState<string[]>([]);
  const { t } = useTranslation();

  // Trier les mots-clés sélectionnés par ordre alphabétique
  useEffect(() => {
    const sorted = [...selectedKeywords].sort((a, b) => 
      t(`keywords.${a}`).localeCompare(t(`keywords.${b}`), 'fr')
    );
    setSortedKeywordIds(sorted);
  }, [selectedKeywords]);

  // Générer des suggestions basées sur les offres pertinentes
  useEffect(() => {
    if (relevantOfferIds.length > 0) {
      const suggestions = new Set<Keyword>();
      
      relevantOfferIds.forEach(offerId => {
        const keywords = getKeywordsByProduct(offerId);
        keywords.forEach(keyword => {
          if (!selectedKeywords.includes(keyword.id)) {
            suggestions.add(keyword);
          }
        });
      });
      
      setSuggestedKeywords(Array.from(suggestions).slice(0, 8));
    } else {
      setSuggestedKeywords([]);
    }
  }, [relevantOfferIds, selectedKeywords]);

  const handleKeywordRemove = (keywordId: string) => {
    onKeywordRemove(keywordId);
  };

  const handleSuggestedKeywordAdd = (keywordId: string) => {
    if (selectedKeywords.includes(keywordId)) return;
    onKeywordAdd(keywordId);
  };

  return (
    <div className={`bg-white dark:bg-grey-900 flex flex-col keyword-selector-container relative overflow-hidden transition-colors duration-300 ${className}`}>
      {/* Section des mots-clés sélectionnés - RÉDUITE EN HAUTEUR */}
      <div className="py-2 px-4 border-b border-grey-200 dark:border-grey-700 flex-shrink-0 overflow-y-auto transition-colors duration-300">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-grey-900 dark:text-grey-100 text-sm transition-colors duration-300">{t('keywordSelector.selectedKeywords')}</h3>
          <span className="text-xs text-grey-500 dark:text-grey-400 transition-colors duration-300">
            {selectedKeywords.length > 1 && t('keywordSelector.sortedAlphabetically')}
          </span>
        </div>

        {/* Mots-clés sélectionnés */}
        <div className="flex flex-wrap gap-2 mb-1">
          {sortedKeywordIds.map((keywordId, index) => (
            <div
              key={keywordId}
              data-keyword={keywordId}
              className="flex items-center space-x-2 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 border border-digital-orange-1/30 dark:border-digital-orange-1/40 rounded-full px-3 py-1.5 text-sm transition-colors duration-300"
            >
              <span className="text-digital-orange-1 font-medium">{t(`keywords.${keywordId}`)}</span>
              <button
                onClick={() => handleKeywordRemove(keywordId)}
                className="text-digital-orange-1 hover:text-digital-orange-2 transition-colors"
                aria-label={t('keywordSelector.removeKeyword', { keyword: t(`keywords.${keywordId}`) })}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>

        {selectedKeywords.length === 0 && (
          <p className="text-grey-500 dark:text-grey-400 text-sm italic transition-colors duration-300">{t('keywordSelector.noKeywordsSelected')}</p>
        )}
      </div>

      {/* Section des suggestions basées sur les résultats */}
      {suggestedKeywords.length > 0 && (
        <div className="flex-1 p-4 overflow-y-auto min-h-0">
          <h4 className="font-medium text-grey-900 dark:text-grey-100 text-sm mb-3 flex items-center transition-colors duration-300">
            💡 {t('keywordSelector.suggestionsTitle')}
          </h4>
          
          {/* Mots-clés suggérés avec le même style que le nuage */}
          <div className="flex flex-wrap gap-2 justify-center">
            {suggestedKeywords.map((keyword, index) => (
              <button
                key={keyword.id}
                onClick={() => handleSuggestedKeywordAdd(keyword.id)}
                className={`
                  px-3 py-1.5 rounded-full border-2 bg-transparent
                  transition-all duration-200
                  hover:scale-105 hover:shadow-sm
                  focus:outline-none focus:ring-2 focus:ring-offset-1
                  text-xs font-medium
                  ${personaColors[keyword.persona]}
                `}
                title={t('keywordSelector.addKeywordTooltip', { keyword: t(`keywords.${keyword.id}`) })}
              >
                + {t(`keywords.${keyword.id}`)}
              </button>
            ))}
          </div>
          
          <p className="text-xs text-grey-600 dark:text-grey-400 mt-3 text-center opacity-80 transition-colors duration-300">
            {t('keywordSelector.suggestionsHelp')}
          </p>
        </div>
      )}

      {/* Message si pas de suggestions */}
      {suggestedKeywords.length === 0 && selectedKeywords.length > 0 && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <p className="text-grey-500 dark:text-grey-400 text-sm transition-colors duration-300">
              {t('keywordSelector.noSuggestions')}
            </p>
            <p className="text-xs text-grey-400 dark:text-grey-500 mt-1 transition-colors duration-300">
              {t('keywordSelector.suggestionsWillAppear')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}