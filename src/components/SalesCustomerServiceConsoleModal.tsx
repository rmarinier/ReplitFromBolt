/**
 * FUNCTION: SalesCustomerServiceConsoleModal
 * ROLE: Console principale pour les agents commerciaux et conseillers clientèle
 * USER VALUE: Interface centralisée pour le pilotage commercial et le support client
 * USER STORY: As a sales agent or customer advisor, I want to access a dedicated console so that I can efficiently manage my work
 */

import React, { useState, useEffect, useRef } from 'react';
import { X, BarChart3, Users, Phone, Mail, MessageSquare, Calendar, TrendingUp, AlertCircle, CheckCircle, Clock, Target, Zap, Globe, RefreshCw, Eye, User, Building, Star, Award, Brain, ChevronDown, ChevronUp, MessageCircle, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { dashboardService, ChatStats, LeadProfile, DashboardStats, ActiveUser } from '../services/dashboardService';
import { userInsightsService } from '../services/userInsightsService';
import { liveChatService, LiveChatSession } from '../services/supabaseClient';
import ChatHistoryViewerModal from './ChatHistoryViewerModal';
import UserInsightsDisplay from './UserInsightsDisplay';
import LiveChatComponent from './LiveChatComponent';

interface UserInsight {
  summary: string;
  interests: string[];
  needs: string[];
  technicalLevel: 'beginner' | 'intermediate' | 'advanced';
  suggestedProducts: {
    id: string;
    title: string;
    reason: string;
    confidence: number;
  }[];
  personaType?: string;
  personaConfidence?: number;
}

interface EnhancedActiveUser extends ActiveUser {
  insights?: UserInsight | null;
  interestLevel?: string;
  isLoadingInsights?: boolean;
}

interface SalesCustomerServiceConsoleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SalesCustomerServiceConsoleModal({ isOpen, onClose }: SalesCustomerServiceConsoleModalProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'customer-service' | 'sales'>('customer-service');
  const [chatStats, setChatStats] = useState<ChatStats | null>(null);
  const [leadProfiles, setLeadProfiles] = useState<LeadProfile[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [activeUsers, setActiveUsers] = useState<EnhancedActiveUser[]>([]);
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [isLoadingActiveUsers, setIsLoadingActiveUsers] = useState(false);
  const [userInsights, setUserInsights] = useState<Record<string, UserInsight>>({});
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [expandedInsights, setExpandedInsights] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [showChatHistoryModal, setShowChatHistoryModal] = useState(false);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const [currentAgentId] = useState(() => {
    // Generate or get agent ID - in a real app this would come from authentication
    const savedAgentId = localStorage.getItem('agent_id');
    if (savedAgentId) return savedAgentId;
    const newAgentId = `agent_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('agent_id', newAgentId);
    return newAgentId;
  });
  
  // Live chat states
  const [activeLiveChatSession, setActiveLiveChatSession] = useState<LiveChatSession | null>(null);
  const [isInLiveChat, setIsInLiveChat] = useState(false);

  // Empêcher le défilement du corps de la page lorsque le modal est ouvert
  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY;
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      const scrollY = document.body.style.top;
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  // Charger les données au montage
  useEffect(() => {
    if (isOpen) {
      loadAllData();
    }
  }, [isOpen]);

  /**
   * FUNCTION: loadAllData
   * ROLE: Charge toutes les données nécessaires aux dashboards
   * USER VALUE: Assure que les données sont à jour lors de l'ouverture de la console
   * USER STORY: As a user, I want to see current data when I open the console so that I can make informed decisions
   */
  const loadAllData = async () => {
    setError(null);
    await Promise.all([
      loadChatStats(),
      loadLeadProfiles(),
      loadDashboardStats(),
      loadActiveUsers(),
      loadUserInsights()
    ]);
  };

  const loadChatStats = async () => {
    setIsLoadingStats(true);
    try {
      const stats = await dashboardService.getChatStats();
      setChatStats(stats);
    } catch (error) {
      console.error('Error loading chat stats:', error);
      setError(t('console.errors.loadingChatStats', 'Erreur lors du chargement des statistiques de chat'));
    } finally {
      setIsLoadingStats(false);
    }
  };

  const loadLeadProfiles = async () => {
    setIsLoadingLeads(true);
    try {
      const leads = await dashboardService.getLeadProfiles();
      setLeadProfiles(leads);
    } catch (error) {
      console.error('Error loading lead profiles:', error);
      setError(t('console.errors.loadingLeads', 'Erreur lors du chargement des profils de leads'));
    } finally {
      setIsLoadingLeads(false);
    }
  };

  const loadDashboardStats = async () => {
    try {
      const stats = await dashboardService.getDashboardStats();
      setDashboardStats(stats);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      setError(t('console.errors.loadingStats', 'Erreur lors du chargement des statistiques'));
    }
  };

  const loadActiveUsers = async () => {
    setIsLoadingActiveUsers(true);
    try {
      const users = await dashboardService.getActiveUsers(5, currentAgentId) as EnhancedActiveUser[];
      
      // Set initial state with loading indicators
      const usersWithLoading = users.map(user => ({
        ...user,
        insights: null,
        interestLevel: 'Analyse en cours...',
        isLoadingInsights: true
      }));
      setActiveUsers(usersWithLoading);
      
      // Fetch insights for each user
      for (const user of users) {
        try {
          const insights = await userInsightsService.generateUserInsights(user.user_id, user.language);
          
          // Calculate interest level based on suggested products
          let interestLevel = 'Peu intéressé';
          if (insights.suggestedProducts && insights.suggestedProducts.length > 0) {
            const avgConfidence = insights.suggestedProducts.reduce((sum, product) => sum + product.confidence, 0) / insights.suggestedProducts.length;
            if (avgConfidence >= 80) interestLevel = 'Très intéressé';
            else if (avgConfidence >= 60) interestLevel = 'Intéressé';
            else if (avgConfidence >= 40) interestLevel = 'Modérément intéressé';
          }
          
          // Update the specific user
          setActiveUsers(prevUsers => 
            prevUsers.map(u => 
              u.user_id === user.user_id 
                ? { ...u, insights, interestLevel, isLoadingInsights: false }
                : u
            )
          );
        } catch (error) {
          console.error(`Error fetching insights for user ${user.user_id}:`, error);
          // Update user with error state
          setActiveUsers(prevUsers => 
            prevUsers.map(u => 
              u.user_id === user.user_id 
                ? { ...u, insights: null, interestLevel: 'Erreur d\'analyse', isLoadingInsights: false }
                : u
            )
          );
        }
      }
    } catch (error) {
      console.error('Error loading active users:', error);
      setError(t('console.errors.loadingActiveUsers', 'Erreur lors du chargement des utilisateurs actifs'));
    } finally {
      setIsLoadingActiveUsers(false);
    }
  };

  /**
   * FUNCTION: loadUserInsights
   * ROLE: Charge les insights pour tous les utilisateurs actifs et leads
   * USER VALUE: Enrichit les profils utilisateurs avec des données d'intelligence
   * USER STORY: As a sales agent, I want to see user insights so that I can understand their profile and needs
   */
  const loadUserInsights = async () => {
    setIsLoadingInsights(true);
    try {
      // Collecter tous les user_ids uniques des utilisateurs actifs et des leads
      const allUserIds = new Set<string>();
      
      activeUsers.forEach(user => allUserIds.add(user.user_id));
      leadProfiles.forEach(lead => allUserIds.add(lead.user_id));
      
      console.log(`Loading insights for ${allUserIds.size} users:`, Array.from(allUserIds));
      
      // Charger les insights pour chaque utilisateur
      const insightsPromises = Array.from(allUserIds).map(async (userId) => {
        try {
          // Try to get existing insights first
          let insights = await userInsightsService.getUserInsightsFromDatabase(userId, i18n.language);
          
          // If no insights exist, try to generate them
          if (!insights) {
            console.log(`No insights found for user ${userId}, generating new ones...`);
            try {
              insights = await userInsightsService.generateUserInsights(userId, i18n.language);
            } catch (generateError) {
              console.warn(`Failed to generate insights for user ${userId}:`, generateError);
              return { userId, insights: null };
            }
          }
          
          console.log(`Loaded insights for user ${userId}:`, insights);
          return { userId, insights };
        } catch (error) {
          console.warn(`Failed to load insights for user ${userId}:`, error);
          return { userId, insights: null };
        }
      });
      
      const results = await Promise.all(insightsPromises);
      
      // Construire l'objet d'insights
      const insightsMap: Record<string, UserInsight> = {};
      results.forEach(({ userId, insights }) => {
        if (insights) {
          insightsMap[userId] = insights;
        }
      });
      
      console.log(`Final insights map:`, insightsMap);
      setUserInsights(insightsMap);
    } catch (error) {
      console.error('Error loading user insights:', error);
    } finally {
      setIsLoadingInsights(false);
    }
  };

  // Charger les insights quand les utilisateurs actifs ou les leads changent
  useEffect(() => {
    if (isOpen && (activeUsers.length > 0 || leadProfiles.length > 0)) {
      loadUserInsights();
    }
  }, [activeUsers, leadProfiles, isOpen]);

  /**
   * FUNCTION: handleMarkAsContacted
   * ROLE: Marque un lead comme contacté
   * USER VALUE: Évite les doublons de contact et assure le suivi
   * USER STORY: As a sales agent, I want to mark leads as contacted so that I can track my outreach efforts
   */
  const handleMarkAsContacted = async (leadId: string) => {
    setUpdatingLeadId(leadId);
    try {
      const agentName = prompt(t('console.sales.enterAgentName', 'Entrez votre nom d\'agent:'));
      if (!agentName) return;

      await dashboardService.updateLeadContactStatus(leadId, 'contacted', agentName);
      
      // Recharger les leads
      await loadLeadProfiles();
      
      // Afficher une notification de succès
      const notification = document.createElement('div');
      notification.className = 'fixed top-20 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm';
      notification.textContent = t('console.sales.contactedSuccess', 'Lead marqué comme contacté avec succès');
      document.body.appendChild(notification);
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 3000);
    } catch (error) {
      console.error('Error marking lead as contacted:', error);
      setError(t('console.errors.markingContacted', 'Erreur lors de la mise à jour du statut de contact'));
    } finally {
      setUpdatingLeadId(null);
    }
  };

  /**
   * FUNCTION: handleInitiateChat
   * ROLE: Initiate a live chat session with a specific user
   * USER VALUE: Allows agents to proactively contact active users
   * USER STORY: As an agent, I want to start a conversation with an active user so that I can provide immediate assistance
   */
  const handleInitiateChat = async (targetUserId: string) => {
    try {
      const session = await liveChatService.initiateChatSession(currentAgentId, targetUserId);
      if (session) {
        setActiveLiveChatSession(session);
        setIsInLiveChat(true);
      } else {
        setError('Impossible d\'initier la session de chat');
      }
    } catch (error) {
      console.error('Error initiating chat:', error);
      setError('Erreur lors de l\'initiation du chat');
    }
  };

  /**
   * FUNCTION: handleEndLiveChat
   * ROLE: End the current live chat session and return to console view
   * USER VALUE: Allows agents to properly close chat sessions
   * USER STORY: As an agent, I want to end a chat session so that I can return to the console dashboard
   */
  const handleEndLiveChat = () => {
    setIsInLiveChat(false);
    setActiveLiveChatSession(null);
    // Refresh data when returning to console
    loadAllData();
  };

  const getContactStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'contacted': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400';
      case 'qualified': return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      case 'closed': return 'text-purple-600 bg-purple-100 dark:bg-purple-900/20 dark:text-purple-400';
      case 'not_interested': return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      default: return 'text-grey-600 bg-grey-100 dark:bg-grey-800 dark:text-grey-400';
    }
  };

  const getInterestLevelColor = (level: string) => {
    switch (level) {
      case 'Très intéressé': return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20';
      case 'Intéressé': return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/20';
      case 'Modérément intéressé': return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20';
      case 'Peu intéressé': return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20';
      case 'Analyse en cours...': return 'text-grey-600 bg-grey-100 dark:text-grey-400 dark:bg-grey-800';
      default: return 'text-grey-600 bg-grey-100 dark:text-grey-400 dark:bg-grey-800';
    }
  };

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
      'ceo': 'text-purple-600 bg-purple-100 dark:bg-purple-900/20 dark:text-purple-400',
      'cto': 'text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400',
      'coo': 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400',
      'cfo': 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400',
      'ciso': 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400',
      'data-leader': 'text-cyan-600 bg-cyan-100 dark:bg-cyan-900/20 dark:text-cyan-400',
      'ai-manager': 'text-pink-600 bg-pink-100 dark:bg-pink-900/20 dark:text-pink-400',
      'telecom-manager': 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400'
    };
    return personaType ? personaColors[personaType] || 'text-grey-600 bg-grey-100 dark:bg-grey-800 dark:text-grey-400' : 'text-grey-600 bg-grey-100 dark:bg-grey-800 dark:text-grey-400';
  };

  const toggleInsightsExpansion = (userId: string) => {
    setExpandedInsights(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const handleUserCardClick = (userId: string) => {
    setExpandedUserId(expandedUserId === userId ? null : userId);
  };

  const getLeadScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
    if (score >= 60) return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400';
    return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
  };

  if (!isOpen) return null;

  // If in live chat mode, show the chat interface
  if (isInLiveChat && activeLiveChatSession) {
    return (
      <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-grey-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col transition-colors duration-300">
          <LiveChatComponent
            session={activeLiveChatSession}
            currentUserId={currentAgentId}
            userRole="agent"
            onEndChat={handleEndLiveChat}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4">
        <div ref={modalRef} className="bg-white dark:bg-grey-900 rounded-lg max-w-7xl w-full max-h-[95vh] overflow-hidden flex flex-col transition-colors duration-300">
          {/* Header */}
          <div className="bg-white dark:bg-grey-900 text-grey-900 dark:text-grey-100 p-6 flex items-center justify-between border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
            <div>
              <h2 className="text-xl font-bold">{t('console.title', 'Console Agents & Conseillers')}</h2>
              <p className="text-grey-600 dark:text-grey-400 text-sm transition-colors duration-300">
                {t('console.subtitle', 'Tableau de bord pour le pilotage commercial et le support client')}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={loadAllData}
                className="flex items-center space-x-2 text-digital-orange-1 hover:text-digital-orange-2 transition-colors"
                title={t('console.refresh', 'Actualiser les données')}
              >
                <RefreshCw size={18} />
                <span className="text-sm">{t('console.refresh', 'Actualiser')}</span>
              </button>
              <button
                onClick={onClose}
                className="hover:bg-grey-100 dark:hover:bg-grey-800 p-2 rounded-full transition-colors text-grey-600 dark:text-grey-400"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-grey-50 dark:bg-grey-800 px-6 py-3 border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('customer-service')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'customer-service'
                    ? 'bg-digital-orange-1 text-white'
                    : 'text-grey-600 dark:text-grey-400 hover:text-grey-900 dark:hover:text-grey-100'
                }`}
              >
                <BarChart3 size={16} className="inline mr-2" />
                {t('console.tabs.customerService', 'Dashboard Conseiller Clientèle')}
              </button>
              <button
                onClick={() => setActiveTab('sales')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'sales'
                    ? 'bg-digital-orange-1 text-white'
                    : 'text-grey-600 dark:text-grey-400 hover:text-grey-900 dark:hover:text-grey-100'
                }`}
              >
                <Target size={16} className="inline mr-2" />
                {t('console.tabs.sales', 'Dashboard Agent Commercial')}
              </button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mx-6 mt-4 p-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded-lg text-sm flex items-center">
              <AlertCircle size={16} className="mr-2" />
              {error}
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'customer-service' && (
              <div className="space-y-6">
                {/* Stats Overview */}
                {dashboardStats && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">{t('console.customerService.totalUsers', 'Utilisateurs Total')}</p>
                          <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{dashboardStats.totalUsers}</p>
                        </div>
                        <Users className="text-blue-500" size={24} />
                      </div>
                    </div>
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-emerald-600 dark:text-emerald-400 text-sm font-medium">Utilisateurs Actifs</p>
                          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{dashboardStats.activeUsers}</p>
                        </div>
                        <div className="relative">
                          <Globe className="text-emerald-500" size={24} />
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-600 dark:text-green-400 text-sm font-medium">{t('console.customerService.totalLeads', 'Leads Total')}</p>
                          <p className="text-2xl font-bold text-green-700 dark:text-green-300">{dashboardStats.totalLeads}</p>
                        </div>
                        <Target className="text-green-500" size={24} />
                      </div>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-orange-600 dark:text-orange-400 text-sm font-medium">{t('console.customerService.hotLeads', 'Leads Chauds')}</p>
                          <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{dashboardStats.hotLeads}</p>
                        </div>
                        <Zap className="text-orange-500" size={24} />
                      </div>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">{t('console.customerService.conversionRate', 'Taux de Contact')}</p>
                          <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">{dashboardStats.conversionRate}%</p>
                        </div>
                        <TrendingUp className="text-purple-500" size={24} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Chat Statistics */}
                <div className="bg-white dark:bg-grey-800 rounded-lg p-6 shadow-sm border border-grey-200 dark:border-grey-700">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 flex items-center">
                      <MessageSquare size={20} className="mr-2" />
                      {t('console.customerService.chatStats', 'Statistiques des Conversations IA')}
                    </h3>
                    {isLoadingStats && <RefreshCw size={16} className="animate-spin text-grey-500" />}
                  </div>
                  
                  {chatStats ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <h4 className="font-medium text-grey-900 dark:text-grey-100 mb-3">{t('console.customerService.overview', 'Vue d\'ensemble')}</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-grey-600 dark:text-grey-400">{t('console.customerService.totalMessages', 'Messages total')}:</span>
                            <span className="font-semibold text-grey-900 dark:text-grey-100">{chatStats.totalMessages}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-grey-600 dark:text-grey-400">{t('console.customerService.uniqueUsers', 'Utilisateurs uniques')}:</span>
                            <span className="font-semibold text-grey-900 dark:text-grey-100">{chatStats.uniqueUsers}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-grey-600 dark:text-grey-400">{t('console.customerService.avgMessagesPerUser', 'Moy. messages/utilisateur')}:</span>
                            <span className="font-semibold text-grey-900 dark:text-grey-100">{chatStats.averageMessagesPerUser}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-grey-900 dark:text-grey-100 mb-3">{t('console.customerService.activity', 'Activité récente')}</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-grey-600 dark:text-grey-400">{t('console.customerService.last7Days', '7 derniers jours')}:</span>
                            <span className="font-semibold text-grey-900 dark:text-grey-100">{chatStats.messagesLast7Days}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-grey-600 dark:text-grey-400">{t('console.customerService.last30Days', '30 derniers jours')}:</span>
                            <span className="font-semibold text-grey-900 dark:text-grey-100">{chatStats.messagesLast30Days}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-grey-900 dark:text-grey-100 mb-3">{t('console.customerService.byLanguage', 'Par langue')}</h4>
                        <div className="space-y-2">
                          {Object.entries(chatStats.messagesByLanguage).map(([lang, count]) => (
                            <div key={lang} className="flex justify-between">
                              <span className="text-grey-600 dark:text-grey-400">{lang.toUpperCase()}:</span>
                              <span className="font-semibold text-grey-900 dark:text-grey-100">{count}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <MessageSquare size={48} className="mx-auto mb-4 text-grey-300 dark:text-grey-700" />
                      <p className="text-grey-600 dark:text-grey-400">{t('console.customerService.noData', 'Aucune donnée disponible')}</p>
                    </div>
                  )}
                </div>

                {/* Active Users List */}
                <div className="bg-white dark:bg-grey-800 rounded-lg p-6 shadow-sm border border-grey-200 dark:border-grey-700">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 flex items-center">
                      <Globe size={20} className="mr-2" />
                      <span>Utilisateurs Actifs ({activeUsers.length})</span>
                      {isLoadingInsights && <Brain size={16} className="ml-2 animate-pulse text-digital-orange-1" />}
                    </h3>
                    {isLoadingActiveUsers && <RefreshCw size={16} className="animate-spin text-grey-500" />}
                  </div>
                  
                  {activeUsers.length > 0 ? (
                    <div className="space-y-3">
                      {activeUsers.map((user) => (
                        <div key={user.user_id} className="bg-grey-800 dark:bg-grey-900 rounded-lg overflow-hidden">
                          <div 
                            className="p-4 cursor-pointer hover:bg-grey-700 dark:hover:bg-grey-800 transition-colors"
                            onClick={() => handleUserCardClick(user.user_id)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center flex-1">
                                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3 mb-2">
                                    <div className="text-white font-medium">ID: {user.user_id}</div>
                                    <div className="text-grey-400 text-sm">Langue: {user.language}</div>
                                  </div>
                                  
                                  {/* Persona et niveau d'intérêt */}
                                  <div className="flex items-center space-x-3 mb-2">
                                    {user.insights?.personaType && (
                                      <div className="flex items-center space-x-1">
                                        <Brain size={12} className="text-purple-400" />
                                        <span className="text-purple-400 text-xs font-medium">
                                          {getPersonaDisplayName(user.insights.personaType)}
                                          {user.insights.personaConfidence && ` (${user.insights.personaConfidence}%)`}
                                        </span>
                                      </div>
                                    )}
                                    
                                    {user.interestLevel && (
                                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getInterestLevelColor(user.interestLevel)}`}>
                                        {user.interestLevel}
                                      </span>
                                    )}
                                  </div>
                                  
                                  {/* Résumé du profil */}
                                  {user.insights?.summary && (
                                    <p className="text-grey-300 text-sm line-clamp-2">
                                      {user.insights.summary}
                                    </p>
                                  )}
                                  
                                  {user.isLoadingInsights && (
                                    <div className="flex items-center space-x-2 text-grey-400 text-sm">
                                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-digital-orange-1"></div>
                                      <span>Analyse du profil...</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleInitiateChat(user.user_id);
                                  }}
                                  className="p-2 bg-digital-orange-1 text-white rounded-lg hover:bg-digital-orange-2 transition-colors flex items-center space-x-2"
                                  title="Initier un chat avec cet utilisateur"
                                >
                                  <MessageCircle size={16} />
                                  <span className="text-sm">Chat</span>
                                </button>
                                
                                {user.insights?.suggestedProducts && user.insights.suggestedProducts.length > 0 && (
                                  <div className="text-digital-orange-1 text-xs font-medium">
                                    {user.insights.suggestedProducts.length} produit{user.insights.suggestedProducts.length > 1 ? 's' : ''}
                                  </div>
                                )}
                                
                                {expandedUserId === user.user_id ? (
                                  <ChevronUp size={16} className="text-grey-400" />
                                ) : (
                                  <ChevronDown size={16} className="text-grey-400" />
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Section dépliée avec détails complets */}
                          {expandedUserId === user.user_id && user.insights && (
                            <div className="border-t border-grey-700 dark:border-grey-800 p-4 bg-grey-750 dark:bg-grey-850">
                              <UserInsightsDisplay 
                                insights={user.insights}
                                onProductClick={(productId, productTitle) => {
                                  console.log(`Agent clicked on product: ${productTitle} for user: ${user.user_id}`);
                                }}
                                className="bg-transparent border-0 shadow-none"
                              />
                            </div>
                          )}
                          
                          {/* Timestamp en bas */}
                          <div className="px-4 pb-2">
                            <div className="text-grey-500 text-xs">
                              Dernière activité: {new Date(user.last_active_at).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Globe size={48} className="mx-auto mb-4 text-grey-300 dark:text-grey-700" />
                      <p className="text-grey-600 dark:text-grey-400">Aucun utilisateur actif en ce moment</p>
                    </div>
                  )}
                </div>
                {/* Quick Actions */}
                <div className="bg-white dark:bg-grey-800 rounded-lg p-6 shadow-sm border border-grey-200 dark:border-grey-700">
                  <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 mb-4 flex items-center">
                    <Zap size={20} className="mr-2" />
                    {t('console.customerService.quickActions', 'Actions Rapides')}
                  </h3>
                  <div className="flex flex-wrap gap-4">
                    <button
                      onClick={() => setShowChatHistoryModal(true)}
                      className="bg-digital-orange-1 text-white px-4 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors flex items-center"
                    >
                      <Eye size={16} className="mr-2" />
                      {t('console.customerService.viewChatHistory', 'Consulter Historique Chat')}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sales' && (
              <div className="space-y-6">
                {/* Lead Score Calculation Notice */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-4 flex items-center">
                    <AlertCircle size={20} className="mr-2" />
                    {t('console.sales.calculationMethod', 'Méthode de Calcul de l\'Appétence')}
                  </h3>
                  <div className="text-blue-800 dark:text-blue-200 space-y-2 text-sm">
                    <p><strong>{t('console.sales.leadScoreExplanation', 'Le score de lead (0-100) est calculé selon les critères suivants')} :</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>{t('console.sales.criteria1', 'Interaction avec l\'IA : +20 points par conversation')}</li>
                      <li>{t('console.sales.criteria2', 'Consultation de pages produits : +15 points par page')}</li>
                      <li>{t('console.sales.criteria3', 'Ajout au panier : +25 points par produit')}</li>
                      <li>{t('console.sales.criteria4', 'Informations de contact fournies : +30 points')}</li>
                      <li>{t('console.sales.criteria5', 'Taille d\'entreprise (>100 employés) : +10 points')}</li>
                    </ul>
                    <p className="mt-3"><strong>{t('console.sales.scoreInterpretation', 'Interprétation')} :</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li className="text-red-600 dark:text-red-400">{t('console.sales.hotLead', '80-100 : Lead très chaud (priorité maximale)')}</li>
                      <li className="text-orange-600 dark:text-orange-400">{t('console.sales.warmLead', '60-79 : Lead chaud (priorité élevée)')}</li>
                      <li className="text-yellow-600 dark:text-yellow-400">{t('console.sales.lukewarmLead', '40-59 : Lead tiède (priorité moyenne)')}</li>
                      <li className="text-green-600 dark:text-green-400">{t('console.sales.coldLead', '0-39 : Lead froid (priorité faible)')}</li>
                    </ul>
                  </div>
                </div>

                {/* Leads Table */}
                <div className="bg-white dark:bg-grey-800 rounded-lg shadow-sm border border-grey-200 dark:border-grey-700 overflow-hidden">
                  <div className="p-6 border-b border-grey-200 dark:border-grey-700">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 flex items-center">
                        <Users size={20} className="mr-2" />
                        {t('console.sales.leadsTitle', 'Profils de Leads')} ({leadProfiles.length})
                      </h3>
                      {isLoadingLeads && <RefreshCw size={16} className="animate-spin text-grey-500" />}
                    </div>
                  </div>
                  
                  {leadProfiles.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-grey-50 dark:bg-grey-900">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-grey-500 dark:text-grey-400 uppercase tracking-wider">
                              {t('console.sales.score', 'Score')}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-grey-500 dark:text-grey-400 uppercase tracking-wider">
                              Profil
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-grey-500 dark:text-grey-400 uppercase tracking-wider">
                              {t('console.sales.company', 'Entreprise')}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-grey-500 dark:text-grey-400 uppercase tracking-wider">
                              {t('console.sales.contact', 'Contact')}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-grey-500 dark:text-grey-400 uppercase tracking-wider">
                              {t('console.sales.status', 'Statut')}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-grey-500 dark:text-grey-400 uppercase tracking-wider">
                              {t('console.sales.lastContact', 'Dernier Contact')}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-grey-500 dark:text-grey-400 uppercase tracking-wider">
                              {t('console.sales.actions', 'Actions')}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-grey-800 divide-y divide-grey-200 dark:divide-grey-700">
                          {leadProfiles.map((lead) => {
                            const insights = userInsights[lead.user_id];
                            
                            return (
                              <tr key={lead.id} className="hover:bg-grey-50 dark:hover:bg-grey-700 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getLeadScoreColor(lead.lead_score)}`}>
                                      {lead.lead_score}
                                    </span>
                                    {lead.lead_score >= 80 && <Star size={16} className="ml-2 text-red-500" />}
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="space-y-2">
                                    {insights?.personaType ? (
                                      <div>
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getPersonaColor(insights.personaType)}`}>
                                          <Brain size={12} className="mr-1" />
                                          {getPersonaDisplayName(insights.personaType)}
                                        </span>
                                        {insights.personaConfidence && (
                                          <div className="text-xs text-grey-500 dark:text-grey-400 mt-1">
                                            Confiance: {insights.personaConfidence}%
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-xs text-grey-400 dark:text-grey-500">Persona non détecté</span>
                                    )}
                                    
                                    {insights?.technicalLevel && (
                                      <div className="text-xs text-grey-600 dark:text-grey-400">
                                        Niveau: {insights.technicalLevel}
                                      </div>
                                    )}
                                    
                                    {insights?.interests.length > 0 && (
                                      <div className="flex flex-wrap gap-1">
                                        {insights.interests.slice(0, 2).map((interest, idx) => (
                                          <span key={idx} className="inline-block bg-digital-orange-1/10 text-digital-orange-1 px-1.5 py-0.5 rounded text-xs">
                                            {interest}
                                          </span>
                                        ))}
                                        {insights.interests.length > 2 && (
                                          <span className="text-xs text-grey-500">+{insights.interests.length - 2}</span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div>
                                    <div className="text-sm font-medium text-grey-900 dark:text-grey-100">
                                      {lead.company_name || t('console.sales.unknownCompany', 'Entreprise inconnue')}
                                    </div>
                                    <div className="text-sm text-grey-500 dark:text-grey-400">
                                      {lead.role && `${lead.role} • `}
                                      {lead.company_size && `${lead.company_size} employés`}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="text-sm">
                                    {lead.email && (
                                      <div className="flex items-center text-grey-900 dark:text-grey-100">
                                        <Mail size={14} className="mr-1" />
                                        {lead.email}
                                      </div>
                                    )}
                                    {lead.phone && (
                                      <div className="flex items-center text-grey-500 dark:text-grey-400 mt-1">
                                        <Phone size={14} className="mr-1" />
                                        {lead.phone}
                                      </div>
                                    )}
                                    {lead.preferred_contact_method && (
                                      <div className="text-xs text-grey-400 dark:text-grey-500 mt-1">
                                        {t('console.sales.preferredMethod', 'Préféré')}: {lead.preferred_contact_method}
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getContactStatusColor(lead.contact_status)}`}>
                                    {t(`console.sales.contactStatus.${lead.contact_status}`, lead.contact_status)}
                                  </span>
                                  {lead.sales_ready && (
                                    <div className="mt-1">
                                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                        <Award size={12} className="mr-1" />
                                        {t('console.sales.salesReady', 'Prêt vente')}
                                      </span>
                                    </div>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-grey-500 dark:text-grey-400">
                                  {lead.last_contacted_at ? (
                                    <div>
                                      <div>{formatDate(lead.last_contacted_at)}</div>
                                      {lead.contacted_by && (
                                        <div className="text-xs text-grey-400 dark:text-grey-500">
                                          {t('console.sales.by', 'par')} {lead.contacted_by}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-grey-400 dark:text-grey-500">
                                      {t('console.sales.neverContacted', 'Jamais contacté')}
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                  {lead.contact_status === 'pending' ? (
                                    <button
                                      onClick={() => handleMarkAsContacted(lead.id)}
                                      disabled={updatingLeadId === lead.id}
                                      className="bg-digital-orange-1 text-white px-3 py-1 rounded text-xs hover:bg-digital-orange-2 transition-colors disabled:opacity-50 flex items-center"
                                    >
                                      {updatingLeadId === lead.id ? (
                                        <RefreshCw size={12} className="animate-spin mr-1" />
                                      ) : (
                                        <CheckCircle size={12} className="mr-1" />
                                      )}
                                      {t('console.sales.markContacted', 'Marquer contacté')}
                                    </button>
                                  ) : (
                                    <span className="text-grey-400 dark:text-grey-500 text-xs">
                                      {t('console.sales.alreadyProcessed', 'Déjà traité')}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Users size={48} className="mx-auto mb-4 text-grey-300 dark:text-grey-700" />
                      <p className="text-grey-600 dark:text-grey-400">{t('console.sales.noLeads', 'Aucun lead disponible')}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-grey-200 dark:border-grey-700 p-4 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-grey-200 dark:bg-grey-800 text-grey-800 dark:text-grey-200 rounded-lg hover:bg-grey-300 dark:hover:bg-grey-700 transition-colors"
            >
              {t('common.close', 'Fermer')}
            </button>
          </div>
        </div>
      </div>

      {/* Chat History Modal */}
      <ChatHistoryViewerModal 
        isOpen={showChatHistoryModal}
        onClose={() => setShowChatHistoryModal(false)}
      />
    </>
  );
}