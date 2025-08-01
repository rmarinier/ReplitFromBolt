import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { personaOfferService } from '../services/personaOfferService';
import { usePersonaContext } from '../contexts/PersonaContext';
import { useTranslation } from 'react-i18next';

interface PersonaSummaryCardProps {
  offerId: string;
  className?: string;
}

export default function PersonaSummaryCard({ offerId, className = '' }: PersonaSummaryCardProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { t, i18n } = useTranslation();
  const { selectedPersona } = usePersonaContext();

  useEffect(() => {
    const loadSummary = async () => {
      if (!selectedPersona) {
        setSummary(null);
        return;
      }

      setIsLoading(true);
      try {
        const personaSummary = await personaOfferService.getOfferSummary(
          offerId,
          selectedPersona.personaType,
          i18n.language
        );
        setSummary(personaSummary);
      } catch (error) {
        console.error('Error loading persona summary:', error);
        setSummary(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadSummary();
  }, [offerId, selectedPersona, i18n.language]);

  if (!selectedPersona || (!summary && !isLoading)) {
    return null;
  }

  return (
    <div className={`rounded-lg p-4 mb-6 ${selectedPersona.colorClass} bg-opacity-10 dark:bg-opacity-20 ${className}`}>
      {isLoading ? (
        <div className="flex items-center justify-center py-2">
          <Loader2 size={20} className="animate-spin text-grey-600 dark:text-grey-400" />
          <span className="ml-2 text-sm text-grey-600 dark:text-grey-400">
            Génération du résumé personnalisé...
          </span>
        </div>
      ) : summary ? (
        <div>
          <div className="flex items-center mb-2">
            <div className={`w-3 h-3 rounded-full ${selectedPersona.colorClass}`}></div>
            <span className="ml-2 text-sm font-medium">
              {t('product.personaSummary.title', 'Résumé pour {{name}}', { name: selectedPersona.name })}
            </span>
          </div>
          <p className="text-sm text-grey-700 dark:text-grey-300 italic">
            {summary}
          </p>
        </div>
      ) : (
        <div className="text-center py-2">
          <p className="text-sm text-grey-600 dark:text-grey-400 italic">
            {t('product.personaSummary.unavailable', 'Résumé personnalisé non disponible.')}
          </p>
        </div>
      )}
    </div>
  );
}