import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePersonaContext } from './contexts/PersonaContext';
import { Icon } from './components/IconLibrary';
import AIAgent from './components/AIAgent'; 
import BurgerMenu from './components/BurgerMenu'; 
import { getKeywordsByPersona } from './data/keywords';
import { AutoTranslationProvider } from './components/AutoTranslationProvider';
import { ThemeProvider } from './contexts/ThemeContext';
import { CartProvider } from './contexts/CartContext';
import { PromotionSettingsProvider } from './contexts/PromotionSettingsContext';
import { PersonaProvider } from './contexts/PersonaContext';
import { AIAgentProvider, useAIAgentContext } from './contexts/AIAgentContext';
import { userPreferencesService, liveChatService, LiveChatSession, supabaseClient } from './services/supabaseClient';
import Header from './components/Header';
import Logo from './components/Logo';
import LiveIntelligenceProductPage from './pages/LiveIntelligenceProductPage';
import EvolutionPlatformProductPage from './pages/EvolutionPlatformProductPage';
import FlexibleSDBranchProductPage from './pages/FlexibleSDBranchProductPage';
import WorkplaceTogetherWebexProductPage from './pages/WorkplaceTogetherWebexProductPage';
import InternetPlatinumProductPage from './pages/InternetPlatinumProductPage';
import CloudInfrastructuresProductPage from './pages/CloudInfrastructuresProductPage';
import SecurityAnticipateProductPage from './pages/SecurityAnticipateProductPage';
import SecurityDetectRespondProductPage from './pages/SecurityDetectRespondProductPage';
import ProfessionalServicesProductPage from './pages/ProfessionalServicesProductPage';
import HelpFAQPage from './pages/HelpFAQPage';

function HomePage() {
  const { t } = useTranslation();
  const { selectedPersona } = usePersonaContext();

  // Product navigation data
  const baseProductNavigation = [
    {
      title: t('navigation.liveIntelligence'),
      path: '/live-intelligence',
      icon: 'ai' as const,
      category: 'IA',
      featured: true,
      description: t('product.liveIntelligence.description')
    },
    {
      title: t('navigation.evolutionPlatform'),
      path: '/evolution-platform',
      icon: 'network' as const,
      category: 'Infrastructure',
      description: t('product.evolutionPlatform.description')
    },
    {
      title: t('product.flexibleSDBranch.title'),
      path: '/flexible-sd-branch',
      icon: 'router' as const,
      category: 'Réseau',
      description: t('product.flexibleSDBranch.description')
    },
    {
      title: t('product.workplaceTogetherWebex.title'),
      path: '/workplace-together-webex',
      icon: 'users' as const,
      category: 'Collaboration',
      description: t('product.workplaceTogetherWebex.description')
    },
    {
      title: t('product.internetPlatinum.title'),
      path: '/internet-platinum',
      icon: 'globe' as const,
      category: 'Connectivité',
      description: t('product.internetPlatinum.description')
    },
    {
      title: t('product.cloudInfrastructures.title'),
      path: '/cloud-infrastructures',
      icon: 'cloud' as const,
      category: 'Cloud',
      description: t('product.cloudInfrastructures.description')
    },
    {
      title: t('product.securityAnticipate.title'),
      path: '/security-anticipate',
      icon: 'security' as const,
      category: 'Sécurité',
      description: t('product.securityAnticipate.description')
    },
    {
      title: t('product.securityDetectRespond.title'),
      path: '/security-detect-respond',
      icon: 'shield' as const,
      category: 'Sécurité',
      description: t('product.securityDetectRespond.description')
    },
    {
      title: t('product.professionalServices.title'),
      path: '/professional-services',
      icon: 'settings' as const,
      category: 'Services',
      description: t('product.professionalServices.description')
    }
  ];

  // Fonction pour trier les produits en fonction du persona sélectionné
  const getSortedProductNavigation = () => {
    if (!selectedPersona) return baseProductNavigation;
    
    // Récupérer les mots-clés associés au persona sélectionné
    const personaKeywords = getKeywordsByPersona(selectedPersona.personaType);
    
    // Extraire les IDs des produits liés à ces mots-clés
    const relatedProductIds = new Set<string>();
    personaKeywords.forEach(keyword => {
      keyword.relatedProducts.forEach(productId => {
        relatedProductIds.add(productId);
      });
    });
    
    // Créer une copie du tableau de navigation et le trier
    return [...baseProductNavigation].sort((a, b) => {
      // Extraire l'ID du produit à partir du chemin
      const aId = a.path.substring(1); // Enlever le '/' initial
      const bId = b.path.substring(1); // Enlever le '/' initial
      
      // Vérifier si les produits sont liés au persona
      const aIsRelated = relatedProductIds.has(aId);
      const bIsRelated = relatedProductIds.has(bId);
      
      // Si a est lié au persona mais pas b, a vient en premier
      if (aIsRelated && !bIsRelated) return -1;
      // Si b est lié au persona mais pas a, b vient en premier
      if (!aIsRelated && bIsRelated) return 1;
      
      // Si les deux sont liés ou aucun n'est lié, conserver l'ordre original
      // Mais mettre en avant les produits "featured"
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      
      return 0;
    });
  };

  // Obtenir la liste triée des produits
  const productNavigation = getSortedProductNavigation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-grey-100 to-white dark:from-grey-900 dark:to-grey-800 flex flex-col transition-colors duration-300">
      {/* Skip to main content link for accessibility */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-digital-orange-1 text-white px-4 py-2 rounded-lg z-50"
      >
        {t('homepage.skipToContent')}
      </a>

      {/* Main Content - avec padding-top pour compenser le header fixe */}
      <main 
        id="main-content"
        className="container mx-auto px-4 sm:px-6 pt-32 pb-16 sm:pb-32 flex-grow flex flex-col items-center justify-center"
        role="main"
      >
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-grey-900 dark:text-grey-100 mb-6 leading-tight transition-colors duration-300">
            {t('homepage.heroTitle')}
            <span className="bg-gradient-to-r from-blue-500 via-purple-500 via-pink-500 to-orange-500 bg-clip-text text-transparent"> {t('homepage.heroTitleHighlight')}</span>
          </h1>
          <p className="text-lg sm:text-xl text-grey-700 dark:text-grey-300 mt-8 max-w-2xl mx-auto leading-relaxed transition-colors duration-300">
            {t('homepage.heroDescription')} <strong>Live Intelligence</strong>.
          </p>
          
          {/* Indicateur de scroll - repositionné plus haut */}
          <div className="animate-bounce mt-8">
            <div className="w-6 h-10 border-2 border-grey-300 dark:border-grey-700 rounded-full flex justify-center transition-colors duration-300">
              <div className="w-1 h-3 bg-grey-400 dark:bg-grey-600 rounded-full mt-2 animate-pulse transition-colors duration-300"></div>
            </div>
          </div>
        </div>

        {/* Product Navigation Section */}
        <div className="w-full max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">
              {t('homepage.exploreSolutionsTitle')}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-3xl mx-auto transition-colors duration-300">
              {t('homepage.exploreSolutionsDescription')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {productNavigation.map((product, index) => (
              <Link
                key={product.path}
                to={product.path}
                className={`group bg-white dark:bg-grey-800 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-grey-200/50 dark:border-grey-700/50 hover:border-digital-orange-1/30 transform hover:-translate-y-1 animate-product-card-entry ${
                  selectedPersona && product.path.substring(1) && getKeywordsByPersona(selectedPersona.personaType).some(k => k.relatedProducts.includes(product.path.substring(1))) 
                  ? 'ring-2 ring-digital-orange-1/30' 
                  : ''
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Featured badge */}
                {product.featured && (
                  <div className="absolute -top-2 -right-2 w-4 h-4 bg-digital-orange-1 rounded-full">
                    <div className="absolute inset-0 bg-digital-orange-1 rounded-full animate-ping opacity-75"></div>
                  </div>
                )}

                {/* Icon */}
                <div className="w-12 h-12 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-digital-orange-1/20 dark:group-hover:bg-digital-orange-1/30 transition-colors duration-300">
                  <Icon name={product.icon} size={24} className="text-digital-orange-1" />
                </div>

                {/* Category badge */}
                <div className="inline-block bg-grey-100 dark:bg-grey-700 text-grey-600 dark:text-grey-300 px-3 py-1 rounded-full text-xs font-medium mb-3 transition-colors duration-300">
                  {product.category}
                </div>

                {/* Title */}
                <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-2 group-hover:text-digital-orange-1 transition-colors duration-300">
                  {product.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-grey-600 dark:text-grey-400 leading-relaxed mb-4 transition-colors duration-300">
                  {product.description}
                </p>

                {/* CTA */}
                <div className="flex items-center text-digital-orange-1 font-medium text-sm group-hover:text-digital-orange-2 transition-colors duration-300">
                  <span>{t('homepage.learnMore')}</span>
                  <Icon name="arrowUp" size={16} className="ml-2 transform group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-grey-900 dark:bg-grey-950 text-white py-8 transition-colors duration-300" role="contentinfo">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <Logo size="sm" className="text-white" />
              <span className="text-lg font-semibold">{t('homepage.orbisBusiness')}</span>
            </div>
            
            {/* Footer Links */}
            <div className="flex items-center space-x-6 mb-4 md:mb-0">
              <Link 
                to="/help-faq" 
                className="text-grey-400 hover:text-white transition-colors duration-300 text-sm"
              >
                {t('navigation.helpFAQ')}
              </Link>
              <span className="text-grey-400">•</span>
              <span className="text-grey-400 text-sm">
                {t('homepage.footerCopyright')}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUserInsights } = useAIAgentContext();
  const { i18n } = useTranslation();
  
  // User ID state management
  const [userId, setUserId] = useState(() => {
    // Try to load from localStorage first
    const savedUserId = localStorage.getItem('orbis_user_id');
    if (savedUserId) {
      return savedUserId;
    }
    // Generate a new one if none exists
    const newUserId = Math.random().toString(36).substr(2, 9);
    localStorage.setItem('orbis_user_id', newUserId);
    return newUserId;
  });

  // Live chat state management
  const [incomingChatRequest, setIncomingChatRequest] = useState<LiveChatSession | null>(null);
  const [liveChatChannel, setLiveChatChannel] = useState<any>(null);

  // Handle ending live chat session
  const handleEndLiveChat = async (sessionId: string) => {
    console.log('🔚 Ending live chat session:', sessionId);
    
    // Close the incoming chat request modal
    setIncomingChatRequest(null);
    
    // Force a re-render to ensure all chat windows are closed
    // This will trigger the AIAgent component to close any active chat windows
    setTimeout(() => {
      // Additional cleanup if needed
      console.log('🔚 Live chat session cleanup completed');
    }, 100);
  };

  // Track user in Supabase when userId or language changes
  useEffect(() => {
    const trackUser = async () => {
      if (userId) {
        try {
          await userPreferencesService.updateUserPreferences(userId, {
            language: i18n.language
          });
          console.log(`User ${userId} tracked in Supabase with language ${i18n.language}`);
        } catch (error) {
          console.warn('Failed to track user in Supabase:', error);
        }
      }
    };

    trackUser();
  }, [userId, i18n.language]);

  // Heartbeat to track user activity
  useEffect(() => {
    const updateLastActive = async () => {
      if (userId) {
        try {
          await userPreferencesService.updateLastActive(userId);
        } catch (error) {
          console.warn('Failed to update last active time:', error);
        }
      }
    };

    // Update immediately
    updateLastActive();

    // Set up interval to update every 30 seconds
    const interval = setInterval(updateLastActive, 30000);

    // Cleanup interval on unmount
    return () => clearInterval(interval);
  }, [userId]);

  // Set up live chat subscription for incoming requests
  useEffect(() => {
    if (userId && liveChatService) {
      console.log(`Setting up live chat subscription for user: ${userId}`);
      
      const channel = liveChatService.subscribeToIncomingChatRequests(userId, (payload) => {
        console.log('🔔 Incoming chat request received:', payload);
        
        if (payload.eventType === 'INSERT' && payload.new) {
          const newSession = payload.new as LiveChatSession;
          if (newSession.status === 'pending' && newSession.user_id.trim().toLowerCase() === userId.trim().toLowerCase()) {
            console.log('✅ New chat request for current user - setting incomingChatRequest:', newSession);
            setIncomingChatRequest(newSession);
          }
        }
        
        if (payload.eventType === 'UPDATE' && payload.new) {
          const updatedSession = payload.new as LiveChatSession;
          if (updatedSession.user_id.trim().toLowerCase() === userId.trim().toLowerCase()) {
            // If session becomes pending, show the notification
            if (updatedSession.status === 'pending') {
              console.log('✅ Chat session updated to pending - setting incomingChatRequest:', updatedSession);
              setIncomingChatRequest(updatedSession);
            }
            // If session was ended or refused, clear the incoming request
            else if (updatedSession.status === 'ended' || updatedSession.status === 'refused') {
              console.log('🔄 Chat session ended/refused - clearing incomingChatRequest');
              setIncomingChatRequest(null);
            }
          }
        }
      });
      
      setLiveChatChannel(channel);
      
      // Also check for existing pending sessions on mount
      const checkExistingPendingSessions = async () => {
        try {
          if (!supabaseClient) {
            console.log('⚠️ Supabase client not available, skipping pending sessions check');
            return;
          }

          const { data: pendingSessions, error } = await supabaseClient
            .from('live_chat_sessions')
            .select('*')
            .eq('user_id', userId)
            .eq('status', 'pending')
            .order('created_at', { ascending: false })
            .limit(1);

          if (error) {
            console.error('Error checking existing pending sessions:', error);
            return;
          }

          if (pendingSessions && pendingSessions.length > 0) {
            // Verify the session is actually for this user (with robust comparison)
            const session = pendingSessions[0];
            if (session.user_id.trim().toLowerCase() === userId.trim().toLowerCase()) {
              console.log('🔍 Found existing pending chat session - setting incomingChatRequest:', session);
              setIncomingChatRequest(session);
            }
          } else {
            console.log('🔍 No existing pending chat sessions found');
          }
        } catch (error) {
          console.error('Error in checkExistingPendingSessions:', error);
        }
      };

      checkExistingPendingSessions();
      
      // Cleanup subscription on unmount or user change
      return () => {
        if (channel) {
          console.log('🧹 Cleaning up live chat subscription');
          channel.unsubscribe();
        }
      };
    }
  }, [userId]);

  // Force re-subscription when component mounts or userId changes
  useEffect(() => {
    if (userId && liveChatService && supabaseClient) {
      console.log(`🔄 Force checking for pending chat sessions for user: ${userId}`);
      
      const forceCheckPendingSessions = async () => {
        try {
          const { data: pendingSessions, error } = await supabaseClient
            .from('live_chat_sessions')
            .select('*')
            .eq('user_id', userId)
            .eq('status', 'pending')
            .order('created_at', { ascending: false })
            .limit(1);

          if (error) {
            console.error('Error in force check for pending sessions:', error);
            return;
          }

          if (pendingSessions && pendingSessions.length > 0) {
            const session = pendingSessions[0];
            console.log('🔍 Force check found pending session:', session);
            setIncomingChatRequest(session);
          }
        } catch (error) {
          console.error('Error in forceCheckPendingSessions:', error);
        }
      };

      // Check immediately and then every 5 seconds
      forceCheckPendingSessions();
      const interval = setInterval(forceCheckPendingSessions, 5000);

      return () => {
        clearInterval(interval);
      };
    }
  }, [userId]);

  // Debug effect to log incomingChatRequest changes
  useEffect(() => {
    console.log('🔔 incomingChatRequest state changed:', incomingChatRequest);
  }, [incomingChatRequest]);

  // Cleanup live chat subscription when component unmounts
  useEffect(() => {
    return () => {
      if (liveChatChannel) {
        liveChatChannel.unsubscribe();
      }
    };
  }, []);

  // Function to update user ID
  const handleUserIdChange = (newUserId: string) => {
    setUserId(newUserId);
    localStorage.setItem('orbis_user_id', newUserId);
    
    // Clear any cached insights or recommendations immediately
    if (setUserInsights) {
      setUserInsights(null);
    }
    localStorage.removeItem(`user_insights_${userId}`);
    
    // Clear any incoming chat requests for the old user
    setIncomingChatRequest(null);
    
    // Show a notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-20 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm';
    notification.textContent = 'Identifiant utilisateur mis à jour. Les recommandations vont se régénérer.';
    document.body.appendChild(notification);
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 3000);
  };

  // Scroll to top when route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleNavigateToProduct = (path: string) => {
    navigate(path);
  };

  return (
    <div className="relative">
      {/* Header global fixe */}
      <Header />
      
      {/* Burger Menu - Available on all pages - Pass userId */}
      <BurgerMenu userId={userId} />
      
      {/* Routes */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/help-faq" element={<HelpFAQPage />} />
        <Route path="/live-intelligence" element={<LiveIntelligenceProductPage />} />
        <Route path="/evolution-platform" element={<EvolutionPlatformProductPage />} />
        <Route path="/flexible-sd-branch" element={<FlexibleSDBranchProductPage />} />
        <Route path="/workplace-together-webex" element={<WorkplaceTogetherWebexProductPage />} />
        <Route path="/internet-platinum" element={<InternetPlatinumProductPage />} />
        <Route path="/cloud-infrastructures" element={<CloudInfrastructuresProductPage />} />
        <Route path="/security-anticipate" element={<SecurityAnticipateProductPage />} />
        <Route path="/security-detect-respond" element={<SecurityDetectRespondProductPage />} />
        <Route path="/professional-services" element={<ProfessionalServicesProductPage />} />
      </Routes>

      {/* AI Agent Component - Now globally available on all pages with current path */}
      <AIAgent
        userId={userId}
        onNavigateToProduct={handleNavigateToProduct} 
        currentPath={location.pathname}
        onUserIdChange={handleUserIdChange}
        incomingChatRequest={incomingChatRequest}
        onChatRequestHandled={() => setIncomingChatRequest(null)}
        onEndLiveChat={handleEndLiveChat}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <AutoTranslationProvider>
          <PromotionSettingsProvider>
            <PersonaProvider>
              <AIAgentProvider>
                <Router
                  future={{
                    v7_startTransition: true,
                    v7_relativeSplatPath: true
                  }}
                >
                  <AppContent />
                </Router>
              </AIAgentProvider>
            </PersonaProvider>
          </PromotionSettingsProvider>
        </AutoTranslationProvider>
      </CartProvider>
    </ThemeProvider>
  );
}

export default App;