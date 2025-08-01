/**
 * FUNCTION: LiveChatComponent
 * ROLE: Real-time chat interface for agents and users
 * USER VALUE: Enables direct communication between support agents and users
 * USER STORY: As an agent or user, I want to chat in real-time so that I can get immediate help or provide support
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, X, MessageCircle, User, UserCheck, Loader2, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { liveChatService, LiveChatSession, LiveChatMessage } from '../services/supabaseClient';

interface LiveChatComponentProps {
  session: LiveChatSession;
  currentUserId: string;
  userRole: 'agent' | 'user';
  onEndChat: (sessionId: string) => void;
}

export default function LiveChatComponent({ 
  session, 
  currentUserId, 
  userRole,
  onEndChat 
}: LiveChatComponentProps) {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<LiveChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<any>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load existing messages and set up real-time subscription
  useEffect(() => {
    const initializeChat = async () => {
      setIsLoading(true);
      
      try {
        // Load existing messages
        const existingMessages = await liveChatService.getLiveChatMessages(session.id!);
        setMessages(existingMessages);
        
        // Set up real-time subscription
        const channel = liveChatService.subscribeToChatSession(session.id!, (payload) => {
          console.log('Live chat update received:', payload);
          
          if (payload.table === 'live_chat_messages' && payload.eventType === 'INSERT') {
            const newMessage = payload.new as LiveChatMessage;
            // Only add the message if it's not already in our local state (to avoid duplicates from optimistic updates)
            setMessages(prev => {
              const messageExists = prev.some(m => m.id === newMessage.id);
              if (!messageExists) {
                return [...prev, newMessage];
              }
              return prev;
            });
          }
          
          if (payload.table === 'live_chat_sessions' && payload.eventType === 'UPDATE') {
            const updatedSession = payload.new as LiveChatSession;
            if (updatedSession.status === 'ended' || updatedSession.status === 'refused') {
              // Session ended by other party
              onEndChat();
            }
          }
        });
        
        channelRef.current = channel;
        setConnectionStatus('connected');
      } catch (error) {
        console.error('Error initializing chat:', error);
        setConnectionStatus('disconnected');
      } finally {
        setIsLoading(false);
      }
    };

    initializeChat();

    // Cleanup subscription on unmount
    return () => {
      if (channelRef.current) {
        channelRef.current.unsubscribe();
      }
    };
  }, [session.id, onEndChat]);

  /**
   * FUNCTION: handleSendMessage
   * ROLE: Send a message in the live chat session
   * USER VALUE: Enables real-time communication between agent and user
   * USER STORY: As a chat participant, I want to send messages so that I can communicate effectively
   */
  const handleSendMessage = async () => {
    const messageText = inputText.trim();
    if (!messageText || isSending) return;

    setIsSending(true);
    setInputText('');

    // Optimistically add the message to the UI immediately
    const optimisticMessage: LiveChatMessage = {
      id: `temp-${Date.now()}`,
      session_id: session.id!,
      sender_id: currentUserId,
      sender_role: userRole,
      message: messageText,
      created_at: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, optimisticMessage]);
    try {
      const message = await liveChatService.sendLiveChatMessage(
        session.id!,
        currentUserId,
        userRole,
        messageText
      );

      if (!message) {
        // Remove the optimistic message if sending failed
        setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
        // If sending failed, restore the input text
        setInputText(messageText);
        console.error('Failed to send message');
      } else {
        // Replace the optimistic message with the real one from the server
        setMessages(prev => prev.map(m => 
          m.id === optimisticMessage.id ? message : m
        ));
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove the optimistic message if there was an error
      setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
      // Restore input text on error
      setInputText(messageText);
    } finally {
      setIsSending(false);
    }
  };

  /**
   * FUNCTION: handleEndChat
   * ROLE: End the current chat session
   * USER VALUE: Allows participants to properly close the conversation
   * USER STORY: As a chat participant, I want to end the conversation so that both parties know it's finished
   */
  const handleEndChat = async () => {
    try {
      await liveChatService.updateChatSessionStatus(session.id!, 'ended');
      onEndChat(session.id!);
    } catch (error) {
      console.error('Error ending chat:', error);
      // Still close the chat interface even if the status update fails
      onEndChat(session.id!);
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getOtherParticipantId = () => {
    return userRole === 'agent' ? session.user_id : session.agent_user_id;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="bg-digital-orange-1 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <MessageCircle size={20} />
          <div>
            <h3 className="font-medium">
              Chat en Direct {userRole === 'agent' ? '(Agent)' : '(Utilisateur)'}
            </h3>
            <div className="text-sm opacity-90 flex items-center space-x-2">
              <span>Avec: {getOtherParticipantId()}</span>
              <span>•</span>
              <div className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${
                  connectionStatus === 'connected' ? 'bg-green-400' : 
                  connectionStatus === 'connecting' ? 'bg-yellow-400' : 'bg-red-400'
                }`}></div>
                <span className="text-xs">
                  {connectionStatus === 'connected' ? 'Connecté' : 
                   connectionStatus === 'connecting' ? 'Connexion...' : 'Déconnecté'}
                </span>
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={handleEndChat}
          className="hover:bg-white/20 p-2 rounded-full transition-colors"
          title="Terminer la conversation"
        >
          <X size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-grey-50 dark:bg-grey-800 transition-colors duration-300">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 size={24} className="animate-spin text-digital-orange-1" />
            <span className="ml-2 text-grey-600 dark:text-grey-400">Chargement des messages...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle size={48} className="mx-auto mb-4 text-grey-400 dark:text-grey-600" />
                <p className="text-grey-600 dark:text-grey-400">
                  {userRole === 'agent' 
                    ? 'Conversation initiée. En attente de la réponse de l\'utilisateur...'
                    : 'Début de la conversation avec un agent Orange Business'
                  }
                </p>
              </div>
            ) : (
              messages.map((message) => {
                const isOwnMessage = message.sender_id === currentUserId;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                      <div
                        className={`p-3 rounded-lg ${
                          isOwnMessage
                            ? 'bg-digital-orange-1 text-white'
                            : 'bg-white dark:bg-grey-700 text-grey-900 dark:text-grey-100 border border-grey-200 dark:border-grey-600'
                        } transition-colors duration-300`}
                      >
                        <p className="whitespace-pre-wrap">{message.message}</p>
                        <div className={`text-xs mt-1 ${
                          isOwnMessage ? 'text-white/70' : 'text-grey-500 dark:text-grey-400'
                        }`}>
                          {formatTime(message.created_at!)}
                        </div>
                      </div>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ml-2 mr-2 ${
                      isOwnMessage ? 'order-1' : 'order-2'
                    } ${
                      message.sender_role === 'agent' 
                        ? 'bg-digital-orange-1/10 text-digital-orange-1' 
                        : 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    }`}>
                      {message.sender_role === 'agent' ? (
                        <UserCheck size={16} />
                      ) : (
                        <User size={16} />
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="p-4 bg-white dark:bg-grey-900 border-t border-grey-200 dark:border-grey-700 transition-colors duration-300">
        <div className="flex items-center space-x-3">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            placeholder="Tapez votre message..."
            disabled={isSending || connectionStatus !== 'connected'}
            className="flex-1 px-4 py-2 border border-grey-300 dark:border-grey-600 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 disabled:bg-grey-100 dark:disabled:bg-grey-700 bg-white dark:bg-grey-800 text-grey-900 dark:text-grey-100 transition-colors duration-300"
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isSending || connectionStatus !== 'connected'}
            className="bg-digital-orange-1 text-white p-2 rounded-lg hover:bg-digital-orange-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {isSending ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </button>
        </div>
        
        {connectionStatus !== 'connected' && (
          <div className="mt-2 text-sm text-yellow-600 dark:text-yellow-400 flex items-center">
            <AlertCircle size={16} className="mr-1" />
            {connectionStatus === 'connecting' ? 'Connexion en cours...' : 'Connexion perdue'}
          </div>
        )}
      </div>
    </div>
  );
}