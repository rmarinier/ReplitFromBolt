import React, { useState, useEffect } from 'react';
import { getRandomKeywords, personaColors, personaBackgroundColors, type Keyword, type PersonaType } from '../data/keywords';
import { usePersonaContext } from '../contexts/PersonaContext';
import { useTranslation } from 'react-i18next';

interface KeywordCloudProps {
  onKeywordClick: (keywordMessage: string, keywordId: string) => void;
  className?: string;
}

// Fonction pour obtenir le nom d'affichage du persona
const getPersonaDisplayName = (personaType: PersonaType): string => {
  const displayNames: Record<PersonaType, string> = {
    'ceo': 'CEO',
    'cto': 'CTO',
    'coo': 'COO',
    'cfo': 'CFO',
    'ciso': 'CISO',
    'data-leader': 'Data Leader',
    'ai-manager': 'AI Manager',
    'telecom-manager': 'Telecom Manager'
  };
  
  return displayNames[personaType] || personaType.toUpperCase();
};

export default function KeywordCloud({ onKeywordClick, className = '' }: KeywordCloudProps) {
  const { t } = useTranslation();
  const [keywords] = useState(() => getRandomKeywords(15));
  const [visibleKeywords, setVisibleKeywords] = useState<number[]>([]);
  const { setSelectedPersona } = usePersonaContext();

  // Animation d'apparition TRÈS rapide des mots-clés
  useEffect(() => {
    const timer = setTimeout(() => {
      keywords.forEach((_, index) => {
        setTimeout(() => {
          setVisibleKeywords(prev => [...prev, index]);
        }, index * 30); // Délai réduit à 30ms entre chaque mot-clé (était 100ms)
      });
    }, 100); // Délai initial réduit à 100ms (était 300ms)

    return () => clearTimeout(timer);
  }, [keywords]);

  const handleKeywordClick = (keyword: Keyword) => {
    // Créer un message contextuel basé sur le mot-clé et le persona
    const translatedKeyword = t(`keywords.${keyword.id}`);
    const contextualMessage = `Je m'intéresse à ${translatedKeyword.toLowerCase()}. Pouvez-vous me présenter vos solutions Orange Business dans ce domaine ?`;
    
    // Mettre à jour le persona sélectionné avec le nom du persona (pas le mot-clé)
    setSelectedPersona({
      name: getPersonaDisplayName(keyword.persona), // Utiliser le nom du persona
      colorClass: personaBackgroundColors[keyword.persona],
      personaType: keyword.persona
    });
    
    // Appeler la fonction de clic existante
    onKeywordClick(contextualMessage, keyword.id);
  };

  // Fonction pour gérer le clic sur un persona dans la légende
  const handlePersonaClick = (persona: PersonaType) => {
    // Trouver un mot-clé associé à ce persona
    const keywordForPersona = keywords.find(k => k.persona === persona) || 
                              getRandomKeywords(5).find(k => k.persona === persona);
    
    if (keywordForPersona) {
      // Utiliser le mot-clé trouvé pour déclencher la même action que si on cliquait sur un mot-clé
      handleKeywordClick(keywordForPersona);
    } else {
      // Fallback si aucun mot-clé n'est trouvé pour ce persona
      const contextualMessage = `Je m'intéresse aux solutions pour les ${getPersonaDisplayName(persona)}. Pouvez-vous me présenter vos offres adaptées à ce profil ?`;
      
      setSelectedPersona({
        name: getPersonaDisplayName(persona), // Utiliser le nom formaté du persona
        colorClass: personaBackgroundColors[persona],
        personaType: persona
      });
      
      onKeywordClick(contextualMessage, persona);
    }
  };

  return (
    <div className={`flex flex-col h-full overflow-hidden ${className}`}>
      {/* Zone centrale flexible pour les mots-clés */}
      <div className="flex-1 px-4 py-6 flex items-center justify-center overflow-y-auto">
        <div className="flex flex-wrap gap-2 justify-center max-w-full">
          {keywords.map((keyword, index) => (
            <button
              key={keyword.id}
              onClick={() => handleKeywordClick(keyword)}
              className={`
                px-3 py-1.5 rounded-full border-2 bg-transparent
                transition-all duration-200 ease-out
                hover:scale-105 hover:shadow-sm
                focus:outline-none focus:ring-2 focus:ring-offset-1
                text-xs font-medium
                ${personaColors[keyword.persona]}
                ${visibleKeywords.includes(index) 
                  ? 'opacity-100 translate-y-0 scale-100' 
                  : 'opacity-0 translate-y-8 scale-95'
                }
              `}
              style={{
                transform: visibleKeywords.includes(index) 
                  ? 'translateY(0px) scale(1)' 
                  : 'translateY(32px) scale(0.95)',
                transitionDelay: `${index * 20}ms` // Délai encore plus réduit
              }}
              title={`Découvrir nos solutions ${keyword.text}`}
            >
              {t(`keywords.${keyword.id}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Légende des personas en bas */}
      <div className="p-4 pt-2 border-t border-grey-200 dark:border-grey-700 bg-grey-50 dark:bg-grey-800 transition-colors duration-300">
        <p className="text-xs text-grey-500 dark:text-grey-400 mb-2 text-center transition-colors duration-300">Couleurs par profil :</p>
        <div className="flex flex-wrap justify-center gap-1 text-xs">
          <button 
            onClick={() => handlePersonaClick('ceo')}
            className="persona-ceo px-1.5 py-0.5 rounded text-xs hover:bg-opacity-20 transition-colors duration-200 cursor-pointer"
            title={t('personas.ceo.title')}
          >
            CEO
          </button>
          <button 
            onClick={() => handlePersonaClick('cto')}
            className="persona-cto px-1.5 py-0.5 rounded text-xs hover:bg-opacity-20 transition-colors duration-200 cursor-pointer"
            title={t('personas.cto.title')}
          >
            CTO
          </button>
          <button 
            onClick={() => handlePersonaClick('coo')}
            className="persona-coo px-1.5 py-0.5 rounded text-xs hover:bg-opacity-20 transition-colors duration-200 cursor-pointer"
            title={t('personas.coo.title')}
          >
            COO
          </button>
          <button 
            onClick={() => handlePersonaClick('cfo')}
            className="persona-cfo px-1.5 py-0.5 rounded text-xs hover:bg-opacity-20 transition-colors duration-200 cursor-pointer"
            title={t('personas.cfo.title')}
          >
            CFO
          </button>
          <button 
            onClick={() => handlePersonaClick('ciso')}
            className="persona-ciso px-1.5 py-0.5 rounded text-xs hover:bg-opacity-20 transition-colors duration-200 cursor-pointer"
            title={t('personas.ciso.title')}
          >
            CISO
          </button>
          <button 
            onClick={() => handlePersonaClick('data-leader')}
            className="persona-data-leader px-1.5 py-0.5 rounded text-xs hover:bg-opacity-20 transition-colors duration-200 cursor-pointer"
            title={t('personas.data-leader.title')}
          >
            Data
          </button>
          <button 
            onClick={() => handlePersonaClick('ai-manager')}
            className="persona-ai-manager px-1.5 py-0.5 rounded text-xs hover:bg-opacity-20 transition-colors duration-200 cursor-pointer"
            title={t('personas.ai-manager.title')}
          >
            IA
          </button>
          <button 
            onClick={() => handlePersonaClick('telecom-manager')}
            className="persona-telecom-manager px-1.5 py-0.5 rounded text-xs hover:bg-opacity-20 transition-colors duration-200 cursor-pointer"
            title={t('personas.telecom-manager.title')}
          >
            Telecom
          </button>
        </div>
      </div>
    </div>
  );
}