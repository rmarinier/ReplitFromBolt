import React, { useState, useEffect, useRef } from 'react';
import { Settings, Globe, Trash2, BarChart3, Database, RefreshCw, Bell, AlertTriangle, History, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAutoTranslationContext } from './AutoTranslationProvider';
import { usePromotionSettingsContext } from '../contexts/PromotionSettingsContext';
import { persistentTranslationService } from '../services/persistentTranslationService';
import { personaOfferService } from '../services/personaOfferService';
import ChatHistoryViewerModal from './ChatHistoryViewerModal';
import SalesCustomerServiceConsoleModal from './SalesCustomerServiceConsoleModal';
import UserStoriesModal from './UserStoriesModal';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

interface TranslationSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TranslationSettings({ isOpen, onClose }: TranslationSettingsProps) {
  const {
    isAutoTranslationEnabled,
    setAutoTranslationEnabled
  } = useAutoTranslationContext();
  const { 
    rememberPromotionPreference, 
    setRememberPromotionPreference 
  } = usePromotionSettingsContext();
  const { t } = useTranslation();
  const { actualTheme } = useTheme();

  const [translationStats, setTranslationStats] = useState<any>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [showClearConfirmation, setShowClearConfirmation] = useState(false);
  const [isClearingTranslations, setIsClearingTranslations] = useState(false);
  const [clearSuccess, setClearSuccess] = useState(false);
  const [showChatHistoryModal, setShowChatHistoryModal] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isClearingOfferSummaries, setIsClearingOfferSummaries] = useState(false);
  const [clearOfferSummariesSuccess, setClearOfferSummariesSuccess] = useState(false);
  const [clearOfferSummariesError, setClearOfferSummariesError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [showSalesConsoleModal, setShowSalesConsoleModal] = useState(false);
  const [showUserStoriesModal, setShowUserStoriesModal] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // Empêcher le défilement du corps de la page lorsque le modal est ouvert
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
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      
      // Restaurer la position de défilement
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
    
    // Nettoyer l'effet lors du démontage du composant
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '1234') {
      setIsAuthenticated(true);
      setPasswordError(false);
      // Sauvegarder l'authentification dans la session
      sessionStorage.setItem('settings_authenticated', 'true');
    } else {
      setPasswordError(true);
    }
  };

  // Vérifier si l'utilisateur est déjà authentifié dans cette session
  useEffect(() => {
    if (isOpen) {
      const isSessionAuthenticated = sessionStorage.getItem('settings_authenticated') === 'true';
      setIsAuthenticated(isSessionAuthenticated);
    }
  }, [isOpen]);

  const handleGetStats = async () => {
    setIsLoadingStats(true);
    try {
      const stats = await persistentTranslationService.getTranslationStats();
      setTranslationStats(stats);
    } catch (error) {
      console.error('Error loading translation stats:', error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleCleanup = async () => {
    try {
      await persistentTranslationService.cleanupTranslations();
      
      // Afficher une notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-20 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm';
      notification.textContent = 'Nettoyage des traductions terminé';
      document.body.appendChild(notification);
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 3000);

      // Recharger les stats
      handleGetStats();
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  };

  const handleClearAllTranslations = async () => {
    setIsClearingTranslations(true);
    setClearSuccess(false);
    setClearError(null);
    
    try {
      await persistentTranslationService.clearAllTranslations();
      setClearSuccess(true);
      setShowClearConfirmation(false);
      
      // Recharger les stats
      handleGetStats();
    } catch (error) {
      console.error('Error during translation database clear:', error);
      setClearError(error instanceof Error ? error.message : 'Une erreur est survenue');
    } finally {
      setIsClearingTranslations(false);
    }
  };

  const handleClearAllOfferSummaries = async () => {
    setIsClearingOfferSummaries(true);
    setClearOfferSummariesSuccess(false);
    setClearOfferSummariesError(null);
    
    try {
      await personaOfferService.clearAllOfferSummaries();
      setClearOfferSummariesSuccess(true);
      
      // Afficher une notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-20 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm';
      notification.textContent = 'Tous les résumés de persona ont été supprimés avec succès';
      document.body.appendChild(notification);
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 3000);
      
    } catch (error) {
      console.error('Error during offer summaries clear:', error);
      setClearOfferSummariesError(error instanceof Error ? error.message : 'Une erreur est survenue');
    } finally {
      setIsClearingOfferSummaries(false);
    }
  };

  // Charger les stats à l'ouverture
  useEffect(() => {
    if (isOpen && !translationStats) {
      handleGetStats();
    }
  }, [isOpen]);

  // Réinitialiser les états de confirmation lors de la fermeture
  useEffect(() => {
    if (!isOpen) {
      setShowClearConfirmation(false);
      setClearSuccess(false);
      setClearError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4">
        <div ref={modalRef} className="bg-white dark:bg-grey-900 rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto transition-colors duration-300">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-grey-900 dark:text-grey-100 flex items-center transition-colors duration-300">
              <Settings className="mr-2" size={24} />
              {t('translationSettings.title')}
            </h2>
            <button
              onClick={onClose}
              className="text-grey-500 dark:text-grey-400 hover:text-grey-700 dark:hover:text-grey-300 transition-colors duration-300"
            >
              ✕
            </button>
          </div>

          {!isAuthenticated ? (
            <div className="space-y-6">
              {/* Section Historique des conversations */}
              <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 transition-colors duration-300">
                <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-4 flex items-center transition-colors duration-300">
                  <Settings size={18} className="mr-2" />
                  {t('translationSettings.secureAccess.title')}
                </h3>
                <p className="text-grey-600 dark:text-grey-400 mb-4 transition-colors duration-300">
                  {t('translationSettings.secureAccess.description')}
                </p>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('translationSettings.secureAccess.placeholder')}
                      className={`w-full px-4 py-2 border ${passwordError ? 'border-red-500' : 'border-grey-300 dark:border-grey-600'} rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-white dark:bg-grey-800 text-grey-900 dark:text-grey-100 transition-colors duration-300`}
                    />
                    {passwordError && (
                      <p className="text-red-500 text-sm mt-1">{t('translationSettings.secureAccess.incorrectPassword')}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-digital-orange-1 text-white px-4 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors"
                  >
                    {t('translationSettings.secureAccess.access')}
                  </button>
                </form>
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={onClose}
                  className="bg-digital-orange-1 text-white px-6 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-6">
                {/* Section Console Agents & Conseillers - Déplacée dans l'accès sécurisé */}
                <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 transition-colors duration-300">
                  <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-4 flex items-center transition-colors duration-300">
                    <Users size={18} className="mr-2" />
                    {t('translationSettings.salesConsole.title', 'Console Agents & Conseillers')}
                  </h3>
                  
                  <p className="text-grey-600 dark:text-grey-400 mb-4 transition-colors duration-300">
                    {t('translationSettings.salesConsole.description', 'Accédez aux tableaux de bord pour les agents commerciaux et les conseillers de clientèle.')}
                  </p>
                  
                  <button
                    onClick={() => setShowSalesConsoleModal(true)}
                    className="w-full bg-digital-orange-1 text-white px-4 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors flex items-center justify-center"
                  >
                    <BarChart3 size={16} className="mr-2" />
                    {t('translationSettings.salesConsole.openButton', 'Ouvrir la Console')}
                  </button>
                </div>

                {/* Section Historique des conversations */}
                <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 transition-colors duration-300">
                  <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-4 flex items-center transition-colors duration-300">
                    <History size={18} className="mr-2" />
                    {t('translationSettings.chatHistory.title')}
                  </h3>
                  
                  <p className="text-grey-600 dark:text-grey-400 mb-4 transition-colors duration-300">
                    {t('translationSettings.chatHistory.description')}
                  </p>
                  
                  <button
                    onClick={() => setShowChatHistoryModal(true)}
                    className="w-full bg-digital-orange-1 text-white px-4 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors flex items-center justify-center"
                  >
                    <Users size={16} className="mr-2" />
                    {t('translationSettings.chatHistory.viewButton')}
                  </button>
                </div>

                {/* Section User Stories Management */}
                <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 transition-colors duration-300 mb-6">
                  <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-4 flex items-center transition-colors duration-300">
                    <Users size={18} className="mr-2" />
                    Gestion des User Stories
                  </h3>
                  
                  <p className="text-grey-600 dark:text-grey-400 mb-4 transition-colors duration-300">
                    Accédez à l'interface de gestion des user stories pour suivre l'avancement du projet.
                  </p>
                  
                  <button
                    onClick={() => setShowUserStoriesModal(true)} 
                    className="w-full bg-purple text-white px-4 py-2 rounded-lg hover:bg-purple-hover transition-colors flex items-center justify-center"
                  >
                    <Users size={16} className="mr-2" />
                    Ouvrir User Stories
                  </button>
                </div>

                {/* Section Notifications */}
                <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 transition-colors duration-300">
                  <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-4 flex items-center transition-colors duration-300">
                    <Bell size={18} className="mr-2" />
                    {t('translationSettings.notifications.title')}
                  </h3>
                  
                  {/* Toggle mémorisation des promotions */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium text-grey-900 dark:text-grey-100 transition-colors duration-300">{t('translationSettings.notifications.rememberPromotions')}</h4>
                      <p className="text-sm text-grey-600 dark:text-grey-400 transition-colors duration-300">
                        {t('translationSettings.notifications.rememberPromotionsDescription')}
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberPromotionPreference}
                        onChange={(e) => setRememberPromotionPreference(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-grey-200 dark:bg-grey-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-digital-orange-1/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-grey-300 dark:after:border-grey-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-digital-orange-1 transition-colors duration-300"></div>
                    </label>
                  </div>
                  
                  <div className="text-sm text-grey-600 dark:text-grey-400 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg transition-colors duration-300">
                    <p className="flex items-center">
                      <span className="mr-2">ℹ️</span>
                      {rememberPromotionPreference 
                        ? t('translationSettings.notifications.promotionsWontShow')
                        : t('translationSettings.notifications.promotionsWillShow')}
                    </p>
                  </div>
                </div>

                {/* Toggle traduction automatique */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-grey-900 dark:text-grey-100 transition-colors duration-300">{t('translationSettings.autoTranslation.title')}</h3>
                    <p className="text-sm text-grey-600 dark:text-grey-400 transition-colors duration-300">
                      {t('translationSettings.autoTranslation.description')}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAutoTranslationEnabled}
                      onChange={(e) => setAutoTranslationEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-grey-200 dark:bg-grey-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-digital-orange-1/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-grey-300 dark:after:border-grey-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-digital-orange-1 transition-colors duration-300"></div>
                  </label>
                </div>

                {/* Statistiques des traductions */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-grey-900 dark:text-grey-100 flex items-center transition-colors duration-300">
                      <Database size={18} className="mr-2" />
                      {t('translationSettings.translationDatabase.title')}
                    </h3>
                    <button
                      onClick={handleGetStats}
                      disabled={isLoadingStats}
                      className="text-digital-orange-1 hover:text-digital-orange-2 flex items-center text-sm disabled:opacity-50"
                    >
                      <RefreshCw size={16} className={`mr-1 ${isLoadingStats ? 'animate-spin' : ''}`} />
                      {isLoadingStats ? t('translationSettings.translationDatabase.loading') : t('translationSettings.translationDatabase.refresh')}
                    </button>
                  </div>
                  
                  {translationStats && (
                    <div className="bg-grey-100 dark:bg-grey-800 rounded-lg p-4 text-sm transition-colors duration-300">
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-digital-orange-1">{translationStats.totalTranslations}</div>
                          <div className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{t('translationSettings.translationDatabase.totalTranslations')}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600 dark:text-green-500 transition-colors duration-300">
                            {translationStats.byStatus?.completed || 0}
                          </div>
                          <div className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{t('translationSettings.translationDatabase.completed')}</div>
                        </div>
                      </div>

                      {/* Statut des traductions */}
                      {translationStats.byStatus && Object.keys(translationStats.byStatus).length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-semibold text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">{t('translationSettings.translationDatabase.byStatus')}</h4>
                          <div className="space-y-1">
                            {Object.entries(translationStats.byStatus).map(([status, count]) => (
                              <div key={status} className="flex justify-between">
                                <span className="capitalize text-grey-700 dark:text-grey-300 transition-colors duration-300">{status}:</span>
                                <span className="font-semibold text-grey-900 dark:text-grey-100 transition-colors duration-300">{count as number}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Par langue */}
                      {translationStats.byLanguage && Object.keys(translationStats.byLanguage).length > 0 && (
                        <div>
                          <h4 className="font-semibold text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">{t('translationSettings.translationDatabase.byLanguage')}</h4>
                          <div className="space-y-1">
                            {Object.entries(translationStats.byLanguage).map(([lang, count]) => (
                              <div key={lang} className="flex justify-between">
                                <span className="text-grey-700 dark:text-grey-300 transition-colors duration-300">{lang}:</span>
                                <span className="font-semibold text-grey-900 dark:text-grey-100 transition-colors duration-300">{count as number}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col space-y-3 mt-3">
                    <button
                      onClick={handleCleanup}
                      className="w-full bg-red-500 dark:bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-600 dark:hover:bg-red-700 transition-colors flex items-center justify-center"
                    >
                      <Trash2 size={16} className="mr-2" />
                      {t('translationSettings.translationDatabase.cleanupButton')}
                    </button>
                    
                    <button
                      onClick={() => setShowClearConfirmation(true)}
                      className="w-full bg-red-700 dark:bg-red-800 text-white px-4 py-2 rounded-lg hover:bg-red-800 dark:hover:bg-red-900 transition-colors flex items-center justify-center"
                    >
                      <AlertTriangle size={16} className="mr-2" />
                      {t('translationSettings.translationDatabase.clearAllButton')}
                    </button>
                  </div>

                  {/* Bouton pour effacer les résumés de persona */}
                  <div className="mt-3">
                    <button
                      onClick={handleClearAllOfferSummaries}
                      disabled={isClearingOfferSummaries}
                      className="w-full bg-orange-600 dark:bg-orange-700 text-white px-4 py-2 rounded-lg hover:bg-orange-700 dark:hover:bg-orange-800 transition-colors flex items-center justify-center disabled:opacity-50"
                    >
                      <AlertTriangle size={16} className="mr-2" />
                      {isClearingOfferSummaries ? (
                        <>
                          <RefreshCw size={16} className="animate-spin mr-2" />
                          Suppression des résumés de persona...
                        </>
                      ) : (
                        "Effacer tous les résumés de persona"
                      )}
                    </button>
                  </div>

                  {clearSuccess && (
                    <div className="mt-3 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 p-3 rounded-lg text-sm">
                      {t('translationSettings.translationDatabase.clearSuccess')}
                    </div>
                  )}

                  {clearError && (
                    <div className="mt-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 p-3 rounded-lg text-sm">
                      {t('translationSettings.translationDatabase.error')} {clearError}
                    </div>
                  )}
                  
                  {clearOfferSummariesSuccess && (
                    <div className="mt-3 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 p-3 rounded-lg text-sm">
                      Tous les résumés de persona ont été supprimés avec succès.
                    </div>
                  )}

                  {clearOfferSummariesError && (
                    <div className="mt-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 p-3 rounded-lg text-sm">
                      Erreur: {clearOfferSummariesError}
                    </div>
                  )}
                </div>

                {/* Informations */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 transition-colors duration-300">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2 transition-colors duration-300">🚀 {t('translationSettings.newSystem.title')}</h4>
                  <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1 transition-colors duration-300">
                    {t('translationSettings.newSystem.features', { returnObjects: true }).map((feature: string, index: number) => (
                      <li key={index}>• {feature}</li>
                    ))}
                  </ul>
                </div>

                {/* Informations techniques */}
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 transition-colors duration-300">
                  <h4 className="font-semibold text-green-900 dark:text-green-300 mb-2 transition-colors duration-300">✨ {t('translationSettings.advancedFeatures.title')}</h4>
                  <ul className="text-sm text-green-800 dark:text-green-400 space-y-1 transition-colors duration-300">
                    {t('translationSettings.advancedFeatures.features', { returnObjects: true }).map((feature: string, index: number) => (
                      <li key={index}>• {feature}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={onClose}
                  className="bg-digital-orange-1 text-white px-6 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors"
                >
                  {t('translationSettings.close')}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Modal de confirmation pour effacer toutes les traductions */}
        {showClearConfirmation && (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-60 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-grey-900 rounded-lg max-w-md w-full p-6 transition-colors duration-300">
              <div className="flex items-center mb-4">
                <AlertTriangle className="text-red-500 mr-3" size={24} />
                <h3 className="text-lg font-bold text-grey-900 dark:text-grey-100 transition-colors duration-300">
                  {t('translationSettings.clearConfirmation.title')}
                </h3>
              </div>
              
              <p className="text-grey-600 dark:text-grey-400 mb-6 transition-colors duration-300">
                {t('translationSettings.clearConfirmation.message')}
              </p>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowClearConfirmation(false)}
                  className="flex-1 px-4 py-2 bg-grey-200 dark:bg-grey-700 text-grey-800 dark:text-grey-200 rounded-lg hover:bg-grey-300 dark:hover:bg-grey-600 transition-colors duration-300"
                >
                  {t('translationSettings.clearConfirmation.cancel')}
                </button>
                
                <button
                  onClick={handleClearAllTranslations}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-300 flex items-center"
                  disabled={isClearingTranslations}
                >
                  {isClearingTranslations ? (
                    <>
                      <RefreshCw size={16} className="animate-spin mr-2" />
                      {t('translationSettings.clearConfirmation.deleting')}
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} className="mr-2" />
                      {t('translationSettings.clearConfirmation.confirm')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showChatHistoryModal && (
        <ChatHistoryViewerModal
          isOpen={showChatHistoryModal}
          onClose={() => setShowChatHistoryModal(false)}
        />
      )}

      {showSalesConsoleModal && (
        <SalesCustomerServiceConsoleModal
          isOpen={showSalesConsoleModal}
          onClose={() => setShowSalesConsoleModal(false)}
        />
      )}

      {showUserStoriesModal && (
        <UserStoriesModal
          isOpen={showUserStoriesModal}
          onClose={() => setShowUserStoriesModal(false)}
        />
      )}
    </>
  );
}