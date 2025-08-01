import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icon } from './IconLibrary';
import Logo from './Logo';
import TranslationSettings from './TranslationSettings';

interface BurgerMenuProps {
  userId: string;
}

export default function BurgerMenu({ userId }: BurgerMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showTranslationSettingsModal, setShowTranslationSettingsModal] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      // Sauvegarder la position de défilement actuelle
      const scrollY = window.scrollY;
      
      // Désactiver le défilement du corps
      document.body.style.overflow = 'hidden';
      // Fixer la position pour éviter le saut de page
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Récupérer la position de défilement
      const scrollY = document.body.style.top;
      
      // Réactiver le défilement du corps
      document.body.style.overflow = 'unset';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      
      // Restaurer la position de défilement
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }

    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const menuItems = [
    {
      title: t('navigation.helpFAQ'),
      path: '/help-faq',
      icon: 'lightbulb' as const,
      category: 'Support',
      featured: true
    },
    {
      title: t('navigation.home'),
      path: '/',
      icon: 'building' as const,
      category: 'Navigation'
    },
    {
      title: t('navigation.liveIntelligence'),
      path: '/live-intelligence',
      icon: 'ai' as const,
      category: 'IA',
      featured: true
    },
    {
      title: t('navigation.evolutionPlatform'),
      path: '/evolution-platform',
      icon: 'network' as const,
      category: 'Infrastructure'
    },
    {
      title: t('product.flexibleSDBranch.title'),
      path: '/flexible-sd-branch',
      icon: 'router' as const,
      category: 'Réseau'
    },
    {
      title: t('product.workplaceTogetherWebex.title'),
      path: '/workplace-together-webex',
      icon: 'users' as const,
      category: 'Collaboration'
    },
    {
      title: t('product.internetPlatinum.title'),
      path: '/internet-platinum',
      icon: 'globe' as const,
      category: 'Connectivité'
    },
    {
      title: t('product.cloudInfrastructures.title'),
      path: '/cloud-infrastructures',
      icon: 'cloud' as const,
      category: 'Cloud'
    },
    {
      title: t('product.securityAnticipate.title'),
      path: '/security-anticipate',
      icon: 'security' as const,
      category: 'Sécurité'
    },
    {
      title: t('product.securityDetectRespond.title'),
      path: '/security-detect-respond',
      icon: 'shield' as const,
      category: 'Sécurité'
    },
    {
      title: t('product.professionalServices.title'),
      path: '/professional-services',
      icon: 'settings' as const,
      category: 'Services'
    }
  ];

  // Group items by category
  const groupedItems = menuItems.reduce((acc, item) => {
    if (item.category === 'Navigation' || item.category === 'Support') return acc;
    
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof menuItems>);

  const navigationItems = menuItems.filter(item => item.category === 'Navigation' || item.category === 'Support');

  return (
    <>
      {/* Compact Burger Button */}
      <button
        onClick={toggleMenu}
        className={`fixed top-4 right-4 z-50 w-10 h-10 rounded-xl backdrop-blur-xl transition-all duration-300 ease-out flex items-center justify-center ${
          isOpen 
            ? 'bg-white/95 dark:bg-grey-800/95 shadow-xl border border-grey-200/50 dark:border-grey-700/50' 
            : 'bg-white/80 dark:bg-grey-800/80 hover:bg-white/95 dark:hover:bg-grey-800/95 shadow-lg hover:shadow-xl border border-grey-200/30 dark:border-grey-700/30'
        }`}
        aria-label={isOpen ? t('navigation.closeMenu') : t('navigation.openMenu')}
        aria-expanded={isOpen}
      >
        <div className="relative w-5 h-5">
          <div className={`absolute inset-0 transition-all duration-200 ${isOpen ? 'rotate-180 opacity-0' : 'rotate-0 opacity-100'}`}>
            <Menu size={18} className="text-grey-700 dark:text-grey-300" />
          </div>
          <div className={`absolute inset-0 transition-all duration-200 ${isOpen ? 'rotate-0 opacity-100' : 'rotate-180 opacity-0'}`}>
            <X size={18} className="text-grey-700 dark:text-grey-300" />
          </div>
        </div>
      </button>

      {/* Compact Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 dark:bg-black/50 backdrop-blur-sm z-40 transition-all duration-300"
          onClick={toggleMenu}
          aria-hidden="true"
        />
      )}

      {/* Ultra-Compact Menu Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-80 max-w-[85vw] z-40 transform transition-all duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="navigation"
        aria-label={t('navigation.menu')}
      >
        <div className="h-full bg-white/95 dark:bg-grey-900/95 backdrop-blur-xl border-l border-grey-200/50 dark:border-grey-700/50 shadow-2xl flex flex-col transition-colors duration-300">
          
          {/* Compact Header */}
          <div className="p-4 pt-16 border-b border-grey-100/80 dark:border-grey-800/80">
            <div className="flex items-center space-x-2 mb-1">
              <div className="flex-1 flex items-center space-x-2">
                <Logo size="sm" />
                <h2 className="text-lg font-bold text-grey-900 dark:text-grey-100">{t('navigation.menu')}</h2>
              </div>
              <div className="text-xxs text-grey-500 dark:text-grey-500 bg-grey-100 dark:bg-grey-800 px-2 py-0.5 rounded-full" title="Identifiant utilisateur">
                ID: {userId}
              </div>
            </div>
            <p className="text-xs text-grey-600 dark:text-grey-400">{t('navigation.explore')}</p>
          </div>

          {/* Compact Content */}
          <div className="flex-1 overflow-y-auto">
            
            {/* Navigation Items (Home + Help/FAQ) */}
            <div className="p-4 border-b border-grey-100/50 dark:border-grey-800/50">
              {navigationItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="group flex items-center p-3 rounded-xl hover:bg-grey-50 dark:hover:bg-grey-800 transition-all duration-200 border border-transparent hover:border-grey-200/50 dark:hover:border-grey-700/50 mb-2"
                >
                  {item.featured && (
                    <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-digital-orange-1 rounded-full">
                      <div className="absolute inset-0 bg-digital-orange-1 rounded-full animate-ping opacity-75"></div>
                    </div>
                  )}
                  <div className="w-8 h-8 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-lg flex items-center justify-center mr-3 group-hover:scale-105 transition-transform duration-200">
                    <Icon name={item.icon} size={16} className="text-digital-orange-1" />
                  </div>
                  <span className="font-medium text-grey-900 dark:text-grey-100 group-hover:text-digital-orange-1 transition-colors duration-200">
                    {item.title}
                  </span>
                  <ArrowRight size={14} className="text-grey-400 group-hover:text-digital-orange-1 group-hover:translate-x-0.5 transition-all duration-200 ml-auto" />
                </Link>
              ))}

              {/* Settings Button */}
              <button
                onClick={() => setShowTranslationSettingsModal(true)}
                className="w-full group flex items-center p-3 rounded-xl hover:bg-grey-50 dark:hover:bg-grey-800 transition-all duration-200 border border-transparent hover:border-grey-200/50 dark:hover:border-grey-700/50 mb-2"
              >
                <div className="w-8 h-8 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-lg flex items-center justify-center mr-3 group-hover:scale-105 transition-transform duration-200">
                  <Settings size={16} className="text-digital-orange-1" />
                </div>
                <span className="font-medium text-grey-900 dark:text-grey-100 group-hover:text-digital-orange-1 transition-colors duration-200">
                  {t('navigation.settings')}
                </span>
                <ArrowRight size={14} className="text-grey-400 group-hover:text-digital-orange-1 group-hover:translate-x-0.5 transition-all duration-200 ml-auto" />
              </button>
            </div>

            {/* Compact Product Categories */}
            <div className="p-4 space-y-4">
              {Object.entries(groupedItems).map(([category, items]) => (
                <div key={category}>
                  <div className="flex items-center mb-2">
                    <span className="text-xs font-bold text-grey-500 dark:text-grey-400 uppercase tracking-wide">
                      {category}
                    </span>
                    <div className="h-px bg-grey-200 dark:bg-grey-700 flex-1 ml-2"></div>
                  </div>
                  
                  <div className="space-y-1">
                    {items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className="group relative flex items-center p-2.5 rounded-lg hover:bg-grey-50 dark:hover:bg-grey-800 transition-all duration-200 border border-transparent hover:border-grey-200/50 dark:hover:border-grey-700/50"
                      >
                        {item.featured && (
                          <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-digital-orange-1 rounded-full">
                            <div className="absolute inset-0 bg-digital-orange-1 rounded-full animate-ping opacity-75"></div>
                          </div>
                        )}
                        
                        <div className="w-7 h-7 bg-grey-100 dark:bg-grey-800 rounded-lg flex items-center justify-center mr-3 group-hover:bg-grey-200 dark:group-hover:bg-grey-700 transition-colors duration-200">
                          <Icon name={item.icon} size={14} className="text-grey-600 dark:text-grey-400 group-hover:text-digital-orange-1 transition-colors duration-200" />
                        </div>
                        
                        <span className="text-sm font-medium text-grey-900 dark:text-grey-100 group-hover:text-digital-orange-1 transition-colors duration-200 flex-1">
                          {item.title}
                        </span>
                        
                        <ArrowRight size={12} className="text-grey-400 group-hover:text-digital-orange-1 group-hover:translate-x-0.5 transition-all duration-200" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Compact Footer */}
          <div className="border-t border-grey-100/80 dark:border-grey-800/80 p-4 bg-grey-50/50 dark:bg-grey-800/50">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1.5 mb-1">
                <Logo size="sm" />
                <span className="text-sm font-bold text-grey-900 dark:text-grey-100">{t('homepage.orbisBusiness')}</span>
              </div>
              <p className="text-xs text-grey-500 dark:text-grey-500">© 2025 • {t('homepage.subtitle')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Translation Settings Modal */}
      <TranslationSettings 
        isOpen={showTranslationSettingsModal} 
        onClose={() => setShowTranslationSettingsModal(false)} 
      />
    </>
  );
}