/**
 * FUNCTION: supabaseClient
 * ROLE: Provides a configured Supabase client with proper error handling and fallbacks
 * USER VALUE: Ensures the application continues to work even when database connection fails
 * USER STORY: As a user, I want the application to work smoothly even when the database is unavailable so that I can still use core features
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if Supabase is properly configured
const isSupabaseConfigured = supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://placeholder.supabase.co' && 
  supabaseAnonKey !== 'placeholder-key' &&
  supabaseUrl.includes('supabase.co');

if (!isSupabaseConfigured) {
  console.warn('Supabase configuration missing or invalid. Please add valid VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file. The application will continue to work with limited functionality.');
}

// Create client only if properly configured, otherwise use null
export const supabaseClient = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Database types
export interface UserPreference {
  id?: string;
  user_id: string;
  language: string;
  theme?: string;
  last_active_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ChatMessage {
  id?: string;
  user_id: string;
  message: string;
  response: string;
  language: string;
  created_at?: string;
  chat_rating?: number;
}

// Live Chat types
export interface LiveChatSession {
  id?: string;
  agent_user_id: string;
  user_id: string;
  status: 'pending' | 'active' | 'ended' | 'refused';
  created_at?: string;
  updated_at?: string;
  ended_at?: string;
}

export interface LiveChatMessage {
  id?: string;
  session_id: string;
  sender_id: string;
  sender_role: 'agent' | 'user';
  message: string;
  created_at?: string;
}

/**
 * FUNCTION: userPreferencesService
 * ROLE: Manages user preferences with database fallback handling
 * USER VALUE: Provides consistent user experience regardless of database availability
 * USER STORY: As a user, I want my language preferences to be remembered so that I don't have to reset them every time
 */
export const userPreferencesService = {
  async getUserPreferences(userId: string): Promise<UserPreference | null> {
    if (!supabaseClient) {
      console.log('Supabase not configured, using local storage fallback for user preferences');
      try {
        const stored = localStorage.getItem(`user_preferences_${userId}`);
        return stored ? JSON.parse(stored) : null;
      } catch (error) {
        console.error('Error reading from localStorage:', error);
        return null;
      }
    }

    try {
      const { data, error } = await supabaseClient
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching user preferences:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserPreferences:', error);
      // Fallback to localStorage
      try {
        const stored = localStorage.getItem(`user_preferences_${userId}`);
        return stored ? JSON.parse(stored) : null;
      } catch (storageError) {
        console.error('Error reading from localStorage:', storageError);
        return null;
      }
    }
  },

  async updateUserPreferences(userId: string, preferences: Partial<UserPreference>): Promise<boolean> {
    if (!supabaseClient) {
      console.log('Supabase not configured, using local storage fallback for user preferences');
      try {
        const updatedPreferences = {
          user_id: userId,
          ...preferences,
          updated_at: new Date().toISOString()
        };
        localStorage.setItem(`user_preferences_${userId}`, JSON.stringify(updatedPreferences));
        return true;
      } catch (error) {
        console.error('Error writing to localStorage:', error);
        return false;
      }
    }

    try {
      const { error } = await supabaseClient
        .from('user_preferences')
        .upsert({
          user_id: userId,
          ...preferences,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });

      if (error) {
        console.error('Error updating user preferences:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateUserPreferences:', error);
      // Fallback to localStorage
      try {
        const updatedPreferences = {
          user_id: userId,
          ...preferences,
          updated_at: new Date().toISOString()
        };
        localStorage.setItem(`user_preferences_${userId}`, JSON.stringify(updatedPreferences));
        return true;
      } catch (storageError) {
        console.error('Error writing to localStorage:', storageError);
        return false;
      }
    }
  },

  async updateLastActive(userId: string): Promise<boolean> {
    if (!supabaseClient) {
      console.log('Supabase not configured, cannot update last active time');
      return false;
    }

    try {
      const { error } = await supabaseClient
        .from('user_preferences')
        .upsert({
          user_id: userId,
          last_active_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });

      if (error) {
        console.error('Error updating last active time:', error);
        return false;
      }

      return true;
    } catch (error) {
      // Handle all network and connection errors gracefully
      console.warn('Supabase connection failed during updateLastActive - continuing without persistence:', error instanceof Error ? error.message : 'Unknown error');
      return false;
    }
  }
};

/**
 * FUNCTION: chatMessagesService
 * ROLE: Manages chat message persistence with graceful degradation
 * USER VALUE: Ensures chat functionality works even without database connection
 * USER STORY: As a user, I want to be able to chat with the AI assistant even when the database is unavailable so that I can get help when I need it
 */
export const chatMessagesService = {
  async saveChatMessage(message: Omit<ChatMessage, 'id' | 'created_at'>): Promise<boolean> {
    if (!supabaseClient) {
      console.log('Supabase not configured, chat messages will not be persisted');
      return true; // Return true to not break the chat flow
    }

    try {
      const { data, error } = await supabaseClient
        .from('chat_messages')
        .insert({
          ...message,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving chat message:', error);
        return false;
      }

      return data;
    } catch (error) {
      console.error('Error in saveChatMessage:', error);
      return false;
    }
  },

  async getChatHistory(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    if (!supabaseClient) {
      console.log('Supabase not configured, no chat history available');
      return [];
    }

    try {
      const { data, error } = await supabaseClient
        .from('chat_messages')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching chat history:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getChatHistory:', error);
      return [];
    }
  },

  async updateChatRating(messageId: string, rating: number): Promise<boolean> {
    if (!supabaseClient) {
      console.log('Supabase not configured, cannot update chat rating');
      return false;
    }

    try {
      const { error } = await supabaseClient
        .from('chat_messages')
        .update({ chat_rating: rating })
        .eq('id', messageId);

      if (error) {
        console.error('Error updating chat rating:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateChatRating:', error);
      return false;
    }
  }
};

/**
 * FUNCTION: analyticsService
 * ROLE: Tracks user interactions for analytics with fallback handling
 * USER VALUE: Provides insights into user behavior while maintaining functionality
 * USER STORY: As a product manager, I want to understand user behavior patterns so that I can improve the application
 */
export const analyticsService = {
  async trackLanguageChange(userId: string, fromLanguage: string, toLanguage: string): Promise<void> {
    try {
      if (supabaseClient) {
        // This could be extended to track language changes for analytics
        console.log(`User ${userId} changed language from ${fromLanguage} to ${toLanguage}`);
      } else {
        console.log(`Analytics tracking disabled - User changed language from ${fromLanguage} to ${toLanguage}`);
      }
    } catch (error) {
      console.error('Error tracking language change:', error);
    }
  },

  async trackChatInteraction(userId: string, language: string, messageLength: number): Promise<void> {
    try {
      if (supabaseClient) {
        // This could be extended to track chat interactions for analytics
        console.log(`User ${userId} sent message in ${language} with ${messageLength} characters`);
      } else {
        console.log(`Analytics tracking disabled - User sent message in ${language} with ${messageLength} characters`);
      }
    } catch (error) {
      console.error('Error tracking chat interaction:', error);
    }
  }
};

/**
 * FUNCTION: liveChatService
 * ROLE: Manages live chat sessions and messages between agents and users
 * USER VALUE: Enables real-time communication between support agents and users
 * USER STORY: As an agent, I want to chat with active users so that I can provide immediate support
 */
export const liveChatService = {
  async initiateChatSession(agentUserId: string, targetUserId: string): Promise<LiveChatSession | null> {
    if (!supabaseClient) {
      console.warn('Supabase not configured, cannot initiate live chat session');
      return null;
    }

    try {
      // Check if there's already an active session between these users
      const { data: existingSession, error: checkError } = await supabaseClient
        .from('live_chat_sessions')
        .select('*')
        .eq('agent_user_id', agentUserId)
        .eq('user_id', targetUserId)
        .in('status', ['pending', 'active'])
        .maybeSingle();

      if (checkError) {
        console.error('Error checking existing chat session:', checkError);
        return null;
      }

      if (existingSession) {
        console.log('Chat session already exists:', existingSession);
        return existingSession;
      }

      // Create new chat session
      const { data, error } = await supabaseClient
        .from('live_chat_sessions')
        .insert({
          agent_user_id: agentUserId,
          user_id: targetUserId,
          status: 'pending'
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating chat session:', error);
        return null;
      }

      console.log('Chat session initiated:', data);
      return data;
    } catch (error) {
      console.error('Error in initiateChatSession:', error);
      return null;
    }
  },

  async updateChatSessionStatus(sessionId: string, status: 'active' | 'ended' | 'refused'): Promise<boolean> {
    if (!supabaseClient) {
      console.warn('Supabase not configured, cannot update chat session status');
      return false;
    }

    try {
      const updateData: any = { status };
      if (status === 'ended') {
        updateData.ended_at = new Date().toISOString();
      }

      const { error } = await supabaseClient
        .from('live_chat_sessions')
        .update(updateData)
        .eq('id', sessionId);

      if (error) {
        console.error('Error updating chat session status:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in updateChatSessionStatus:', error);
      return false;
    }
  },

  async getLiveChatMessages(sessionId: string): Promise<LiveChatMessage[]> {
    if (!supabaseClient) {
      console.warn('Supabase not configured, no live chat messages available');
      return [];
    }

    try {
      const { data, error } = await supabaseClient
        .from('live_chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching live chat messages:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getLiveChatMessages:', error);
      return [];
    }
  },

  async sendLiveChatMessage(sessionId: string, senderId: string, senderRole: 'agent' | 'user', messageContent: string): Promise<LiveChatMessage | null> {
    if (!supabaseClient) {
      console.warn('Supabase not configured, cannot send live chat message');
      return null;
    }

    try {
      const { data, error } = await supabaseClient
        .from('live_chat_messages')
        .insert({
          session_id: sessionId,
          sender_id: senderId,
          sender_role: senderRole,
          message: messageContent
        })
        .select()
        .single();

      if (error) {
        console.error('Error sending live chat message:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in sendLiveChatMessage:', error);
      return null;
    }
  },

  subscribeToChatSession(sessionId: string, callback: (payload: any) => void) {
    if (!supabaseClient) {
      console.warn('Supabase not configured, cannot subscribe to chat session');
      return null;
    }

    try {
      const channel = supabaseClient
        .channel(`live_chat_session_${sessionId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'live_chat_messages',
            filter: `session_id=eq.${sessionId}`
          },
          (payload) => {
            console.log('Live chat message event:', payload);
            callback({ ...payload, eventType: payload.eventType || 'INSERT' });
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'live_chat_sessions',
            filter: `id=eq.${sessionId}`
          },
          (payload) => {
            console.log('Live chat session event:', payload);
            callback({ ...payload, eventType: payload.eventType || 'UPDATE' });
          }
        )
        .subscribe();

      return channel;
    } catch (error) {
      console.error('Error subscribing to chat session:', error);
      return null;
    }
  },

  subscribeToIncomingChatRequests(userId: string, callback: (payload: any) => void) {
    if (!supabaseClient) {
      console.warn('Supabase not configured, cannot subscribe to incoming chat requests');
      return null;
    }

    try {
      console.log(`Setting up subscription for incoming chat requests for user: ${userId}`);
      
      const channel = supabaseClient
        .channel(`incoming_chat_requests_${userId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'live_chat_sessions',
            filter: `user_id=eq.${userId}`
          },
          (payload) => {
            console.log('INSERT event received for live_chat_sessions:', payload);
            callback({ ...payload, eventType: 'INSERT' });
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'live_chat_sessions',
            filter: `user_id=eq.${userId}`
          },
          (payload) => {
            console.log('UPDATE event received for live_chat_sessions:', payload);
            callback({ ...payload, eventType: 'UPDATE' });
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'live_chat_sessions'
          },
          (payload) => {
            console.log('ALL events received for live_chat_sessions:', payload);
            // Check if this event is for our user
            if (payload.new && payload.new.user_id === userId) {
              callback({ ...payload, eventType: payload.eventType || 'GENERIC' });
            }
          }
        )
        .subscribe();

      console.log('Live chat subscription channel created:', channel);
      return channel;
    } catch (error) {
      console.error('Error subscribing to incoming chat requests:', error);
      return null;
    }
  },

  async getActiveChatSession(agentUserId: string, targetUserId: string): Promise<LiveChatSession | null> {
    if (!supabaseClient) {
      return null;
    }

    try {
      const { data, error } = await supabaseClient
        .from('live_chat_sessions')
        .select('*')
        .eq('agent_user_id', agentUserId)
        .eq('user_id', targetUserId)
        .in('status', ['pending', 'active'])
        .order('created_at', { ascending: false })
        .maybeSingle();

      if (error) {
        console.error('Error getting active chat session:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getActiveChatSession:', error);
      return null;
    }
  }
};

/**
 * FUNCTION: isSupabaseAvailable
 * ROLE: Provides a way to check if Supabase is properly configured and available
 * USER VALUE: Allows components to adapt their behavior based on database availability
 * USER STORY: As a developer, I want to know if the database is available so that I can provide appropriate user feedback
 */
export const isSupabaseAvailable = (): boolean => {
  return supabaseClient !== null;
};