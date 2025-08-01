import React from 'react';
import { useTranslation } from 'react-i18next';
import { HelpCircle, TrendingUp, Brain, Target, Award } from 'lucide-react';
import { Icon } from './IconLibrary';
import AddToCartButton from './AddToCartButton';
import { getProductById } from '../data/products';

interface SuggestedProduct {
  id: string;
  title: string;
  reason: string;
  confidence: number; // 0-100
}

interface UserInsight {
  summary: string;
  interests: string[];
  needs: string[];
  technicalLevel: 'beginner' | 'intermediate' | 'advanced';
  suggestedProducts: SuggestedProduct[];
  personaType?: string;
  personaConfidence?: number;
}

interface UserInsightsDisplayProps {
  insights: UserInsight;
  onProductClick: (productId: string, productTitle: string) => void;
  onShowExplanation?: () => void;
  className?: string;
}

const getPersonaDisplayName = (personaType?: string) => {
  const personaNames: Record<string, string> = {
    'ceo': 'CEO',
    'cto': 'CTO', 
    'coo': 'COO',
    'cfo': 'CFO',
    'ciso': 'CISO',
    'data-leader': 'Data Leader',
    'ai-manager': 'AI Manager',
    'telecom-manager': 'Telecom Manager'
  };
  return personaType ? personaNames[personaType] || personaType.toUpperCase() : null;
};

const getPersonaColor = (personaType?: string) => {
  const personaColors: Record<string, string> = {
    'ceo': 'from-purple-500 to-purple-600',
    'cto': 'from-blue-500 to-blue-600',
    'coo': 'from-green-500 to-green-600',
    'cfo': 'from-yellow-500 to-yellow-600',
    'ciso': 'from-red-500 to-red-600',
    'data-leader': 'from-cyan-500 to-cyan-600',
    'ai-manager': 'from-pink-500 to-pink-600',
    'telecom-manager': 'from-indigo-500 to-indigo-600'
  };
  return personaType ? personaColors[personaType] || 'from-grey-500 to-grey-600' : 'from-grey-500 to-grey-600';
};

const getTechnicalLevelInfo = (level: string) => {
  const levels = {
    'beginner': { label: 'Débutant', color: 'text-green-600', width: '33%' },
    'intermediate': { label: 'Intermédiaire', color: 'text-yellow-600', width: '66%' },
    'advanced': { label: 'Avancé', color: 'text-red-600', width: '100%' }
  };
  return levels[level as keyof typeof levels] || levels.intermediate;
};

export default function UserInsightsDisplay({ 
  insights, 
  onProductClick,
  onShowExplanation,
  className = '' 
}: UserInsightsDisplayProps) {
  const { t } = useTranslation();
  
  // Filter products with confidence > 50 to show only relevant recommendations
  const relevantProducts = insights.suggestedProducts.filter(p => p.confidence > 50);
  const technicalLevelInfo = getTechnicalLevelInfo(insights.technicalLevel);

  return (
    <div className={`bg-white dark:bg-grey-900 rounded-lg border border-grey-200 dark:border-grey-700 overflow-hidden transition-colors duration-300 ${className}`} style={{minHeight: '300px'}}>
      {/* Header */}
      <div className="bg-gradient-to-r from-grey-50 to-blue-50 dark:from-grey-800 dark:to-blue-900/20 px-4 py-3 border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-grey-900 dark:text-grey-100 transition-colors duration-300">
              {t('liveIntelligenceSuggestions.personalizedRecommendations.title')}
            </h3>
            {insights.personaType && (
              <div className="flex items-center space-x-2 mt-1">
                <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-white bg-gradient-to-r ${getPersonaColor(insights.personaType)}`}>
                  <Brain size={10} className="mr-1" />
                  {getPersonaDisplayName(insights.personaType)}
                </div>
                {insights.personaConfidence && (
                  <span className="text-xs text-grey-600 dark:text-grey-400">
                    {insights.personaConfidence}% confiance
                  </span>
                )}
              </div>
            )}
          </div>
          {onShowExplanation && (
            <button
              onClick={onShowExplanation}
              className="p-1 text-grey-500 dark:text-grey-400 hover:text-digital-orange-1 dark:hover:text-digital-orange-1 transition-colors rounded-full hover:bg-grey-100 dark:hover:bg-grey-700"
              title={t('recommendationExplanation.helpTooltip')}
              aria-label={t('recommendationExplanation.helpTooltip')}
            >
              <HelpCircle size={16} />
            </button>
          )}
        </div>
        <p className="text-xs text-grey-600 dark:text-grey-400 transition-colors duration-300 mt-1">
          {t('liveIntelligenceSuggestions.personalizedRecommendations.basedOn')}
        </p>
      </div>
      
      {/* Content */}
      <div className="p-4" style={{minHeight: '250px'}}>
        {/* Summary */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">
            <Target size={14} className="mr-1 text-digital-orange-1" />
            {t('liveIntelligenceSuggestions.personalizedRecommendations.needsSummary')}
          </h4>
          <p className="text-sm text-grey-700 dark:text-grey-300 bg-gradient-to-r from-grey-50 to-blue-50 dark:from-grey-800 dark:to-blue-900/20 p-3 rounded-lg transition-colors duration-300 border border-grey-200 dark:border-grey-700">
            {insights.summary}
          </p>
        </div>
        
        {/* Interests, Needs & Technical Level */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <h4 className="text-sm font-medium text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">
              {t('liveIntelligenceSuggestions.personalizedRecommendations.detectedInterests')}
            </h4>
            <div className="flex flex-wrap gap-1">
              {insights.interests.map((interest, index) => (
                <span 
                  key={index}
                  className="text-xs bg-gradient-to-r from-digital-orange-1/10 to-purple-500/10 text-digital-orange-1 px-2 py-1 rounded-full border border-digital-orange-1/20"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">
              {t('liveIntelligenceSuggestions.personalizedRecommendations.identifiedNeeds')}
            </h4>
            <div className="flex flex-wrap gap-1">
              {insights.needs.map((need, index) => (
                <span 
                  key={index}
                  className="text-xs bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full border border-blue-200 dark:border-blue-800 transition-colors duration-300"
                >
                  {need}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">
              {t('liveIntelligenceSuggestions.personalizedRecommendations.technicalLevel')}
            </h4>
            <div className="space-y-2">
              <div className="w-full bg-grey-200 dark:bg-grey-700 rounded-full h-2 transition-colors duration-300">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${technicalLevelInfo.color.replace('text-', 'bg-')}`}
                  style={{ width: technicalLevelInfo.width }}
                ></div>
              </div>
              <div className="flex justify-between text-xs">
                <span className={`font-medium ${technicalLevelInfo.color}`}>
                  {technicalLevelInfo.label}
                </span>
                <span className="text-grey-500 dark:text-grey-400">
                  {insights.technicalLevel}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Product Recommendations */}
        <div>
          <h4 className="text-sm font-medium text-grey-900 dark:text-grey-100 mb-3 transition-colors duration-300 flex items-center">
            <Award size={14} className="mr-1 text-digital-orange-1" />
            {t('liveIntelligenceSuggestions.personalizedRecommendations.recommendedSolutions')}
            <span className="ml-2 text-xs bg-digital-orange-1/10 text-digital-orange-1 px-2 py-0.5 rounded-full">
              {relevantProducts.length} produits
            </span>
          </h4>
          
          {relevantProducts.length > 0 ? (
            <div className="space-y-3">
              {relevantProducts.map((product) => {
                const fullProduct = getProductById(product.id);
                return fullProduct ? (
                  <div 
                    key={product.id}
                    className="bg-gradient-to-r from-white to-grey-50 dark:from-grey-800 dark:to-grey-700 rounded-lg p-3 border border-grey-200 dark:border-grey-600 hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-gradient-to-br from-digital-orange-1/10 to-purple-500/10 dark:from-digital-orange-1/20 dark:to-purple-500/20 rounded-lg flex items-center justify-center mr-3 flex-shrink-0 transition-colors duration-300 border border-digital-orange-1/20">
                        <Icon name={fullProduct.icon as any} size={20} className="text-digital-orange-1" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-grey-900 dark:text-grey-100 text-sm mb-1 transition-colors duration-300">
                          {t(product.title)}
                        </h5>
                        <p className="text-xs text-grey-600 dark:text-grey-400 mb-2 line-clamp-2 transition-colors duration-300">
                          {product.reason}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-16 h-1.5 bg-grey-200 dark:bg-grey-700 rounded-full mr-2 transition-colors duration-300">
                              <div 
                                className={`h-1.5 rounded-full transition-all duration-500 ${
                                  product.confidence >= 80 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                                  product.confidence >= 60 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                                  'bg-gradient-to-r from-digital-orange-1 to-purple-500'
                                }`}
                                style={{ width: `${product.confidence}%` }}
                              ></div>
                            </div>
                            <span className={`text-xs font-medium transition-colors duration-300 whitespace-nowrap ${
                              product.confidence >= 80 ? 'text-green-600 dark:text-green-400' :
                              product.confidence >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                              'text-digital-orange-1'
                            }`}>
                              {product.confidence}%
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => onProductClick(product.id, product.title)}
                              className="text-xs text-digital-orange-1 hover:text-digital-orange-2 transition-colors whitespace-nowrap font-medium"
                            >
                              {t('liveIntelligenceSuggestions.personalizedRecommendations.learnMore')}
                            </button>
                            <AddToCartButton 
                              product={fullProduct}
                              variant="primary"
                              size="sm"
                              iconOnly={true}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          ) : (
            <div className="text-center py-6 bg-grey-50 dark:bg-grey-800 rounded-lg border border-grey-200 dark:border-grey-700">
              <TrendingUp size={32} className="mx-auto mb-2 text-grey-400 dark:text-grey-600" />
              <p className="text-sm text-grey-600 dark:text-grey-400 transition-colors duration-300 mb-2">
                {t('liveIntelligenceSuggestions.personalizedRecommendations.noRecommendations')}
              </p>
              <p className="text-xs text-grey-500 dark:text-grey-500">
                Continuez à interagir avec notre assistant pour obtenir des recommandations plus précises.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}