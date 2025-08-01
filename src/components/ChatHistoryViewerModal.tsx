import React, { useState, useEffect, useRef } from 'react';
import { X, Search, MessageSquare, User, Bot, Loader2, FileText, Download, RefreshCw, ShoppingCart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { chatMessagesService } from '../services/supabaseClient';
import { geminiService } from '../services/geminiService';
import { getProductById } from '../data/products';
import AddToCartButton from './AddToCartButton';

interface ChatHistoryViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id?: string;
  user_id: string;
  message: string;
  response: string;
  language: string;
  created_at?: string;
}

interface SuggestedProduct {
  id: string;
  title: string;
  description: string;
  confidence: number; // 0-100
}

export default function ChatHistoryViewerModal({ isOpen, onClose }: ChatHistoryViewerModalProps) {
  const { t } = useTranslation();
  const [userId, setUserId] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [summary, setSummary] = useState<string>('');
  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);
  const [suggestedProducts, setSuggestedProducts] = useState<SuggestedProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [recentUserIds, setRecentUserIds] = useState<string[]>([]);
  const modalRef = useRef<HTMLDivElement>(null);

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

  // Load recent user IDs from localStorage on mount
  useEffect(() => {
    const savedUserIds = localStorage.getItem('recent_user_ids');
    if (savedUserIds) {
      try {
        setRecentUserIds(JSON.parse(savedUserIds));
      } catch (error) {
        console.error('Error parsing recent user IDs:', error);
      }
    }
  }, []);

  // Save recent user IDs to localStorage when they change
  useEffect(() => {
    if (recentUserIds.length > 0) {
      localStorage.setItem('recent_user_ids', JSON.stringify(recentUserIds));
    }
  }, [recentUserIds]);

  // Add current user ID to recent list
  const addToRecentUserIds = (id: string) => {
    if (!id) return;
    
    // Remove the ID if it already exists (to move it to the front)
    const filteredIds = recentUserIds.filter(uid => uid !== id);
    
    // Add the ID to the front of the array
    const newRecentIds = [id, ...filteredIds].slice(0, 5); // Keep only the 5 most recent
    setRecentUserIds(newRecentIds);
  };

  const fetchChatHistory = async () => {
    if (!userId.trim()) {
      setError('Veuillez entrer un identifiant utilisateur');
      return;
    }

    setIsLoading(true);
    setError(null);
    setChatHistory([]);
    setSummary('');
    setSuggestedProducts([]);

    try {
      const history = await chatMessagesService.getChatHistory(userId);
      
      if (history.length === 0) {
        setError('Aucun historique trouvé pour cet utilisateur');
        setIsLoading(false);
        return;
      }
      
      // Sort by created_at
      const sortedHistory = [...history].sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateA - dateB;
      });
      
      setChatHistory(sortedHistory);
      addToRecentUserIds(userId);
      
      // Generate summary after loading history
      generateSummary(sortedHistory);
    } catch (error) {
      console.error('Error fetching chat history:', error);
      setError('Erreur lors de la récupération de l\'historique');
    } finally {
      setIsLoading(false);
    }
  };

  const generateSummary = async (history: ChatMessage[]) => {
    if (history.length === 0) return;
    
    setIsSummarizing(true);
    
    try {
      // Prepare the conversation history for summarization
      const conversationText = history.map((msg, index) => {
        const date = msg.created_at ? new Date(msg.created_at).toLocaleString() : 'Date inconnue';
        return `Message ${index + 1} (${date}):\nUtilisateur: ${msg.message}\nAssistant: ${msg.response}\n`;
      }).join('\n---\n\n');
      
      // Prompt for summarization
      const prompt = `
Voici l'historique des conversations d'un utilisateur avec notre assistant IA. Analyse cet historique et génère:

1. Un résumé concis (max 200 mots) qui identifie:
   - Les principaux sujets et intérêts de l'utilisateur
   - Les problèmes ou besoins exprimés
   - Le niveau de connaissance technique apparent
   - Les intentions d'achat ou projets mentionnés

2. Une liste de 3 à 5 produits Orange Business qui pourraient l'intéresser, parmi:
   - Live Intelligence (IA générative)
   - Evolution Platform (infrastructure réseau)
   - Flexible SD-Branch (réseau d'entreprise)
   - Workplace Together (collaboration)
   - Internet Platinum (connectivité)
   - Cloud Infrastructures (cloud)
   - Security Anticipate (cybersécurité proactive)
   - Security Detect & Respond (cybersécurité réactive)
   - Professional Services (services professionnels)

Pour chaque produit suggéré, indique un score de confiance entre 1 et 100.

Format de sortie:
===RÉSUMÉ===
[Ton résumé ici]

===PRODUITS RECOMMANDÉS===
1. [Nom du produit] - [Score de confiance]/100 - [Raison en une phrase]
2. [Nom du produit] - [Score de confiance]/100 - [Raison en une phrase]
...

Historique des conversations:
${conversationText}
`;

      const response = await geminiService.generateResponse(prompt, 'fr');
      
      // Parse the response to extract summary and product recommendations
      const summaryMatch = response.match(/===RÉSUMÉ===\s*([\s\S]*?)(?:===PRODUITS RECOMMANDÉS===|$)/);
      const productsMatch = response.match(/===PRODUITS RECOMMANDÉS===\s*([\s\S]*?)(?:$)/);
      
      if (summaryMatch && summaryMatch[1]) {
        setSummary(summaryMatch[1].trim());
      }
      
      if (productsMatch && productsMatch[1]) {
        const productLines = productsMatch[1].trim().split('\n');
        const productRegex = /(\d+)\.\s+([^-]+)\s*-\s*(\d+)\/100\s*-\s*(.*)/;
        
        const parsedProducts: SuggestedProduct[] = [];
        
        for (const line of productLines) {
          const match = line.match(productRegex);
          if (match) {
            const productName = match[2].trim();
            const confidence = parseInt(match[3], 10);
            const reason = match[4].trim();
            
            // Find the product ID based on the name
            let productId = '';
            if (productName.includes('Live Intelligence')) productId = 'live-intelligence';
            else if (productName.includes('Evolution Platform')) productId = 'evolution-platform';
            else if (productName.includes('Flexible SD-Branch')) productId = 'flexible-sd-branch';
            else if (productName.includes('Workplace Together')) productId = 'workplace-together-webex';
            else if (productName.includes('Internet Platinum')) productId = 'internet-platinum';
            else if (productName.includes('Cloud Infrastructures')) productId = 'cloud-infrastructures';
            else if (productName.includes('Security Anticipate')) productId = 'security-anticipate';
            else if (productName.includes('Security Detect')) productId = 'security-detect-respond';
            else if (productName.includes('Professional Services')) productId = 'professional-services';
            
            if (productId) {
              const product = getProductById(productId);
              if (product) {
                parsedProducts.push({
                  id: productId,
                  title: product.title,
                  description: reason || product.description,
                  confidence
                });
              }
            }
          }
        }
        
        // Sort by confidence score (descending)
        parsedProducts.sort((a, b) => b.confidence - a.confidence);
        setSuggestedProducts(parsedProducts);
      }
    } catch (error) {
      console.error('Error generating summary:', error);
      setSummary('Impossible de générer un résumé pour cet historique de conversation.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleUserIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserId(e.target.value);
  };

  const handleSelectRecentUserId = (id: string) => {
    setUserId(id);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Date inconnue';
    
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } catch (error) {
      return 'Date invalide';
    }
  };

  const exportChatHistory = () => {
    if (chatHistory.length === 0) return;
    
    const historyText = chatHistory.map((msg, index) => {
      const date = formatDate(msg.created_at);
      return `Message ${index + 1} (${date}):\nUtilisateur: ${msg.message}\nAssistant: ${msg.response}\n`;
    }).join('\n---\n\n');
    
    const summaryText = summary ? `\n\n===RÉSUMÉ===\n${summary}` : '';
    const productsText = suggestedProducts.length > 0 
      ? `\n\n===PRODUITS RECOMMANDÉS===\n${suggestedProducts.map((p, i) => 
          `${i+1}. ${p.title} - ${p.confidence}/100 - ${p.description}`
        ).join('\n')}`
      : '';
    
    const fullText = `HISTORIQUE DE CONVERSATION - UTILISATEUR ${userId}\nExporté le ${new Date().toLocaleString('fr-FR')}\n\n${historyText}${summaryText}${productsText}`;
    
    const blob = new Blob([fullText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historique-${userId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div ref={modalRef} className="bg-white dark:bg-grey-900 rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col transition-colors duration-300">
        {/* Header */}
        <div className="bg-white dark:bg-grey-900 text-grey-900 dark:text-grey-100 p-6 flex items-center justify-between border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
          <div>
            <h2 className="text-xl font-bold">Historique des conversations</h2>
            <p className="text-grey-600 dark:text-grey-400 text-sm transition-colors duration-300">
              Visualisez l'historique des conversations d'un utilisateur
            </p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-grey-100 dark:hover:bg-grey-800 p-2 rounded-full transition-colors text-grey-600 dark:text-grey-400"
          >
            <X size={24} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 border-b border-grey-200 dark:border-grey-700 transition-colors duration-300">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-grey-400" />
              </div>
              <input
                type="text"
                value={userId}
                onChange={handleUserIdChange}
                placeholder="Entrez l'identifiant utilisateur"
                className="w-full pl-10 pr-4 py-2 border border-grey-300 dark:border-grey-600 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-white dark:bg-grey-800 text-grey-900 dark:text-grey-100 transition-colors duration-300"
              />
            </div>
            <button
              onClick={fetchChatHistory}
              disabled={isLoading || !userId.trim()}
              className="bg-digital-orange-1 text-white px-4 py-2 rounded-lg hover:bg-digital-orange-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  Chargement...
                </>
              ) : (
                <>
                  <Search size={18} className="mr-2" />
                  Rechercher
                </>
              )}
            </button>
          </div>

          {/* Recent User IDs */}
          {recentUserIds.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-grey-600 dark:text-grey-400 mb-2">Recherches récentes :</p>
              <div className="flex flex-wrap gap-2">
                {recentUserIds.map((id) => (
                  <button
                    key={id}
                    onClick={() => handleSelectRecentUserId(id)}
                    className="px-3 py-1 bg-grey-100 dark:bg-grey-800 text-grey-700 dark:text-grey-300 rounded-full text-sm hover:bg-grey-200 dark:hover:bg-grey-700 transition-colors"
                  >
                    {id}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded-lg text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {chatHistory.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 lg:gap-6 h-full">
              {/* Chat History - Left Column */}
              <div className="col-span-2 overflow-y-auto border-b lg:border-b-0 lg:border-r border-grey-200 dark:border-grey-700">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-grey-900 dark:text-grey-100 flex items-center">
                      <MessageSquare size={18} className="mr-2" />
                      Historique ({chatHistory.length} messages)
                    </h3>
                    <button
                      onClick={exportChatHistory}
                      className="text-digital-orange-1 hover:text-digital-orange-2 flex items-center text-sm"
                      title="Exporter l'historique"
                    >
                      <Download size={16} className="mr-1" />
                      Exporter
                    </button>
                  </div>
                  
                  <div className="space-y-6">
                    {chatHistory.map((message, index) => (
                      <div key={index} className="border border-grey-200 dark:border-grey-700 rounded-lg overflow-hidden">
                        <div className="bg-grey-50 dark:bg-grey-800 px-4 py-2 text-xs text-grey-500 dark:text-grey-400 flex justify-between">
                          <span>Message #{index + 1}</span>
                          <span>{formatDate(message.created_at)}</span>
                        </div>
                        
                        {/* User message */}
                        <div className="p-4 border-b border-grey-200 dark:border-grey-700">
                          <div className="flex items-start">
                            <div className="w-8 h-8 bg-grey-200 dark:bg-grey-700 rounded-full flex items-center justify-center flex-shrink-0 mr-3">
                              <User size={16} className="text-grey-600 dark:text-grey-400" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-grey-900 dark:text-grey-100 mb-1">Utilisateur</div>
                              <p className="text-grey-700 dark:text-grey-300 whitespace-pre-wrap">{message.message}</p>
                            </div>
                          </div>
                        </div>
                        
                        {/* Assistant response */}
                        <div className="p-4">
                          <div className="flex items-start">
                            <div className="w-8 h-8 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-full flex items-center justify-center flex-shrink-0 mr-3">
                              <Bot size={16} className="text-digital-orange-1" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-grey-900 dark:text-grey-100 mb-1">Assistant</div>
                              <p className="text-grey-700 dark:text-grey-300 whitespace-pre-wrap">{message.response}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Summary and Recommendations - Right Column */}
              <div className="col-span-1 overflow-y-auto">
                <div className="p-6">
                  {/* Summary Section */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-grey-900 dark:text-grey-100 flex items-center">
                        <FileText size={18} className="mr-2" />
                        Résumé des interactions
                      </h3>
                      {isSummarizing ? (
                        <div className="flex items-center text-grey-500 dark:text-grey-400 text-sm">
                          <Loader2 size={14} className="animate-spin mr-1" />
                          Analyse en cours...
                        </div>
                      ) : (
                        <button
                          onClick={() => generateSummary(chatHistory)}
                          className="text-digital-orange-1 hover:text-digital-orange-2 flex items-center text-sm"
                          title="Régénérer le résumé"
                        >
                          <RefreshCw size={14} className="mr-1" />
                          Régénérer
                        </button>
                      )}
                    </div>
                    
                    {isSummarizing ? (
                      <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 flex items-center justify-center h-40">
                        <div className="text-center">
                          <Loader2 size={24} className="animate-spin mx-auto mb-2 text-digital-orange-1" />
                          <p className="text-grey-600 dark:text-grey-400">Analyse de l'historique de conversation...</p>
                        </div>
                      </div>
                    ) : summary ? (
                      <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4">
                        <p className="text-grey-700 dark:text-grey-300 whitespace-pre-wrap">{summary}</p>
                      </div>
                    ) : (
                      <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 text-center text-grey-500 dark:text-grey-400">
                        Aucun résumé disponible
                      </div>
                    )}
                  </div>
                  
                  {/* Product Recommendations */}
                  <div>
                    <h3 className="font-semibold text-grey-900 dark:text-grey-100 flex items-center mb-4">
                      <ShoppingCart size={18} className="mr-2" />
                      Produits recommandés
                    </h3>
                    
                    {suggestedProducts.length > 0 ? (
                      <div className="space-y-4">
                        {suggestedProducts.map((product) => {
                          const fullProduct = getProductById(product.id);
                          return (
                            <div key={product.id} className="bg-white dark:bg-grey-800 border border-grey-200 dark:border-grey-700 rounded-lg p-4">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-grey-900 dark:text-grey-100">{product.title}</h4>
                                <div className="bg-digital-orange-1/10 text-digital-orange-1 px-2 py-0.5 rounded-full text-xs font-medium">
                                  {product.confidence}% de confiance
                                </div>
                              </div>
                              <p className="text-grey-600 dark:text-grey-400 text-sm mb-3">{product.description}</p>
                              {fullProduct && (
                                <AddToCartButton 
                                  product={fullProduct} 
                                  variant="primary"
                                  size="sm"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-grey-50 dark:bg-grey-800 rounded-lg p-4 text-center text-grey-500 dark:text-grey-400">
                        Aucun produit recommandé
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              {isLoading ? (
                <div className="text-center">
                  <Loader2 size={32} className="animate-spin mx-auto mb-4 text-digital-orange-1" />
                  <p className="text-grey-600 dark:text-grey-400">Chargement de l'historique...</p>
                </div>
              ) : (
                <div className="text-center">
                  <MessageSquare size={48} className="mx-auto mb-4 text-grey-300 dark:text-grey-700" />
                  <p className="text-grey-600 dark:text-grey-400">Entrez un identifiant utilisateur pour voir son historique de conversation</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-grey-200 dark:border-grey-700 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-grey-200 dark:bg-grey-800 text-grey-800 dark:text-grey-200 rounded-lg hover:bg-grey-300 dark:hover:bg-grey-700 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}