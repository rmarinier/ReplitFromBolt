import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import KeywordSelector from './KeywordSelector';
import OffersList from './OffersList';
import { useTranslation } from 'react-i18next';

interface TwoColumnInterfaceProps {
  initialKeyword: string; // Maintenant un ID de mot-clé
  onOfferSelect: (message: string, productPath?: string) => void;
  className?: string;
  onBack: () => void;
  onViewProductSheet?: (productTitle: string) => void;
  onContactExpert?: () => void;
}

export default function TwoColumnInterface({ 
  initialKeyword, 
  onOfferSelect, 
  className = '',
  onBack,
  onViewProductSheet,
  onContactExpert
}: TwoColumnInterfaceProps) {
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([initialKeyword]);
  const [combinedKeyword, setCombinedKeyword] = useState('');
  const [relevantOfferIds, setRelevantOfferIds] = useState<string[]>([]);
  const [isReturning, setIsReturning] = useState(false);
  const { t } = useTranslation();

  // Mettre à jour le mot-clé combiné quand les sélections changent
  useEffect(() => {
    if (selectedKeywords.length > 0) {
      // Traduire chaque ID de mot-clé et les combiner
      const translatedKeywords = selectedKeywords.map(keywordId => 
        t(`keywords.${keywordId}`)
      );
      setCombinedKeyword(translatedKeywords.join(' + '));
    } else {
      setCombinedKeyword('');
    }
  }, [selectedKeywords, t]);

  const handleKeywordAdd = (keywordId: string) => {
    setSelectedKeywords(prev => [...prev, keywordId]);
  };

  const handleKeywordRemove = (keywordId: string) => {
    const newKeywords = selectedKeywords.filter(k => k !== keywordId);
    setSelectedKeywords(newKeywords);
    
    // Si on supprime tous les mots-clés, déclencher le retour
    if (newKeywords.length === 0) {
      setIsReturning(true);
    }
  };

  // Callback mémorisé pour recevoir les IDs des offres pertinentes
  // Cela évite les re-rendus en boucle de OffersList
  const handleOffersUpdate = useCallback((offerIds: string[]) => {
    setRelevantOfferIds(offerIds);
  }, []); // Pas de dépendances car on ne fait que setter l'état

  // Fonction pour gérer la discussion d'une offre spécifique
  const handleDiscussOffer = useCallback((offerTitle: string, offerDescription: string, productPath?: string) => {
    const message = t('offersList.discussOfferPrompt', `J'aimerais discuter de {{productTitle}}. Pouvez-vous me donner plus d'informations sur cette solution et comment elle pourrait répondre à mes besoins ?`, { productTitle: offerTitle });
    onOfferSelect(message, productPath);
  }, [onOfferSelect, t]);

  // Gérer le retour automatique quand aucun mot-clé n'est sélectionné
  useEffect(() => {
    if (selectedKeywords.length === 0 && isReturning) {
      const timer = setTimeout(() => {
        onBack();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [selectedKeywords, isReturning, onBack]);

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header compact avec bouton retour - HAUTEUR RÉDUITE */}
      <div className="px-4 py-1 border-b border-grey-200 dark:border-grey-700 bg-digital-orange-1 text-white flex-shrink-0 transition-colors duration-300">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-1 hover:bg-white/20 rounded-full transition-colors"
            aria-label={t('twoColumnInterface.backToKeywords')}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h3 className="text-sm font-semibold">{t('twoColumnInterface.customSearch')}</h3>
          </div>
        </div>
      </div>

      {/* Interface 2 colonnes */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Colonne gauche : Sélecteur de mots-clés */}
        <div className="w-1/2 border-r border-grey-200 dark:border-grey-700 flex flex-col overflow-hidden transition-colors duration-300">
          <KeywordSelector
            selectedKeywords={selectedKeywords}
            onKeywordAdd={handleKeywordAdd}
            onKeywordRemove={handleKeywordRemove}
            relevantOfferIds={relevantOfferIds}
            className="flex-1"
          />
        </div>

        {/* Colonne droite : Liste des résultats */}
        <div className="w-1/2 flex flex-col overflow-hidden">
          {selectedKeywords.length > 0 ? (
            <>
              {/* Liste des offres */}
              <div className="flex-1 min-h-0 overflow-hidden">
                <OffersList 
                  keyword={combinedKeyword}
                  onOfferSelect={onOfferSelect}
                  onBack={onBack}
                  onOffersUpdate={handleOffersUpdate}
                  onDiscussOffer={handleDiscussOffer}
                  onViewProductSheet={onViewProductSheet}
                  onContactExpert={onContactExpert}
                  hideHeader={true}
                />
              </div>
            </>
          ) : (
            /* Message si aucun mot-clé sélectionné */
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-grey-200 dark:bg-grey-700 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300">
                  <ArrowLeft size={24} className="text-grey-500 dark:text-grey-400 transition-colors duration-300" />
                </div>
                <p className="text-grey-600 dark:text-grey-400 mb-2 transition-colors duration-300">{t('twoColumnInterface.noKeywordsSelected')}</p>
                <p className="text-sm text-grey-500 dark:text-grey-500 transition-colors duration-300">
                  {t('twoColumnInterface.selectKeywordsToSeeResults')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}