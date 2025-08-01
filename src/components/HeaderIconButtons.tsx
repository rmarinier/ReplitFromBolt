import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingCart, LifeBuoy, X, Plus, Minus, Trash2, CheckCircle, Sparkles, Loader2, ChevronUp, ChevronDown } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { Icon } from './IconLibrary';
import { getProductById } from '../data/products';
import { useAIAgentContext } from '../contexts/AIAgentContext';
import { userInsightsService } from '../services/userInsightsService';

export default function HeaderIconButtons() {
  const { getTotalItems, suggestedProductId } = useCart();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [userId, setUserId] = useState(() => {
    return localStorage.getItem('orbis_user_id') || '';
  });
  const { 
    userInsights, 
    isLoadingInsights,
    insightsError,
    setUserInsights,
    setIsLoadingInsights,
    setInsightsError,
    setAIAgentOpen,
    setShowRecommendationsModal
  } = useAIAgentContext();

  // Enhanced logic for showing recommendations button
  const hasDisplayableRecommendations = userInsights && 
    userInsights.suggestedProducts && 
    userInsights.suggestedProducts.some(p => p.confidence > 50);

  // Function to refresh user insights
  const refreshUserInsights = async () => {
    if (!userId) return;
    
    setIsLoadingInsights(true);
    setInsightsError(null);
    try {
      const insights = await userInsightsService.generateUserInsights(userId, i18n.language);
      setUserInsights(insights);
    } catch (error) {
      console.error('Error refreshing user insights:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      // Check if it's a model overload error (503 or overloaded message)
      if (errorMessage.includes('503') || errorMessage.includes('overloaded') || errorMessage.includes('overload')) {
        setInsightsError(t('aiAgent.errors.modelOverloaded'));
      } else {
        setInsightsError(t('aiAgent.errors.general'));
      }
    } finally {
      setIsLoadingInsights(false);
    }
  };

  // Auto-load insights if we have a userId but no insights
  React.useEffect(() => {
    if (userId && !userInsights && !isLoadingInsights) {
      refreshUserInsights();
    }
  }, [userId, userInsights, isLoadingInsights, i18n.language]);

  return (
    <>
      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Recommendations Button - Show if loading or has recommendations */}
        {(hasDisplayableRecommendations || isLoadingInsights) && userId && (
          <button
            onClick={() => {
              // Refresh insights before showing modal if they're stale
              if (!isLoadingInsights && userInsights) {
                refreshUserInsights();
              }
              setShowRecommendationsModal(true);
            }}
            className={`relative p-1.5 sm:p-2 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-digital-orange-1/50 ${
              hasDisplayableRecommendations 
                ? 'text-digital-orange-1 hover:text-digital-orange-2' 
                : 'text-grey-600 dark:text-grey-400 hover:text-digital-orange-1'
            }`}
            aria-label={t('liveIntelligenceSuggestions.personalizedRecommendations.title')}
            title={t('liveIntelligenceSuggestions.personalizedRecommendations.title')}
          >
            {isLoadingInsights ? (
              <Loader2 size={20} className="sm:w-6 sm:h-6 animate-spin" />
            ) : (
              <>
                <Sparkles size={20} className="sm:w-6 sm:h-6" />
                {hasDisplayableRecommendations && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-digital-orange-1 rounded-full animate-pulse">
                    <span className="absolute inset-0 bg-digital-orange-1 rounded-full animate-ping opacity-75"></span>
                  </span>
                )}
              </>
            )}
          </button>
        )}
        
        {/* Bouton Home avec icône sans fond */}
        <Link
          to="/"
          className={`p-1.5 sm:p-2 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-digital-orange-1/50 ${
            location.pathname === '/' 
              ? 'text-digital-orange-1' 
              : 'text-grey-600 dark:text-grey-400 hover:text-digital-orange-1'
          }`}
          aria-label={t('navigation.home')}
          title={t('navigation.home')}
        >
          <Home size={20} className="sm:w-6 sm:h-6" />
        </Link>

        {/* Bouton Aide/FAQ avec icône sans fond */}
        <Link
          to="/help-faq"
          className={`p-1.5 sm:p-2 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-digital-orange-1/50 ${
            location.pathname === '/help-faq' 
              ? 'text-digital-orange-1' 
              : 'text-grey-600 dark:text-grey-400 hover:text-digital-orange-1'
          }`}
          aria-label={t('navigation.helpFAQ')}
          title={t('navigation.helpFAQ')}
        >
          <LifeBuoy size={20} className="sm:w-6 sm:h-6" />
        </Link>

        {/* Bouton Panier avec icône sans fond */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative p-1.5 sm:p-2 text-grey-600 dark:text-grey-400 hover:text-digital-orange-1 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-digital-orange-1/50"
          aria-label={`${t('cart.openCart')} (${getTotalItems()} ${t('cart.items')})`}
          title={`${t('cart.openCart')} (${getTotalItems()} ${t('cart.items')})`}
        >
          <ShoppingCart size={20} className="sm:w-6 sm:h-6" />
          {getTotalItems() > 0 && (
            <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 bg-brand-red text-white text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center font-bold text-[10px] sm:text-xs">
              {getTotalItems()}
            </span>
          )}
          {/* Notification pour suggestion */}
          {suggestedProductId && (
            <span className="absolute -top-1 -left-1 w-3 h-3 bg-digital-orange-1 rounded-full animate-pulse">
              <span className="absolute inset-0 bg-digital-orange-1 rounded-full animate-ping opacity-75"></span>
            </span>
          )}
        </button>
      </div>

      {/* Modal du panier */}
      {isCartOpen && <CartModal onClose={() => setIsCartOpen(false)} />}
    </>
  );
}

// Composant Modal du panier
function CartModal({ onClose }: { onClose: () => void }) {
  const { items, getTotalItems, getTotalPrice, updateQuantity, removeFromCart, clearCart, addToCart, suggestedProductId, setSuggestedProduct, isInCart } = useCart();
  const { t } = useTranslation();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  const handleAddProfessionalServices = () => {
    const professionalServicesProduct = getProductById('professional-services');
    if (professionalServicesProduct) {
      addToCart(professionalServicesProduct);
      setSuggestedProduct(null);
    }
  };

  const handleDismissSuggestion = () => {
    setSuggestedProduct(null);
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-grey-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col transition-colors duration-300">
        {/* Header */}
        <div className="bg-white dark:bg-grey-900 text-grey-900 dark:text-grey-100 p-6 flex items-center justify-between border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
          <div>
            <h2 className="text-xl font-bold">{t('cart.title')}</h2>
            <p className="text-grey-600 dark:text-grey-400 text-sm transition-colors duration-300">
              {getTotalItems()} {t('cart.items')} • {formatPrice(getTotalPrice())}
            </p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-grey-100 dark:hover:bg-grey-800 p-2 rounded-full transition-colors text-grey-600 dark:text-grey-400"
          >
            <X size={24} />
          </button>
        </div>

        {/* Suggestion pour Services Professionnels */}
        {suggestedProductId === 'professional-services' && !isInCart('professional-services') && (
          <div className="bg-gradient-to-r from-digital-orange-1/10 via-purple-500/10 to-pink-500/10 border-l-4 border-digital-orange-1 p-6 m-6 rounded-lg">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-digital-orange-1/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Sparkles size={24} className="text-digital-orange-1" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-2 flex items-center transition-colors duration-300">
                  <span className="mr-2">💡</span>
                  {t('cart.suggestionTitle')}
                </h3>
                <p className="text-grey-700 dark:text-grey-300 mb-4 leading-relaxed transition-colors duration-300">
                  {t('cart.suggestionMessage')}
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={handleAddProfessionalServices}
                    className="bg-digital-orange-1 text-white px-4 py-2 rounded-lg font-medium hover:bg-digital-orange-2 transition-colors flex items-center space-x-2"
                  >
                    <Plus size={16} />
                    <span>{t('cart.addProfessionalServices')}</span>
                  </button>
                  <button
                    onClick={handleDismissSuggestion}
                    className="bg-grey-200 dark:bg-grey-700 text-grey-700 dark:text-grey-300 px-4 py-2 rounded-lg font-medium hover:bg-grey-300 dark:hover:bg-grey-600 transition-colors duration-300"
                  >
                    {t('cart.noThanks')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart size={64} className="text-grey-400 dark:text-grey-600 mx-auto mb-4 transition-colors duration-300" />
              <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">{t('cart.empty')}</h3>
              <p className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{t('cart.emptyDescription')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="bg-grey-100 dark:bg-grey-800 rounded-lg p-4 flex items-center space-x-4 transition-colors duration-300">
                  <div className="w-12 h-12 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors duration-300">
                    <Icon name={item.icon as any} size={24} className="text-digital-orange-1" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-grey-900 dark:text-grey-100 truncate transition-colors duration-300">{t(item.title)}</h4>
                    <p className="text-sm text-grey-600 dark:text-grey-400 truncate transition-colors duration-300">{t(item.description)}</p>
                    <p className="text-sm font-semibold text-digital-orange-1">{formatPrice(item.price)}</p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 bg-grey-300 dark:bg-grey-700 hover:bg-grey-400 dark:hover:bg-grey-600 rounded-full flex items-center justify-center transition-colors duration-300"
                    >
                      <Minus size={16} className="text-grey-700 dark:text-grey-300" />
                    </button>
                    
                    <span className="w-8 text-center font-semibold text-grey-900 dark:text-grey-100 transition-colors duration-300">{item.quantity}</span>
                    
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 bg-digital-orange-1 hover:bg-digital-orange-2 text-white rounded-full flex items-center justify-center transition-colors"
                    >
                      <Plus size={16} />
                    </button>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 bg-brand-red hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors ml-2"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-grey-300 dark:border-grey-700 p-6 transition-colors duration-300">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold text-grey-900 dark:text-grey-100 transition-colors duration-300">{t('cart.total')}:</span>
              <span className="text-2xl font-bold text-digital-orange-1">{formatPrice(getTotalPrice())}</span>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={clearCart}
                className="flex-1 bg-grey-300 dark:bg-grey-700 text-grey-700 dark:text-grey-300 px-6 py-3 rounded-lg font-semibold hover:bg-grey-400 dark:hover:bg-grey-600 transition-colors duration-300"
              >
                {t('cart.clear')}
              </button>
              
              <button
                onClick={() => {
                  alert(t('cart.checkoutSoon'));
                }}
                className="flex-2 bg-digital-orange-1 text-white px-8 py-3 rounded-lg font-semibold hover:bg-digital-orange-2 transition-colors"
              >
                {t('cart.checkout')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}