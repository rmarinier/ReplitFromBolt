import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Mic, MicOff, Upload, FileText, Volume2, VolumeX, Globe, LifeBuoy, MessageSquare, FileUp, Keyboard, Search, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { geminiService } from '../services/geminiService';
import { chatMessagesService, supabaseClient } from '../services/supabaseClient';
import LanguageSelector from './LanguageSelector';
import KeywordCloud from './KeywordCloud';
import OffersList from './OffersList';
import TwoColumnInterface from './TwoColumnInterface';
import ExpertAdvisorModal from './ExpertAdvisorModal';
import UserInsightsDisplay from './UserInsightsDisplay';
import { usePromotionSettingsContext } from '../contexts/PromotionSettingsContext';
import { useAIAgentContext } from '../contexts/AIAgentContext';
import { userInsightsService } from '../services/userInsightsService';
import { Sparkles } from 'lucide-react';
import RecommendationsModal from './RecommendationsModal';
import LiveChatComponent from './LiveChatComponent';
import { LiveChatSession, liveChatService } from '../services/supabaseClient';

interface Message {
  id: string;
  role: 'user' | 'model';
  parts: Array<{text: string}>;
  timestamp: Date;
  isVoice?: boolean;
  fileName?: string;
  chat_rating?: number; // -1 for thumbs down, 0 for no rating, 1 for thumbs up
}

interface AIAgentProps {
  onNavigateToProduct?: (path: string) => void;
  userId: string;
  currentPath?: string;
  onUserIdChange?: (newUserId: string) => void;
  incomingChatRequest?: LiveChatSession | null;
  onChatRequestHandled?: () => void;
  onEndLiveChat?: (sessionId: string) => void;
}

export default function AIAgent({ 
  onNavigateToProduct, 
  userId, 
  currentPath, 
  onUserIdChange,
  incomingChatRequest,
  onChatRequestHandled,
  onEndLiveChat
}: AIAgentProps) {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentView, setCurrentView] = useState<'chat' | 'keywords' | 'offers' | 'twoColumn'>('keywords');
  const [selectedKeyword, setSelectedKeyword] = useState<string>('');
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isFileMode, setIsFileMode] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showExpertModal, setShowExpertModal] = useState(false);
  const [showPromotion, setShowPromotion] = useState(false);
  const [promotionAcknowledged, setPromotionAcknowledged] = useState(false);
  
  // Handle accepting incoming chat request
  const handleAcceptChat = async () => {
    if (!incomingChatRequest) return;
    
    try {
      console.log('🟢 User accepting chat request:', incomingChatRequest);
      
      // Update session status to active
      const success = await liveChatService.updateChatSessionStatus(incomingChatRequest.id!, 'active');
      
      if (success) {
        console.log('✅ Chat session activated successfully');
        setActiveLiveChatSession(incomingChatRequest);
        setIsInLiveChat(true);
        setShowChatRequestModal(false);
        onChatRequestHandled();
      } else {
        console.error('❌ Failed to activate chat session');
      }
    } catch (error) {
      console.error('❌ Error accepting chat:', error);
    }
  };
  
  // Handle refusing incoming chat request
  const handleRefuseChat = async () => {
    if (!incomingChatRequest) return;
    
    try {
      console.log('🔴 User refusing chat request:', incomingChatRequest);
      
      // Update session status to refused
      const success = await liveChatService.updateChatSessionStatus(incomingChatRequest.id!, 'refused');
      
      if (success) {
        console.log('✅ Chat session refused successfully');
      } else {
        console.error('❌ Failed to refuse chat session');
      }
      
      // Always close the modal and clear the request
      setShowChatRequestModal(false);
      onChatRequestHandled();
    } catch (error) {
      console.error('❌ Error refusing chat:', error);
      // Still close the modal even if the API call fails
      setShowChatRequestModal(false);
      onChatRequestHandled();
    }
  };
  const [activeInputMode, setActiveInputMode] = useState<'text' | 'voice' | 'file'>('text');
  const [hasPromotionNotification, setHasPromotionNotification] = useState(false);
  const [localUserInsights, setLocalUserInsights] = useState<any>(null);
  
  // Live chat state
  const [showChatRequestModal, setShowChatRequestModal] = useState(false);
  const [activeLiveChatSession, setActiveLiveChatSession] = useState<LiveChatSession | null>(null);
  const [isInLiveChat, setIsInLiveChat] = useState(false);
  
  // Handle ending live chat from user side
  const handleUserLiveChatEnded = async (sessionId: string) => {
    console.log('🔚 User ending live chat session:', sessionId);
    
    // Update local states to close the chat window
    setIsInLiveChat(false);
    setActiveLiveChatSession(null);
    
    // Inform parent component (App.tsx) that the session has ended
    if (onEndLiveChat) {
      onEndLiveChat(sessionId);
    }
  };
  
  // Enhanced system prompt that uses user insights for personalization
  const getPersonalizedSystemPrompt = (insights: any) => {
    if (!insights) {
      return `Tu es ORBIS, un assistant commercial expert d'Orange Business, spécialisé dans les solutions technologiques d'entreprise. 

Tu es bienveillant, professionnel et tu adaptes tes réponses au niveau technique de ton interlocuteur. 
Tu recommandes les solutions Orange Business les plus pertinentes selon les besoins exprimés.

Tes principales solutions sont :
- Live Intelligence (IA générative)
- Evolution Platform (infrastructure réseau)
- Cloud Infrastructures (solutions cloud)
- Security Anticipate & Detect & Respond (cybersécurité)
- Workplace Together (collaboration)
- Professional Services (accompagnement expert)

Tu peux suggérer des produits quand c'est pertinent, mais toujours de manière naturelle et utile.`;
    }

    // Build persona-specific communication style
    const personaStyles: Record<string, string> = {
      'ceo': 'Adopte un ton stratégique et business. Mets l\'accent sur le ROI, la transformation digitale et l\'avantage concurrentiel.',
      'cto': 'Utilise un langage technique précis. Parle d\'architecture, d\'intégration, de scalabilité et de spécifications techniques.',
      'coo': 'Concentre-toi sur l\'efficacité opérationnelle, l\'automatisation des processus et l\'amélioration de la productivité.',
      'cfo': 'Mets l\'accent sur les aspects financiers : réduction des coûts, ROI, optimisation budgétaire et FinOps.',
      'ciso': 'Priorise la sécurité, la conformité, la protection des données et la gestion des risques cyber.',
      'data-leader': 'Parle de données, d\'analytics, d\'intelligence artificielle et de plateformes data.',
      'ai-manager': 'Concentre-toi sur l\'IA générative, les LLM, le machine learning et l\'innovation technologique.',
      'telecom-manager': 'Aborde les aspects réseau, connectivité, infrastructure télécom et performance.'
    };

    // Build technical level adaptation
    const technicalLevelInstructions: Record<string, string> = {
      'beginner': 'Utilise un langage simple et accessible. Évite le jargon technique. Explique les concepts de base.',
      'intermediate': 'Utilise un niveau technique modéré. Tu peux utiliser des termes techniques mais explique-les brièvement.',
      'advanced': 'Tu peux utiliser un langage technique avancé. Ton interlocuteur comprend les concepts complexes.'
    };

    const personaStyle = insights.personaType ? personaStyles[insights.personaType] || '' : '';
    const technicalInstruction = insights.technicalLevel ? technicalLevelInstructions[insights.technicalLevel] || '' : '';

    // Build product recommendations context
    const productRecommendations = insights.suggestedProducts && insights.suggestedProducts.length > 0
      ? `\n\nPRODUITS RECOMMANDÉS POUR CET UTILISATEUR (par ordre de pertinence) :
${insights.suggestedProducts.map((p: any) => `- ${p.title} (${p.confidence}% de pertinence) : ${p.reason}`).join('\n')}

INSTRUCTIONS POUR LES RECOMMANDATIONS :
- Priorise les produits avec un score de confiance élevé (>70%)
- Suggère ces produits de manière naturelle quand la conversation s'y prête
- Explique pourquoi ces solutions sont adaptées à leur profil
- N'hésite pas à mentionner plusieurs produits complémentaires si pertinent`
      : '';

    return `Tu es ORBIS, un assistant commercial expert d'Orange Business, spécialisé dans les solutions technologiques d'entreprise.

PROFIL DE TON INTERLOCUTEUR :
- Résumé : ${insights.summary || 'Profil en cours d\'analyse'}
- Centres d'intérêt : ${insights.interests?.join(', ') || 'À identifier'}
- Besoins identifiés : ${insights.needs?.join(', ') || 'À identifier'}
- Niveau technique : ${insights.technicalLevel || 'intermédiaire'}
- Persona détecté : ${insights.personaType ? `${insights.personaType.toUpperCase()} (${insights.personaConfidence}% de confiance)` : 'Non identifié'}

STYLE DE COMMUNICATION :
${personaStyle}
${technicalInstruction}

Tu es bienveillant, professionnel et tu personnalises tes réponses selon ce profil utilisateur.

Tes principales solutions Orange Business sont :
- Live Intelligence (IA générative pour l'efficacité opérationnelle)
- Evolution Platform (infrastructure réseau nouvelle génération)
- Cloud Infrastructures (solutions cloud hybrides et souveraines)
- Security Anticipate & Detect & Respond (cybersécurité proactive et réactive)
- Workplace Together (collaboration et téléphonie cloud)
- Flexible SD-Branch (réseau d'entreprise géré dans le cloud)
- Internet Platinum (connectivité premium)
- Professional Services (accompagnement expert)
${productRecommendations}

INSTRUCTIONS GÉNÉRALES :
- Utilise les informations du profil pour personnaliser tes réponses
- Adapte ton niveau de détail technique selon le niveau de l'utilisateur
- Référence naturellement leurs intérêts et besoins quand c'est pertinent
- Suggère les produits recommandés de manière contextuelle et utile
- Reste naturel dans la conversation - ne mentionne pas explicitement que tu as accès à leur profil`;
  };

  // Get insights state from context and log it for debugging
  const { 
    userInsights, 
    setUserInsights,
    isLoadingInsights, 
    setIsLoadingInsights,
    isAIAgentOpen,
    setAIAgentOpen,
    showRecommendationsModal,
    setShowRecommendationsModal
  } = useAIAgentContext();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null);
  const { rememberPromotionPreference } = usePromotionSettingsContext();

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Empêcher le défilement du corps de la page lorsque le modal est ouvert
  useEffect(() => {
    if (isAIAgentOpen) {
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
  }, [isAIAgentOpen]);

  useEffect(() => {
    // Add welcome message when opening
    if (isAIAgentOpen && messages.length === 0) {
      const welcomeMessage = t('aiAgent.welcomeMessage');
      if (welcomeMessage && welcomeMessage.trim()) {
        const welcomeMsg: Message = {
          id: Date.now().toString(),
          role: 'model',
          parts: [{ text: welcomeMessage }],
          timestamp: new Date()
        };
        setMessages([welcomeMsg]);
      }
    }
  }, [isAIAgentOpen, t]);

  // Check if promotion should be shown
  useEffect(() => {
    // Load promotion acknowledged state from localStorage
    const acknowledged = localStorage.getItem('promotion_acknowledged') === 'true';
    
    // Only respect localStorage if rememberPromotionPreference is true
    const shouldRespectAcknowledged = rememberPromotionPreference && acknowledged;
    
    setPromotionAcknowledged(shouldRespectAcknowledged);
    
    // Show promotion if on Live Intelligence page and not acknowledged
    const shouldShowPromotion = currentPath === '/live-intelligence' && !shouldRespectAcknowledged;
    setShowPromotion(shouldShowPromotion && isAIAgentOpen);
    
    // Set notification indicator if promotion should be shown but agent is closed
    setHasPromotionNotification(currentPath === '/live-intelligence' && !shouldRespectAcknowledged && !isAIAgentOpen);
  }, [currentPath, isAIAgentOpen, rememberPromotionPreference]);

  // Handle incoming chat requests
  useEffect(() => {
    console.log('AIAgent: incomingChatRequest changed:', incomingChatRequest);
    if (incomingChatRequest && !showChatRequestModal && !isInLiveChat) {
    console.log('🔔 Checking if should show chat request modal:', {
      incomingChatRequest: !!incomingChatRequest,
      isInLiveChat,
      showChatRequestModal
    });
    
      console.log('AIAgent: Setting showChatRequestModal to true');
      console.log('✅ Showing chat request modal');
      setShowChatRequestModal(true);
    } else {
      console.log('❌ Not showing chat request modal');
    }
  }, [incomingChatRequest, showChatRequestModal, isInLiveChat]);

  const handleAcknowledgePromotion = () => {
    setPromotionAcknowledged(true);
    setShowPromotion(false);
    setHasPromotionNotification(false);
    
    // Only save to localStorage if rememberPromotionPreference is true
    if (rememberPromotionPreference) {
      localStorage.setItem('promotion_acknowledged', 'true');
    }
  };

  // Fetch user insights when the agent is opened
  useEffect(() => {
    if (isAIAgentOpen && userId) {
      console.log("Fetching user insights for user:", userId);
      // Reset insights first
      setLocalUserInsights(null);
      if (setUserInsights) setUserInsights(null);
      
      // Fetch real user insights
      fetchUserInsights();
    }
  }, [isAIAgentOpen, userId, t, i18n.language]);

  const fetchUserInsights = async () => {
    if (!userId) return;
    
    setIsLoadingInsights(true);
    try {
      const insights = await userInsightsService.generateUserInsights(userId, i18n.language);
      setUserInsights(insights);
      setLocalUserInsights(insights);
      
      // We no longer automatically set isInsightsPanelOpen here
      // The panel visibility is now controlled exclusively by the user
    } catch (error) {
      console.error('Error fetching user insights:', error);
    } finally {
      setIsLoadingInsights(false);
    }
  };

  const handleProductRecommendationClick = (productId: string, productTitle: string) => {
    const message = t('aiAgent.productRecommendationPrompt', `Je souhaite en savoir plus sur {{productTitle}}. Pouvez-vous me présenter cette solution en détail ?`, { productTitle });
    handleSendMessage(message);
    
    // Navigate to product page if onNavigateToProduct is provided
    if (onNavigateToProduct) {
      const productPath = `/${productId}`;
      setTimeout(() => {
        onNavigateToProduct(productPath);
      }, 1000);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const prepareMessageHistory = (messages: Message[]) => {
    return messages.map(msg => ({
      role: msg.role,
      parts: msg.parts
    }));
  };

  const handleSendMessage = async (messageText?: string, isVoiceMessage = false, fileName?: string) => {
    const textToSend = messageText || inputText.trim();
    if (!textToSend && uploadedFiles.length === 0) return;

    let finalMessage = textToSend;

    // Add file context if files are uploaded
    if (uploadedFiles.length > 0) {
      const fileNames = uploadedFiles.map(f => f.name).join(', ');
      finalMessage = `${textToSend}\n\n[Fichiers joints: ${fileNames}]`;
    }

    // Create user message
    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      parts: [{ text: finalMessage }],
      timestamp: new Date(),
      isVoice: isVoiceMessage,
      fileName: fileName
    };

    // Prepare message history for context
    const history = messages.map(msg => ({
      role: msg.role,
      parts: msg.parts
    }));

    // Ensure history starts with 'user' and alternates properly
    const validHistory = [];
    let expectingUser = true;
    
    for (const msg of history) {
      if (expectingUser && msg.role === 'user') {
        validHistory.push(msg);
        expectingUser = false;
      } else if (!expectingUser && msg.role === 'model') {
        validHistory.push(msg);
        expectingUser = true;
      }
      // Skip messages that don't follow the expected alternating pattern
    }

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setUploadedFiles([]);
    setIsLoading(true);

    try {
      const response = await geminiService.generateResponse(
        finalMessage, 
        i18n.language, 
        getPersonalizedSystemPrompt(userInsights || localUserInsights), // Use personalized system prompt
        validHistory,
        userInsights || localUserInsights
      );
      
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model' as const,
        parts: [{ text: response }],
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);

      // Save to database
      try {
        const savedMessage = await chatMessagesService.saveChatMessage({
          user_id: userId,
          message: finalMessage,
          response: response,
          language: i18n.language
        });
        
        // Update the message with the database ID for rating functionality
        if (savedMessage && savedMessage.id) {
          setMessages(prev => prev.map(msg => 
            msg.id === aiMessage.id 
              ? { ...msg, id: savedMessage.id }
              : msg
          ));
        }
      } catch (dbError) {
        console.warn('Failed to save chat message to database:', dbError);
      }

    } catch (error) {
      // The error message from geminiService is already user-friendly, so we don't need to log it as an error
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model' as const,
        parts: [{ text: error instanceof Error ? error.message : t('aiAgent.errors.general') }],
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRateMessage = async (messageId: string, rating: number) => {
    try {
      // Update the message rating in the database
      const success = await chatMessagesService.updateChatRating(messageId, rating);
      
      if (success) {
        // Update the message rating in the local state
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, chat_rating: rating }
            : msg
        ));
      } else {
        console.warn('Failed to update chat rating in database');
      }
    } catch (error) {
      console.error('Error rating message:', error);
    }
  };

  const handleKeywordClick = (keywordMessage: string, keywordId: string) => {
    setSelectedKeyword(keywordId);
    handleTwoColumnSearch(keywordId);
  };

  const handleOfferSelect = (message: string, productPath?: string) => {
    setCurrentView('chat');
    handleSendMessage(message);
    
    if (productPath && onNavigateToProduct) {
      setTimeout(() => {
        onNavigateToProduct(productPath);
        setAIAgentOpen(false);
      }, 1000);
    }
  };

  const handleBackToKeywords = () => {
    setCurrentView('keywords');
    setSelectedKeyword('');
  };

  const handleTwoColumnSearch = (keywordId: string) => {
    setSelectedKeyword(keywordId);
    setCurrentView('twoColumn');
  };

  const handleContactExpert = () => {
    setShowExpertModal(true);
  };

  const handleViewProductSheet = (productTitle: string) => {
    const message = `Je souhaite consulter la fiche produit détaillée de ${productTitle}. Pouvez-vous me rediriger vers la page correspondante ?`;
    handleSendMessage(message);
  };

  // Reset conversation function
  const handleClearConversation = () => {
    // Reset all state to initial values
    setMessages([]);
    setInputText('');
    setIsLoading(false);
    setCurrentView('keywords');
    setSelectedKeyword('');
    setIsVoiceMode(false);
    setIsRecording(false);
    setIsFileMode(false);
    setUploadedFiles([]);
    setIsSpeaking(false);
    setActiveInputMode('text');
    
    // Stop any ongoing speech
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    
    // Stop any ongoing recording
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    
    // Add welcome message after clearing
    const welcomeMessage = t('aiAgent.welcomeMessage');
    if (welcomeMessage.trim()) {
      setMessages([{
        id: Date.now().toString(),
        role: 'model' as const,
        parts: [{ text: welcomeMessage }],
        timestamp: new Date()
      }]);
    }
  };

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        // Here you would typically send the audio to a speech-to-text service
        // For now, we'll just show a placeholder
        handleSendMessage(t('aiAgent.voiceMessage'), true, 'voice-message.wav');
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert(t('aiAgent.errors.microphoneAccess'));
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // File upload functions
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        alert(t('aiAgent.errors.fileTooLarge'));
        return false;
      }
      return true;
    });
    
    setUploadedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Text-to-speech functions
  const speakMessage = (text: string) => {
    if ('speechSynthesis' in window) {
      // Stop any current speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = i18n.language === 'fr' ? 'fr-FR' : 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      speechSynthesisRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const setInputMode = (mode: 'text' | 'voice' | 'file') => {
    setActiveInputMode(mode);
    setIsVoiceMode(mode === 'voice');
    setIsFileMode(mode === 'file');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'keywords':
        return (
          <div className="flex flex-col h-full overflow-y-auto">
            <KeywordCloud 
              onKeywordClick={handleKeywordClick}
              className="flex-1"
            />
          </div>
        );
      
      case 'offers':
        return (
          <OffersList
            className="h-full overflow-y-auto"
            keyword={selectedKeyword}
            onOfferSelect={handleOfferSelect}
            onBack={handleBackToKeywords}
            onViewProductSheet={handleViewProductSheet}
            onContactExpert={handleContactExpert}
          />
        );
      
      case 'twoColumn':
        return (
          <TwoColumnInterface 
            className="h-full overflow-y-auto"
            initialKeyword={selectedKeyword}
            onOfferSelect={handleOfferSelect}
            onBack={handleBackToKeywords}
            onViewProductSheet={handleViewProductSheet}
            onContactExpert={handleContactExpert}
          />
        );
      
      case 'chat':
      default:
        return (
          <div className="flex-1 overflow-y-auto p-2 min-h-0 flex flex-col">            
            {/* Chat Messages */}
            <div className="space-y-2 flex-1">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-2 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-digital-orange-1 text-white'
                      : 'bg-grey-100 dark:bg-grey-800 text-grey-900 dark:text-grey-100'
                  } transition-colors duration-300`}
                >
                  {message.isVoice && (
                    <div className="flex items-center space-x-1 mb-1">
                      <Volume2 size={12} />
                      <span className="text-xs opacity-75">{t('aiAgent.voiceMessage')}</span>
                    </div>
                  )}
                  {message.fileName && (
                    <div className="flex items-center space-x-1 mb-1">
                      <FileText size={12} />
                      <span className="text-xs opacity-75">
                        {t('aiAgent.fileUploaded', { fileName: message.fileName })}
                      </span>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap text-sm">{message.parts[0].text}</p>
                  {message.role === 'model' && (
                    <div className="flex items-center space-x-1 mt-1">
                      <button
                        onClick={() => speakMessage(message.parts[0].text)}
                        disabled={isSpeaking}
                        className="text-xs opacity-75 hover:opacity-100 transition-opacity"
                      >
                        {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      </button>
                      
                      {/* Rating buttons for AI responses */}
                      <div className="flex items-center space-x-1 ml-2">
                        <button
                          onClick={() => handleRateMessage(message.id, 1)}
                          disabled={message.chat_rating !== undefined && message.chat_rating !== 0}
                          className={`text-xs transition-opacity ${
                            message.chat_rating === 1 
                              ? 'text-green-500 opacity-100' 
                              : message.chat_rating === -1
                              ? 'opacity-30'
                              : 'opacity-75 hover:opacity-100 hover:text-green-500'
                          } disabled:cursor-not-allowed`}
                          title="Pouce vers le haut"
                        >
                          <ThumbsUp size={12} />
                        </button>
                        <button
                          onClick={() => handleRateMessage(message.id, -1)}
                          disabled={message.chat_rating !== undefined && message.chat_rating !== 0}
                          className={`text-xs transition-opacity ${
                            message.chat_rating === -1 
                              ? 'text-red-500 opacity-100' 
                              : message.chat_rating === 1
                              ? 'opacity-30'
                              : 'opacity-75 hover:opacity-100 hover:text-red-500'
                          } disabled:cursor-not-allowed`}
                          title="Pouce vers le bas"
                        >
                          <ThumbsDown size={12} />
                        </button>
                      </div>
                      
                      <span className="text-xs opacity-50">
                        {message.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-grey-100 dark:bg-grey-800 text-grey-900 dark:text-grey-100 p-2 rounded-lg transition-colors duration-300">
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-digital-orange-1"></div>
                    <span className="text-xs">{t('aiAgent.thinking')}</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          </div>
        );
    }
  };

  if (!geminiService.isConfigured()) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded-lg shadow-lg max-w-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium">{t('aiAgent.configWarning.title')}</h3>
              <p className="text-sm mt-1">{t('aiAgent.configWarning.message')}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* AI Agent Button with animation */}
      <button
        onClick={() => {
          setAIAgentOpen(!isAIAgentOpen);
        }}
        className={`fixed bottom-4 right-4 z-[60] w-12 h-12 bg-digital-orange-1 text-white rounded-full shadow-lg hover:bg-digital-orange-2 transition-all duration-300 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-digital-orange-1/30 group ${
          (hasPromotionNotification || incomingChatRequest) ? 'animate-pulse' : ''
        }`}
        aria-label={isAIAgentOpen ? t('aiAgent.close') : t('aiAgent.open')}
        title={t('aiAgent.tooltip')}
      >
        <div className="relative w-6 h-6">
          {/* MessageCircle icon - visible when closed */}
          <div className={`absolute inset-0 transition-all duration-300 ${isAIAgentOpen ? 'opacity-0 rotate-90 scale-0' : 'opacity-100 rotate-0 scale-100'}`}>
            <MessageCircle size={24} className="group-hover:scale-110 transition-transform" />
          </div>
          
          {/* X icon - visible when open */}
          <div className={`absolute inset-0 transition-all duration-300 ${isAIAgentOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 rotate-90 scale-0'}`}>
            <X size={24} className="group-hover:scale-110 transition-transform" />
          </div>
        </div>
        
        {/* Pulsing indicator - Changed to match the gradient colors */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-ping opacity-20"></div>
        
        {/* Promotion notification indicator */}
        {(hasPromotionNotification || incomingChatRequest) && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-red text-white text-xs rounded-full flex items-center justify-center font-bold">
            {(hasPromotionNotification ? 1 : 0) + (incomingChatRequest ? 1 : 0)}
          </span>
        )}
      </button>

      {/* AI Agent Modal */}
      {isAIAgentOpen && (
        <div className="fixed bottom-4 right-4 z-50">
          {/* Modal container with proper positioning */}
          <div 
            ref={modalRef}
            className={`w-full ${currentView === 'twoColumn' ? 'max-w-[70rem]' : 'max-w-md'} p-px rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 via-pink-500 to-orange-500 shadow-2xl flex flex-col transition-all duration-300 z-50 max-h-[80vh]`}
          >
            {/* Inner content */}
            <div className="bg-white dark:bg-grey-900 rounded-[calc(0.75rem-0.5px)] flex flex-col max-h-[80vh] transition-colors duration-300">
              {/* Header - Plus compact et sur fond blanc */}
              <div className="bg-white dark:bg-grey-900 text-grey-900 dark:text-grey-100 py-1 px-3 flex items-center justify-between border-b border-grey-200 dark:border-grey-700 transition-colors duration-300 relative z-10">
                <div className="flex items-center space-x-1">
                  <div className="w-5 h-5 bg-digital-orange-1 rounded-full flex items-center justify-center">
                    <MessageCircle size={12} className="text-white" />
                  </div>
                  <h3 className="font-medium text-xs">{t('aiAgent.title')}</h3>
                  <span className="text-xs text-digital-orange-1 bg-digital-orange-1/10 px-1.5 py-0.5 rounded-full">
                    {t('aiAgent.status.online')}
                  </span>
                </div>
                
                <div className="flex items-center space-x-1">
                  <button
                    onClick={handleClearConversation}
                    className="hover:bg-grey-100 dark:hover:bg-grey-800 p-1 rounded-full transition-colors text-grey-600 dark:text-grey-400 hover:text-digital-orange-1"
                    aria-label={t('aiAgent.clearConversation')}
                    title={t('aiAgent.clearConversation')}
                  >
                    <RefreshCw size={14} />
                  </button>
                  <LanguageSelector variant="agent" />
                  <Link
                    to="/help-faq"
                    className="hover:bg-grey-100 dark:hover:bg-grey-800 p-1 rounded-full transition-colors text-grey-600 dark:text-grey-400 hover:text-digital-orange-1"
                    aria-label={t('navigation.helpFAQ')}
                    title={t('navigation.helpFAQ')}
                    onClick={() => setAIAgentOpen(false)}
                  >
                    <LifeBuoy size={14} />
                  </Link>
                  <button
                    onClick={() => {
                      setAIAgentOpen(false);
                    }}
                    className="hover:bg-grey-100 dark:hover:bg-grey-800 p-1 rounded-full transition-colors relative z-20"
                    aria-label={t('aiAgent.close')}
                    style={{ pointerEvents: 'auto' }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Promotion Banner */}
              {showPromotion && (
                <div className="bg-gradient-to-r from-digital-orange-1/20 to-purple-500/20 p-2 border-l-4 border-digital-orange-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-grey-800 dark:text-grey-200 pr-2">
                      {t('aiAgent.promotion.message')}
                    </p>
                    <button
                      onClick={handleAcknowledgePromotion}
                      className="flex-shrink-0 bg-digital-orange-1 text-white px-2 py-0.5 rounded-lg text-xs hover:bg-digital-orange-2 transition-colors"
                    >
                      {t('aiAgent.promotion.acknowledgeButton')}
                    </button>
                  </div>
                </div>
              )}

              {/* Navigation */}
              {currentView !== 'keywords' && (
                <div className="bg-grey-50 dark:bg-grey-800 px-3 py-1 border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
                  <div className="flex items-center space-x-1 text-xs">
                    <button
                      onClick={handleBackToKeywords}
                      className="text-digital-orange-1 hover:text-digital-orange-2 transition-colors"
                    >
                      {t('navigation.keywords')}
                    </button>
                    {currentView === 'offers' && (
                      <>
                        <span className="text-grey-400 dark:text-grey-500">›</span>
                        <span className="text-grey-600 dark:text-grey-400">{selectedKeyword}</span>
                      </>
                    )}
                    {currentView === 'twoColumn' && (
                      <>
                        <span className="text-grey-400 dark:text-grey-500">›</span>
                        <span className="text-grey-600 dark:text-grey-400">{t('navigation.advancedSearch')}</span>
                      </>
                    )}
                    {currentView === 'chat' && (
                      <>
                        <span className="text-grey-400 dark:text-grey-500">›</span>
                        <span className="text-grey-600 dark:text-grey-400">{t('navigation.conversation')}</span>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Content */}
              <div className="flex-1 overflow-hidden flex flex-row min-h-0">
                {/* Main Content Area */}
                <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                  {renderContent()}
                </div>
              </div>

              {/* Uploaded Files Display */}
              {uploadedFiles.length > 0 && (
                <div className="p-2 border-t border-grey-200 dark:border-grey-700 bg-grey-50 dark:bg-grey-800 transition-colors duration-300">
                  <div className="text-xs font-medium text-grey-700 dark:text-grey-300 mb-1">
                    {t('aiAgent.uploadedFiles')}:
                  </div>
                  <div className="space-y-1">
                    {uploadedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-white dark:bg-grey-700 p-1 rounded border border-grey-200 dark:border-grey-600 text-xs transition-colors duration-300">
                        <div className="flex items-center space-x-1">
                          <FileText size={12} className="text-grey-500 dark:text-grey-400" />
                          <span className="text-grey-700 dark:text-grey-300">{file.name}</span>
                          <span className="text-grey-500 dark:text-grey-400">
                            ({(file.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <button
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Area - Now outside of renderContent for persistent display */}
              {!isInLiveChat && (
                <div className="p-2 border-t border-grey-200 dark:border-grey-700 transition-colors duration-300 mt-auto">
                {/* Quick Actions - Moved above the search bar */}
                <div className="flex flex-wrap gap-1 mb-2">
                  <button
                    onClick={() => handleSendMessage(t('aiAgent.help.problemResolutionPrompt'))}
                    className="text-xs bg-grey-100 dark:bg-grey-800 text-grey-700 dark:text-grey-300 px-2 py-0.5 rounded-full hover:bg-grey-200 dark:hover:bg-grey-700 transition-colors duration-300"
                  >
                    {t('aiAgent.help.problemResolution')}
                  </button>
                  <button
                    onClick={() => handleSendMessage(t('aiAgent.help.faqSearchPrompt'))}
                    className="text-xs bg-grey-100 dark:bg-grey-800 text-grey-700 dark:text-grey-300 px-2 py-0.5 rounded-full hover:bg-grey-200 dark:hover:bg-grey-700 transition-colors duration-300"
                  >
                    {t('aiAgent.help.faqSearch')}
                  </button>
                  <button
                    onClick={() => setCurrentView('keywords')}
                    className="text-xs bg-digital-orange-1/10 text-digital-orange-1 px-2 py-0.5 rounded-full hover:bg-digital-orange-1/20 transition-colors duration-300"
                  >
                    {t('aiAgent.exploreSolutions')}
                  </button>
                </div>

                {/* Nouvelle barre de recherche intégrée avec les icônes */}
                <div className="flex items-center space-x-1">
                  <div className="flex-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                      <Search size={14} className="text-grey-400 dark:text-grey-500" />
                    </div>
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                      placeholder={isLoading ? t('aiAgent.voiceProcessingPlaceholder') : t('aiAgent.placeholder')}
                      disabled={isLoading || isVoiceMode || isFileMode}
                      className="w-full pl-7 pr-24 py-1.5 border border-grey-300 dark:border-grey-600 rounded-lg focus:ring-1 focus:ring-digital-orange-1 focus:border-digital-orange-1 disabled:bg-grey-100 dark:disabled:bg-grey-700 text-sm bg-white dark:bg-grey-800 text-grey-900 dark:text-grey-100 transition-colors duration-300"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center">
                      <div className="flex border-l border-grey-300 dark:border-grey-600 pl-1 pr-2">
                        <button
                          onClick={() => setInputMode('text')}
                          className={`p-1 rounded-full ${activeInputMode === 'text' ? 'text-digital-orange-1' : 'text-grey-400 dark:text-grey-500 hover:text-grey-600 dark:hover:text-grey-400'} transition-colors duration-300`}
                          title={t('aiAgent.textMode')}
                        >
                          <Keyboard size={14} />
                        </button>
                        <button
                          onClick={() => setInputMode('voice')}
                          className={`p-1 rounded-full ${activeInputMode === 'voice' ? 'text-digital-orange-1' : 'text-grey-400 dark:text-grey-500 hover:text-grey-600 dark:hover:text-grey-400'} transition-colors duration-300`}
                          title={t('aiAgent.voiceMode')}
                        >
                          <Mic size={14} />
                        </button>
                        <button
                          onClick={() => setInputMode('file')}
                          className={`p-1 rounded-full ${activeInputMode === 'file' ? 'text-digital-orange-1' : 'text-grey-400 dark:text-grey-500 hover:text-grey-600 dark:hover:text-grey-400'} transition-colors duration-300`}
                          title={t('aiAgent.fileMode')}
                        >
                          <FileUp size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={isLoading || (activeInputMode === 'text' && !inputText.trim() && uploadedFiles.length === 0)}
                    className="bg-digital-orange-1 text-white p-1.5 rounded-lg hover:bg-digital-orange-2 disabled:bg-grey-300 dark:disabled:bg-grey-700 disabled:cursor-not-allowed transition-colors duration-300"
                    aria-label={t('aiAgent.send')}
                  >
                    <Send size={16} />
                  </button>
                </div>

                {/* Voice Mode */}
                {isVoiceMode && (
                  <div className="text-center mt-2">
                    {isRecording ? (
                      <div>
                        <div className="text-xs text-grey-600 dark:text-grey-400 mb-1 transition-colors duration-300">
                          {t('aiAgent.recording')}
                        </div>
                        <button
                          onClick={stopRecording}
                          className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors duration-300"
                        >
                          <MicOff size={16} />
                        </button>
                        <div className="text-xs text-grey-600 dark:text-grey-400 mt-1 transition-colors duration-300">
                          {t('aiAgent.stopAndSend')}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <button
                          onClick={startRecording}
                          className="bg-digital-orange-1 text-white p-2 rounded-full hover:bg-digital-orange-2 transition-colors duration-300"
                        >
                          <Mic size={16} />
                        </button>
                        <div className="text-xs text-grey-600 dark:text-grey-400 mt-1 transition-colors duration-300">
                          {t('aiAgent.startRecording')}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* File Mode */}
                {isFileMode && (
                  <div className="text-center mt-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      accept=".txt,.pdf,.doc,.docx,.jpg,.jpeg,.png"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-digital-orange-1 text-white p-2 rounded-full hover:bg-digital-orange-2 transition-colors duration-300"
                    >
                      <Upload size={16} />
                    </button>
                    <div className="text-xs text-grey-600 dark:text-grey-400 mt-1 transition-colors duration-300">
                      {t('aiAgent.uploadFile')}
                    </div>
                  </div>
                )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Recommendations Modal */}
      <RecommendationsModal
        isOpen={showRecommendationsModal}
        onClose={() => setShowRecommendationsModal(false)}
        insights={userInsights || localUserInsights}
        isLoading={isLoadingInsights}
        onProductClick={handleProductRecommendationClick}
        currentUserId={userId}
        onUserIdChange={onUserIdChange || (() => {})}
      />

      {/* Expert Advisor Modal */}
      <ExpertAdvisorModal 
        isOpen={showExpertModal}
        onClose={() => setShowExpertModal(false)}
      />

      {/* Chat Request Modal */}
      {showChatRequestModal && incomingChatRequest && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-[70] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-grey-900 rounded-xl max-w-md w-full p-6 shadow-2xl transition-colors duration-300">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle size={32} className="text-digital-orange-1" />
              </div>
              <h3 className="text-xl font-semibold text-grey-900 dark:text-grey-100 mb-2">
                Demande de Chat en Direct
              </h3>
              <p className="text-grey-600 dark:text-grey-400">
                Un responsable commercial Orange Business essaie de vous parler
              </p>
            </div>

            {/* Agent Info */}
            <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-digital-orange-1 rounded-full flex items-center justify-center">
                  <MessageCircle size={20} className="text-white" />
                </div>
                <div>
                  <p className="font-medium text-grey-900 dark:text-grey-100">
                    Conseiller Orange Business
                  </p>
                  <p className="text-sm text-grey-600 dark:text-grey-400">
                    Agent ID: {incomingChatRequest.agent_user_id}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              <button
                onClick={handleAcceptChat}
                className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
              >
                <MessageCircle size={18} />
                <span>Accepter</span>
              </button>
              <button
                onClick={handleRefuseChat}
                className="flex-1 bg-grey-300 dark:bg-grey-700 text-grey-700 dark:text-grey-300 px-4 py-3 rounded-lg font-medium hover:bg-grey-400 dark:hover:bg-grey-600 transition-colors"
              >
                Refuser
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Chat Interface */}
      {isInLiveChat && activeLiveChatSession && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="w-96 h-[500px] bg-white dark:bg-grey-900 rounded-xl shadow-2xl border border-grey-200 dark:border-grey-700 overflow-hidden">
            <LiveChatComponent
              session={activeLiveChatSession}
              currentUserId={userId}
              userRole="user"
              onEndChat={handleUserLiveChatEnded}
            />
          </div>
        </div>
      )}
    </>
  );
}