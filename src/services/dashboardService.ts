/**
 * FUNCTION: dashboardService
 * ROLE: Service pour récupérer les données des dashboards agents et conseillers
 * USER VALUE: Fournit les métriques et données nécessaires pour le pilotage commercial et client
 * USER STORY: As a sales agent or customer advisor, I want to access dashboard data so that I can monitor performance and identify opportunities
 */

import { supabaseClient } from './supabaseClient';

export interface ChatStats {
  totalMessages: number;
  uniqueUsers: number;
  messagesByLanguage: Record<string, number>;
  messagesLast7Days: number;
  messagesLast30Days: number;
  averageMessagesPerUser: number;
}

export interface LeadProfile {
  id: string;
  user_id: string;
  lead_score: number;
  company_name?: string;
  company_size?: string;
  role?: string;
  email?: string;
  phone?: string;
  interest_level: string;
  sales_ready: boolean;
  preferred_contact_method?: string;
  notes?: string;
  contact_status: string;
  last_contacted_at?: string;
  contacted_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ActiveUser {
  user_id: string;
  language: string;
  last_active_at: string;
  created_at: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalLeads: number;
  hotLeads: number;
  contactedLeads: number;
  conversionRate: number;
  activeUsers: number;
}

class DashboardService {
  /**
   * FUNCTION: getChatStats
   * ROLE: Récupère les statistiques globales des conversations
   * USER VALUE: Permet aux conseillers de comprendre l'utilisation de l'IA
   * USER STORY: As a customer advisor, I want to see chat statistics so that I can understand AI usage patterns
   */
  async getChatStats(): Promise<ChatStats> {
    try {
      // Récupérer tous les messages de chat
      const { data: messages, error } = await supabaseClient
        .from('chat_messages')
        .select('user_id, language, created_at');

      if (error) {
        console.error('Error fetching chat stats:', error);
        throw error;
      }

      if (!messages || messages.length === 0) {
        return {
          totalMessages: 0,
          uniqueUsers: 0,
          messagesByLanguage: {},
          messagesLast7Days: 0,
          messagesLast30Days: 0,
          averageMessagesPerUser: 0
        };
      }

      // Calculer les statistiques
      const totalMessages = messages.length;
      const uniqueUsers = new Set(messages.map(m => m.user_id)).size;
      
      // Messages par langue
      const messagesByLanguage: Record<string, number> = {};
      messages.forEach(message => {
        const lang = message.language || 'unknown';
        messagesByLanguage[lang] = (messagesByLanguage[lang] || 0) + 1;
      }
      )
      // Messages des 7 et 30 derniers jours
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const messagesLast7Days = messages.filter(m => 
        new Date(m.created_at) >= sevenDaysAgo
      ).length;

      const messagesLast30Days = messages.filter(m => 
        new Date(m.created_at) >= thirtyDaysAgo
      ).length;

      const averageMessagesPerUser = uniqueUsers > 0 ? totalMessages / uniqueUsers : 0;

      return {
        totalMessages,
        uniqueUsers,
        messagesByLanguage,
        messagesLast7Days,
        messagesLast30Days,
        averageMessagesPerUser: Math.round(averageMessagesPerUser * 100) / 100
      };
    } catch (error) {
      console.error('Error in getChatStats:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: getLeadProfiles
   * ROLE: Récupère tous les profils de leads avec tri par score
   * USER VALUE: Permet aux agents commerciaux d'identifier les prospects les plus chauds
   * USER STORY: As a sales agent, I want to see lead profiles sorted by score so that I can prioritize my outreach
   */
  async getLeadProfiles(): Promise<LeadProfile[]> {
    try {
      const { data: leads, error } = await supabaseClient
        .from('lead_profiles')
        .select('*')
        .order('lead_score', { ascending: false });

      if (error) {
        console.error('Error fetching lead profiles:', error);
        throw error;
      }

      return leads || [];
    } catch (error) {
      console.error('Error in getLeadProfiles:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: updateLeadContactStatus
   * ROLE: Met à jour le statut de contact d'un lead
   * USER VALUE: Évite les doublons de contact et assure le suivi commercial
   * USER STORY: As a sales agent, I want to mark leads as contacted so that other agents don't contact them again
   */
  async updateLeadContactStatus(
    leadId: string, 
    status: string, 
    contactedBy: string
  ): Promise<boolean> {
    try {
      const { error } = await supabaseClient
        .from('lead_profiles')
        .update({
          contact_status: status,
          last_contacted_at: new Date().toISOString(),
          contacted_by: contactedBy,
          updated_at: new Date().toISOString()
        })
        .eq('id', leadId);

      if (error) {
        console.error('Error updating lead contact status:', error);
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Error in updateLeadContactStatus:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: getActiveUsers
   * ROLE: Récupère la liste des utilisateurs actuellement actifs
   * USER VALUE: Permet aux conseillers de voir qui est en ligne en temps réel
   * USER STORY: As a customer advisor, I want to see active users so that I can provide proactive support
   */
  async getActiveUsers(activeThresholdMinutes: number = 5, excludeUserId?: string): Promise<ActiveUser[]> {
    try {
      // Calculate the threshold time (users active within the last X minutes)
      const thresholdTime = new Date(Date.now() - activeThresholdMinutes * 60 * 1000).toISOString();

      let query = supabaseClient
        .from('user_preferences')
        .select('user_id, language, last_active_at, created_at')
        .gte('last_active_at', thresholdTime)
        .order('last_active_at', { ascending: false });

      // Exclude specific user ID if provided (e.g., exclude the agent themselves)
      if (excludeUserId) {
        query = query.neq('user_id', excludeUserId);
      }

      const { data: activeUsers, error } = await query;

      if (error) {
        console.error('Error fetching active users:', error);
        throw error;
      }

      return activeUsers || [];
    } catch (error) {
      console.error('Error in getActiveUsers:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: getDashboardStats
   * ROLE: Récupère les statistiques générales du dashboard
   * USER VALUE: Vue d'ensemble des performances commerciales
   * USER STORY: As a sales manager, I want to see overall dashboard statistics so that I can monitor team performance
   */
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      // Calculate active users (active within last 5 minutes)
      const activeUsers = await this.getActiveUsers(5);
      const activeUsersCount = activeUsers.length;

      // Récupérer les préférences utilisateur pour le nombre total d'utilisateurs
      const { data: userPrefs, error: userError } = await supabaseClient
        .from('user_preferences')
        .select('user_id');

      if (userError) {
        console.error('Error fetching user preferences:', userError);
      }

      // Récupérer les profils de leads
      const { data: leads, error: leadsError } = await supabaseClient
        .from('lead_profiles')
        .select('lead_score, contact_status, sales_ready');

      if (leadsError) {
        console.error('Error fetching leads for stats:', leadsError);
        throw leadsError;
      }

      const totalUsers = userPrefs ? userPrefs.length : 0;
      const totalLeads = leads ? leads.length : 0;
      const hotLeads = leads ? leads.filter(l => l.lead_score >= 70).length : 0;
      const contactedLeads = leads ? leads.filter(l => l.contact_status === 'contacted').length : 0;
      const conversionRate = totalLeads > 0 ? (contactedLeads / totalLeads) * 100 : 0;

      return {
        totalUsers,
        totalLeads,
        hotLeads,
        contactedLeads,
        conversionRate: Math.round(conversionRate * 100) / 100,
        activeUsers: activeUsersCount
      };
    } catch (error) {
      console.error('Error in getDashboardStats:', error);
      throw error;
    }
  }
}

export const dashboardService = new DashboardService();