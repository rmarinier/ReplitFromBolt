import React, { useEffect, useRef } from 'react';
import { X, Sparkles, RefreshCw, TrendingUp, Brain, Target } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import UserInsightsDisplay from './UserInsightsDisplay';
import RecommendationExplanationModal from './RecommendationExplanationModal';
import { userInsightsService } from '../services/userInsightsService';

interface SuggestedProduct {
  id: string;
  title: string;
  reason: string;
  confidence: number;
}

interface UserInsight {
  summary: string;
  interests: string[];
  needs: string[];
  technicalLevel: 'beginner' | 'intermediate' | 'advanced';
  suggestedProducts: SuggestedProduct[];
}

interface RecommendationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  insights: UserInsight | null;
  isLoading: boolean;
  insightsError: string | null;
  onProductClick: (productId: string, productTitle: string) => void;
  currentUserId: string;
  onUserIdChange: (newUserId: string) => void;
  onRefreshInsights?: () => void;
  lastUpdated?: string;
}

export default function RecommendationsModal({
  isOpen,
  onClose,
  insights,
  isLoading,
  insightsError,
  onProductClick,
  currentUserId,
  onUserIdChange,
  onRefreshInsights,
  lastUpdated
}: RecommendationsModalProps) {
  const { t, i18n } = useTranslation();
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const [showExplanationModal, setShowExplanationModal] = React.useState(false);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY;
      
      // Disable body scroll
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Restore scroll position
      const scrollY = document.body.style.top;
      
      // Re-enable body scroll
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      
      // Restore scroll position
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
    
    // Cleanup effect
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  // Function to refresh insights
  const handleRefreshInsights = async () => {
    if (!currentUserId || isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      await userInsightsService.refreshUserInsights(currentUserId, i18n.language);
      if (onRefreshInsights) {
        onRefreshInsights();
      }
    } catch (error) {
      console.error('Error refreshing insights:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Calculate insights quality score
  const getInsightsQualityScore = () => {
    if (!insights) return 0;
    
    let score = 0;
    if (insights.summary && insights.summary.length > 50) score += 25;
    if (insights.interests && insights.interests.length > 0) score += 25;
    if (insights.needs && insights.needs.length > 0) score += 25;
    if (insights.suggestedProducts && insights.suggestedProducts.length > 0) score += 25;
    
    return score;
  };

  const qualityScore = getInsightsQualityScore();
  const relevantProducts = insights?.suggestedProducts?.filter(p => p.confidence > 50) || [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4">
      <div 
        ref={modalRef} 
        className="bg-white dark:bg-grey-900 rounded-lg max-w-md w-full max-h-[90vh] overflow-hidden flex flex-col shadow-xl transition-colors duration-300"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-digital-orange-1 to-purple-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center">
            <Sparkles size={18} className="mr-2" />
            <div>
              <h2 className="font-medium">
                {t('liveIntelligenceSuggestions.personalizedRecommendations.title')}
              </h2>
              {insights && (
                <div className="flex items-center space-x-3 text-xs opacity-90 mt-1">
                  <div className="flex items-center space-x-1">
                    <Brain size={12} />
                    <span>Qualité: {qualityScore}%</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Target size={12} />
                    <span>{relevantProducts.length} produits pertinents</span>
                  </div>
                  {lastUpdated && (
                    <span className="opacity-75">Mis à jour: {new Date(lastUpdated).toLocaleTimeString()}</span>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {insights && (
              <button
                onClick={handleRefreshInsights}
                disabled={isRefreshing}
                className="hover:bg-white/20 p-1 rounded-full transition-colors flex items-center space-x-1"
                title="Actualiser les recommandations"
              >
                <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                <span className="text-xs hidden sm:inline">Actualiser</span>
              </button>
            )}
            <button
            onClick={onClose}
            className="hover:bg-white/20 p-1 rounded-full transition-colors"
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-digital-orange-1"></div>
                <Brain size={24} className="absolute inset-0 m-auto text-digital-orange-1 animate-pulse" />
              </div>
              <p className="mt-4 text-sm text-grey-600 dark:text-grey-400 text-center">
                Analyse de votre profil en cours...<br />
                <span className="text-xs opacity-75">Génération des recommandations personnalisées</span>
              </p>
            </div>
          ) : insightsError ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <X size={24} className="text-red-500" />
              </div>
              <h3 className="text-lg font-medium text-grey-900 dark:text-grey-100 mb-2">
                Erreur lors du chargement
              </h3>
              <p className="text-grey-600 dark:text-grey-400 text-sm mb-4">
                {insightsError}
              </p>
              <div className="flex flex-col space-y-2">
                <button
                  onClick={handleRefreshInsights}
                  disabled={isRefreshing}
                  className="bg-digital-orange-1 text-white px-4 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
                  <span>Réessayer</span>
                </button>
                <button
                  onClick={onClose}
                  className="bg-grey-200 dark:bg-grey-700 text-grey-800 dark:text-grey-200 px-4 py-2 rounded-lg hover:bg-grey-300 dark:hover:bg-grey-600 transition-colors text-sm"
                >
                  Fermer
                </button>
              </div>
            </div>
          ) : insights ? (
            <div className="space-y-4">
              {/* Quality indicator */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                    Profil utilisateur
                  </span>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 h-2 bg-grey-200 dark:bg-grey-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                        style={{ width: `${qualityScore}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                      {qualityScore}%
                    </span>
                  </div>
                </div>
                <p className="text-xs text-blue-800 dark:text-blue-200">
                  {qualityScore >= 75 ? 'Profil très détaillé - Recommandations précises' :
                   qualityScore >= 50 ? 'Profil modéré - Recommandations fiables' :
                   'Profil en construction - Continuez à interagir pour de meilleures recommandations'}
                </p>
              </div>

              <UserInsightsDisplay 
                insights={insights} 
                onProductClick={onProductClick} 
                onShowExplanation={() => setShowExplanationModal(true)}
              />
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-grey-200 dark:bg-grey-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain size={24} className="text-grey-500 dark:text-grey-400" />
              </div>
              <h3 className="text-lg font-medium text-grey-900 dark:text-grey-100 mb-2">
                Aucune recommandation disponible
              </h3>
              <p className="text-grey-600 dark:text-grey-400 text-sm mb-4">
                Interagissez avec notre assistant IA pour générer des recommandations personnalisées.
              </p>
              <button
                onClick={() => {
                  onClose();
                  // This could trigger opening the AI agent
                }}
                className="bg-digital-orange-1 text-white px-4 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors text-sm"
              >
                Commencer une conversation
              </button>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="border-t border-grey-200 dark:border-grey-700 p-4 flex justify-between items-center">
          <div className="flex items-center space-x-2 text-xs text-grey-500 dark:text-grey-400">
            <TrendingUp size={12} />
            <span>ID: {currentUserId}</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowExplanationModal(true)}
              className="text-grey-600 dark:text-grey-400 hover:text-digital-orange-1 px-3 py-1 rounded text-sm transition-colors"
            >
              Comment ça marche ?
            </button>
            <button
            onClick={onClose}
            className="bg-grey-200 dark:bg-grey-700 text-grey-800 dark:text-grey-200 px-4 py-2 rounded-lg hover:bg-grey-300 dark:hover:bg-grey-600 transition-colors"
          >
            {t('common.close')}
          </button>
          </div>
        </div>
      </div>
      
      {/* Explanation Modal */}
      <RecommendationExplanationModal
        isOpen={showExplanationModal}
        onClose={() => setShowExplanationModal(false)}
        currentUserId={currentUserId}
        onUserIdChange={onUserIdChange}
      />
    </div>
  );
}