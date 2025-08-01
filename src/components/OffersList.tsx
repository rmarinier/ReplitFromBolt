import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeft, MessageCircle, ShoppingCart, Headset } from 'lucide-react';
import { Icon } from './IconLibrary';
import { getKeywordsByProduct } from '../data/keywords';
import AddToCartButton from './AddToCartButton';
import { useTranslation, TFunction } from 'react-i18next';
import { usePersonaContext } from '../contexts/PersonaContext'; 
import { personaOfferService } from '../services/personaOfferService';
import { products, getProductById } from '../data/products';

interface Offer {
  id: string;
  title: string;
  description: string;
  icon: string;
  path: string;
  relevanceScore: number;
  personaSummary?: string;
}

interface OffersListProps {
  keyword: string;
  onOfferSelect: (message: string, productPath?: string) => void;
  className?: string;
  onBack: () => void;
  onOffersUpdate?: (offerIds: string[]) => void;
  hideHeader?: boolean;
  onDiscussOffer?: (offerTitle: string, offerDescription: string, productPath?: string) => void;
  onViewProductSheet?: (productTitle: string) => void;
  onContactExpert?: () => void;
}

// Base de données des offres avec leurs mots-clés associés

export default function OffersList({ 
  keyword, 
  onOfferSelect, 
  className = '',
  onBack, 
  onOffersUpdate,
  hideHeader = false,
  onDiscussOffer,
  onViewProductSheet,
  onContactExpert
}: OffersListProps) {
  const { t } = useTranslation();
  const [relevantOffers, setRelevantOffers] = useState<Offer[]>([]);
  const [visibleOffers, setVisibleOffers] = useState<number[]>([]);
  const { selectedPersona } = usePersonaContext();
  const { i18n } = useTranslation();

  // Convertir les produits en offres avec traduction
  const offers = useMemo(() => products.map(product => ({
    id: product.id,
    title: product.title, // Clé de traduction
    description: product.description, // Clé de traduction
    icon: product.icon,
    path: `/${product.id}`,
    relevanceScore: 0
  })), []);

  // Calculer la pertinence des offres par rapport au(x) mot(s)-clé(s)
  useEffect(() => {
    const calculateRelevance = async () => {
      const keywords = keyword.toLowerCase().split(' + ').map(k => k.trim());
      
      // Pour un seul mot-clé, utiliser l'ancienne logique
      if (keywords.length === 1) {
        const singleKeyword = keywords[0];
        
        const offersWithRelevance = await Promise.all(offers.map(async (offer) => {
          let score = 0;
          
          // Vérifier si le mot-clé correspond au titre ou à la description
          if (offer.title.toLowerCase().includes(singleKeyword)) score += 10;
          if (offer.description.toLowerCase().includes(singleKeyword)) score += 5;
          
          // Vérifier les mots-clés associés au produit
          const productKeywords = getKeywordsByProduct(offer.id);
          const hasMatchingKeyword = productKeywords.some(pkw => 
            pkw.text.toLowerCase().includes(singleKeyword) || 
            singleKeyword.includes(pkw.text.toLowerCase())
          );
          if (hasMatchingKeyword) score += 15;
          
          // Correspondances spécifiques par mot-clé
          const keywordMappings: Record<string, string[]> = {
            'intelligence artificielle': ['live-intelligence'],
            'ia générative': ['live-intelligence'],
            'llm': ['live-intelligence'],
            'machine learning': ['live-intelligence'],
            'analytics': ['live-intelligence'],
            'cybersécurité': ['security-anticipate', 'security-detect-respond'],
            'sécurité': ['security-anticipate', 'security-detect-respond'],
            'menaces': ['security-anticipate', 'security-detect-respond'],
            'cloud': ['cloud-infrastructures', 'evolution-platform'],
            'réseau': ['flexible-sd-branch', 'evolution-platform'],
            'connectivité': ['internet-platinum', 'evolution-platform'],
            'collaboration': ['workplace-together-webex'],
            'téléphonie': ['workplace-together-webex'],
            'webex': ['workplace-together-webex']
          };
          
          Object.entries(keywordMappings).forEach(([key, productIds]) => {
            if (singleKeyword.includes(key) && productIds.includes(offer.id)) {
              score += 20;
            }
          });

          // Récupérer le résumé personnalisé si un persona est sélectionné
          let personaSummary = undefined;
          if (selectedPersona) {
            try {
              personaSummary = await personaOfferService.getOfferSummary(
                offer.id, 
                selectedPersona.personaType,
                i18n.language
              );
            } catch (error) {
              console.error(`Error getting persona summary for ${offer.id}:`, error);
            }
          }
          
          return { ...offer, relevanceScore: score, personaSummary };
        }));
        
        // Trier par score de pertinence et prendre les plus pertinents
        const sorted = offersWithRelevance
          .filter(offer => offer.relevanceScore > 0)
          .sort((a, b) => b.relevanceScore - a.relevanceScore)
          .slice(0, 6);
        
        // Si aucune correspondance spécifique, afficher toutes les offres
        if (sorted.length === 0) {
          const defaultOffers = await Promise.all(offers.slice(0, 4).map(async (offer) => {
            // Récupérer le résumé personnalisé si un persona est sélectionné
            let personaSummary = undefined;
            if (selectedPersona) {
              try {
                personaSummary = await personaOfferService.getOfferSummary(
                  offer.id, 
                  selectedPersona.personaType,
                  i18n.language
                );
              } catch (error) {
                console.error(`Error getting persona summary for ${offer.id}:`, error);
              }
            }
            return { ...offer, personaSummary };
          }));
          
          setRelevantOffers(defaultOffers);
          if (onOffersUpdate) {
            onOffersUpdate(defaultOffers.map(offer => offer.id));
          }
        } else {
          setRelevantOffers(sorted);
          if (onOffersUpdate) {
            onOffersUpdate(sorted.map(offer => offer.id));
          }
        }
      } else {
        // Pour plusieurs mots-clés, utiliser une logique de filtrage restrictive
        
        // Commencer avec toutes les offres et filtrer progressivement
        let filteredOffers = [...offers];
        
        // Pour chaque mot-clé, ne garder que les offres qui correspondent
        keywords.forEach((kw, index) => {
          const beforeCount = filteredOffers.length;
          
          filteredOffers = filteredOffers.filter(offer => {
            // Vérifier si l'offre correspond à ce mot-clé spécifique
            let matches = false;
            
            // Correspondance dans le titre ou la description
            if (offer.title.toLowerCase().includes(kw) || 
                offer.description.toLowerCase().includes(kw)) {
              matches = true;
            }
            
            // Correspondance dans les mots-clés associés
            const productKeywords = getKeywordsByProduct(offer.id);
            if (productKeywords.some(pkw => 
              pkw.text.toLowerCase().includes(kw) || 
              kw.includes(pkw.text.toLowerCase())
            )) {
              matches = true;
            }
            
            // Correspondances spécifiques
            const keywordMappings: Record<string, string[]> = {
              'intelligence artificielle': ['live-intelligence'],
              'ia générative': ['live-intelligence'],
              'llm': ['live-intelligence'],
              'machine learning': ['live-intelligence'],
              'analytics': ['live-intelligence'],
              'cybersécurité': ['security-anticipate', 'security-detect-respond'],
              'sécurité': ['security-anticipate', 'security-detect-respond'],
              'menaces': ['security-anticipate', 'security-detect-respond'],
              'cloud': ['cloud-infrastructures', 'evolution-platform'],
              'réseau': ['flexible-sd-branch', 'evolution-platform'],
              'connectivité': ['internet-platinum', 'evolution-platform'],
              'collaboration': ['workplace-together-webex'],
              'téléphonie': ['workplace-together-webex'],
              'webex': ['workplace-together-webex']
            };
            
            Object.entries(keywordMappings).forEach(([key, productIds]) => {
              if (kw.includes(key) && productIds.includes(offer.id)) {
                matches = true;
              }
            });
            
            return matches;
          });
        });
        
        // Calculer un score de pertinence pour les offres restantes
        const offersWithRelevancePromises = filteredOffers.map(async (offer) => {
          let score = 0;
          
          keywords.forEach(kw => {
            if (offer.title.toLowerCase().includes(kw)) score += 10;
            if (offer.description.toLowerCase().includes(kw)) score += 5;
            
            const productKeywords = getKeywordsByProduct(offer.id);
            if (productKeywords.some(pkw => 
              pkw.text.toLowerCase().includes(kw) || 
              kw.includes(pkw.text.toLowerCase())
            )) {
              score += 15;
            }
          });
          
          // Bonus pour correspondre à tous les mots-clés
          score *= keywords.length;
          
          // Récupérer le résumé personnalisé si un persona est sélectionné
          let personaSummary = undefined;
          if (selectedPersona) {
            try {
              personaSummary = await personaOfferService.getOfferSummary(
                offer.id, 
                selectedPersona.personaType,
                i18n.language
              );
            } catch (error) {
              console.error(`Error getting persona summary for ${offer.id}:`, error);
            }
          }
          
          return { ...offer, relevanceScore: score, personaSummary };
        });
        
        // Résoudre toutes les promesses
        const offersWithRelevance = await Promise.all(offersWithRelevancePromises);
        
        // Trier par score de pertinence
        const sorted = offersWithRelevance
          .sort((a, b) => b.relevanceScore - a.relevanceScore);
        
        setRelevantOffers(sorted);
        if (onOffersUpdate) {
          onOffersUpdate(sorted.map(offer => offer.id));
        }
      }
    };

    calculateRelevance();
  }, [keyword, onOffersUpdate, selectedPersona]);

  // Animation d'apparition progressive des offres
  useEffect(() => {
    setVisibleOffers([]);
    const timer = setTimeout(() => {
      relevantOffers.forEach((_, index) => {
        setTimeout(() => {
          setVisibleOffers(prev => [...prev, index]);
        }, index * 100); // Animation rapide
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [relevantOffers]);

  const handleOfferClick = (offer: Offer) => {
    const message = `Je souhaite en savoir plus sur ${offer.title}. Pouvez-vous me présenter cette solution en détail ?`;
    onOfferSelect(message, offer.path);
  };

  const handleDiscussOffer = (offer: Offer) => {
    if (onDiscussOffer) {
      onDiscussOffer(t(offer.title), t(offer.description), offer.path);
    } else {
      // Fallback: utiliser onOfferSelect
      const message = t('offersList.discussOfferPrompt', `J'aimerais discuter de {{productTitle}}. Pouvez-vous me donner plus d'informations sur cette solution et comment elle pourrait répondre à mes besoins ?`, { productTitle: t(offer.title) });
      onOfferSelect(message, offer.path);
    }
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header avec bouton retour (optionnel) */}
      {!hideHeader && (
        <div className="p-4 border-b border-grey-200 dark:border-grey-700 bg-grey-50 dark:bg-grey-800 transition-colors duration-300">
          <div className="flex items-center space-x-3">
            <button
              onClick={onBack}
              className="p-1 hover:bg-grey-200 dark:hover:bg-grey-700 rounded-full transition-colors duration-300"
              aria-label="Retour aux mots-clés"
            >
              <ArrowLeft size={18} className="text-grey-600 dark:text-grey-400 transition-colors duration-300" />
            </button>
          </div>
        </div>
      )}

      {/* Liste des offres */}
      <div className="flex-1 p-4 overflow-y-auto min-h-0">
        <div className="space-y-3">
          {relevantOffers.map((offer, index) => {
            const product = getProductById(offer.id);
            
            return (
              <div
                key={offer.id}
                className={`
                  bg-white dark:bg-grey-900 border border-grey-300 dark:border-grey-700 rounded-lg p-4
                  hover:border-digital-orange-1 hover:shadow-md
                  transition-all duration-200 ease-out
                  ${visibleOffers.includes(index) 
                    ? 'opacity-100 translate-x-0' 
                    : 'opacity-0 translate-x-8'
                  }
                `}
                style={{
                  transform: visibleOffers.includes(index) 
                    ? 'translateX(0px)' 
                    : 'translateX(32px)',
                  transitionDelay: `${index * 50}ms`
                }}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors duration-300">
                    <Icon name={offer.icon as any} size={20} className="text-digital-orange-1" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-grey-900 dark:text-grey-100 mb-1 group-hover:text-digital-orange-1 transition-colors duration-300">
                      {t(offer.title)}
                    </h4>
                    
                    {/* Afficher le résumé personnalisé si disponible */}
                    {offer.personaSummary ? (
                      <p className="text-sm text-grey-700 dark:text-grey-300 line-clamp-2 mb-3 transition-colors duration-300 italic">
                        {offer.personaSummary.replace(/"""/g, '').replace(/```/g, '').trim()}
                      </p>
                    ) : (
                      <p className="text-sm text-grey-700 dark:text-grey-300 line-clamp-2 mb-3 transition-colors duration-300">
                        {t(offer.description).replace(/"""/g, '').replace(/```/g, '').trim()}
                      </p>
                    )}
                    
                    {offer.relevanceScore > 15 && (
                      <div className="mb-3 flex items-center space-x-1">
                        <div className="w-2 h-2 bg-digital-orange-1 rounded-full"></div>
                        <span className="text-xs text-digital-orange-1 font-medium">
                          {t('offersList.highMatch', { score: Math.round(offer.relevanceScore) })}
                        </span>
                      </div>
                    )}

                    {/* Boutons d'action - Réorganisés pour le responsive */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Bouton En savoir Plus - Adaptatif pour le responsive */}
                      <button
                        onClick={() => handleDiscussOffer(offer)}
                        className="flex-grow md:flex-grow-0 flex items-center justify-center space-x-1 px-3 py-2 h-8 text-xs font-medium text-grey-700 dark:text-grey-300 border border-grey-300 dark:border-grey-600 rounded-lg hover:bg-grey-100 dark:hover:bg-grey-800 transition-colors duration-300"
                      >
                        <MessageCircle size={12} />
                        <span className="hidden md:inline">{t('offersList.learnMore')}</span>
                      </button>

                      {/* Conteneur pour les boutons d'icônes */}
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        {/* Bouton Contacter un expert - Icône seulement */}
                        {onContactExpert && (
                          <button
                            onClick={onContactExpert}
                            className="flex items-center justify-center w-8 h-8 text-digital-orange-1 border border-digital-orange-1 rounded-lg hover:bg-digital-orange-1/10 dark:hover:bg-digital-orange-1/20 transition-colors duration-300 flex-shrink-0"
                            title={t('offersList.contactExpert')}
                            aria-label={t('offersList.contactExpert')}
                          >
                            <Headset size={12} />
                          </button>
                        )}

                        {/* Bouton Ajouter au panier - Version icône uniquement */}
                        {product && (
                          <AddToCartButton 
                            product={{
                              ...product,
                              title: t(product.title),
                              description: t(product.description)
                            }}
                            variant="secondary"
                            size="sm"
                            className="h-8 flex-shrink-0"
                            iconOnly={true}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Message si aucune offre trouvée */}
        {relevantOffers.length === 0 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-grey-200 dark:bg-grey-700 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300">
              <Icon name="lightbulb" size={24} className="text-grey-500 dark:text-grey-400 transition-colors duration-300" />
            </div>
            <p className="text-grey-600 dark:text-grey-400 mb-2 transition-colors duration-300">{t('offersList.noMatches')}</p>
            <p className="text-sm text-grey-500 dark:text-grey-500 transition-colors duration-300">
              {t('offersList.tryRemovingKeywords')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}