import { geminiService } from './geminiService';
import { chatMessagesService, supabaseClient } from './supabaseClient';
import { getProductById } from '../data/products';

interface ChatMessage {
  id?: string;
  user_id: string;
  message: string;
  response: string;
  language: string;
  created_at?: string;
}

interface UserInsight {
  summary: string;
  interests: string[];
  needs: string[];
  technicalLevel: 'beginner' | 'intermediate' | 'advanced';
  suggestedProducts: {
    id: string;
    title: string;
    reason: string;
    confidence: number; // 0-100
  }[];
  personaType?: string;
  personaConfidence?: number;
}

interface StoredUserInsight {
  id?: string;
  user_id: string;
  summary: string;
  interests: string[];
  needs: string[];
  technical_level: 'beginner' | 'intermediate' | 'advanced';
  suggested_products: any;
  persona_type?: string;
  persona_confidence?: number;
  last_conversation_count: number;
  language: string;
  created_at?: string;
  updated_at?: string;
}

class UserInsightsService {
  async getUserChatHistory(userId: string): Promise<ChatMessage[]> {
    try {
      const history = await chatMessagesService.getChatHistory(userId);
      
      // Sort by created_at
      return [...history].sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateA - dateB;
      });
    } catch (error) {
      console.error('Error fetching user chat history:', error);
      throw new Error('Failed to fetch user chat history');
    }
  }

  /**
   * FUNCTION: _fetchUserInsights
   * ROLE: Récupère les insights stockés d'un utilisateur depuis la base de données
   * USER VALUE: Évite de régénérer les insights si ils existent déjà
   * USER STORY: As a system, I want to retrieve existing user insights so that I can avoid unnecessary AI processing
   */
  private async _fetchUserInsights(userId: string, targetLanguage: string = 'fr'): Promise<StoredUserInsight | null> {
    if (!supabaseClient) {
      console.warn('Supabase not available, cannot fetch stored insights');
      return null;
    }

    try {
      const { data, error } = await supabaseClient
        .from('user_insights')
        .select('*')
        .eq('user_id', userId)
        .eq('language', targetLanguage)
        .maybeSingle();

      if (error) {
        console.error('Error fetching user insights:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in _fetchUserInsights:', error);
      return null;
    }
  }

  /**
   * FUNCTION: _saveUserInsights
   * ROLE: Sauvegarde ou met à jour les insights d'un utilisateur dans la base de données
   * USER VALUE: Persiste les insights pour éviter les régénérations inutiles
   * USER STORY: As a system, I want to save user insights so that I can reuse them efficiently
   */
  private async _saveUserInsights(userId: string, insights: UserInsight, conversationCount: number, targetLanguage: string = 'fr'): Promise<void> {
    if (!supabaseClient) {
      console.warn('Supabase not available, cannot save insights');
      return;
    }

    try {
      const insightData: Omit<StoredUserInsight, 'id' | 'created_at' | 'updated_at'> = {
        user_id: userId,
        summary: insights.summary,
        interests: insights.interests,
        needs: insights.needs,
        technical_level: insights.technicalLevel,
        suggested_products: insights.suggestedProducts,
        persona_type: insights.personaType,
        persona_confidence: insights.personaConfidence,
        last_conversation_count: conversationCount,
        language: targetLanguage
      };

      const { error } = await supabaseClient
        .from('user_insights')
        .upsert(insightData, {
          onConflict: 'user_id'
        });

      if (error) {
        console.error('Error saving user insights:', error);
        throw error;
      }

      console.log(`Successfully saved insights for user ${userId} in language ${targetLanguage}`);
    } catch (error) {
      console.error('Error in _saveUserInsights:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: _shouldRegenerateInsights
   * ROLE: Détermine si les insights doivent être régénérés
   * USER VALUE: Optimise les performances en évitant les régénérations inutiles
   * USER STORY: As a system, I want to intelligently decide when to regenerate insights so that I can balance freshness with performance
   */
  private _shouldRegenerateInsights(storedInsights: StoredUserInsight, currentConversationCount: number, currentLanguage: string = 'fr'): boolean {
    // Régénérer si la langue a changé
    if (storedInsights.language !== currentLanguage) {
      console.log(`Regenerating insights: language changed from ${storedInsights.language} to ${currentLanguage}`);
      return true;
    }

    // Régénérer si plus de 5 nouvelles conversations
    const conversationThreshold = 1;
    const newConversations = currentConversationCount - storedInsights.last_conversation_count;
    
    if (newConversations >= conversationThreshold) {
      console.log(`Regenerating insights: ${newConversations} new conversations (threshold: ${conversationThreshold})`);
      return true;
    }

    // Régénérer si les insights sont anciens (plus de 24 heures)
    const ageThreshold = 60 * 60 * 1000; // 1 heure en millisecondes
    const insightAge = Date.now() - new Date(storedInsights.updated_at || storedInsights.created_at || 0).getTime();
    
    if (insightAge > ageThreshold) {
      console.log(`Regenerating insights: insights are ${Math.round(insightAge / (60 * 60 * 1000))} hours old`);
      return true;
    }

    console.log(`Using existing insights: ${newConversations} new conversations, ${Math.round(insightAge / (60 * 60 * 1000))} hours old, language: ${storedInsights.language}`);
    return false;
  }

  /**
   * FUNCTION: _convertStoredToUserInsight
   * ROLE: Convertit les insights stockés au format UserInsight
   * USER VALUE: Assure la compatibilité entre les formats de données
   * USER STORY: As a system, I want to convert stored data to the expected format so that the application works seamlessly
   */
  private _convertStoredToUserInsight(stored: StoredUserInsight): UserInsight {
    return {
      summary: stored.summary,
      interests: stored.interests,
      needs: stored.needs,
      technicalLevel: stored.technical_level,
      suggestedProducts: stored.suggested_products,
      personaType: stored.persona_type,
      personaConfidence: stored.persona_confidence
    };
  }

  async generateUserInsights(userId: string, targetLanguage: string = 'fr'): Promise<UserInsight> {
    try {
      // Récupérer l'historique de conversation pour compter les messages
      const history = await this.getUserChatHistory(userId);
      const currentConversationCount = history.length;
      
      // Vérifier si des insights existent déjà
      const existingInsights = await this._fetchUserInsights(userId, targetLanguage);
      
      if (existingInsights) {
        // Vérifier si nous devons régénérer les insights
        if (!this._shouldRegenerateInsights(existingInsights, currentConversationCount, targetLanguage)) {
          console.log(`Using existing insights for user ${userId} in language ${targetLanguage}`);
          return this._convertStoredToUserInsight(existingInsights);
        }
        console.log(`Regenerating insights for user ${userId} in language ${targetLanguage}`);
      } else {
        console.log(`Generating new insights for user ${userId} in language ${targetLanguage}`);
      }
      
      if (currentConversationCount === 0) {
        // Return default insights for users with no chat history
        return {
          summary: targetLanguage === 'fr' ? 'Nouvel utilisateur sans historique de conversation disponible.' : 'New user with no conversation history available.',
          interests: [],
          needs: [],
          technicalLevel: 'intermediate',
          suggestedProducts: []
        };
      }
      
      // Prepare the conversation history for analysis
      const conversationText = history.map((msg, index) => {
        const date = msg.created_at ? new Date(msg.created_at).toLocaleString() : 'Date inconnue';
        return `Message ${index + 1} (${date}):\nUtilisateur: ${msg.message}\nAssistant: ${msg.response}\n`;
      }).join('\n---\n\n');
      
      // Prompt for analysis
      const prompt = `
Voici l'historique des conversations d'un utilisateur avec notre assistant IA. Analyse cet historique et génère en ${targetLanguage}:

1. Un résumé concis (max 200 mots) qui identifie:
   - Les principaux sujets et intérêts de l'utilisateur
   - Les problèmes ou besoins exprimés
   - Le niveau de connaissance technique apparent
   - Les intentions d'achat ou projets mentionnés

2. OBLIGATOIRE: Une liste de 3 à 5 produits Orange Business qui correspondent VRAIMENT aux besoins exprimés, parmi:
   - Live Intelligence (IA générative)
   - Evolution Platform (infrastructure réseau)
   - Flexible SD-Branch (réseau d'entreprise)
   - Workplace Together (collaboration)
   - Internet Platinum (connectivité)
   - Cloud Infrastructures (cloud)
   - Security Anticipate (cybersécurité proactive)
   - Security Detect & Respond (cybersécurité réactive)
   - Professional Services (services professionnels)

IMPORTANT: Pour chaque produit suggéré, indique un score de confiance entre 50 et 100 (ne suggère que des produits vraiment pertinents).
Assure-toi de suggérer AU MOINS 3 produits avec des scores élevés (70+).

INSTRUCTIONS SPÉCIALES:
- Si l'utilisateur mentionne l'IA, la productivité, l'automatisation → Live Intelligence (score 80-95)
- Si l'utilisateur parle de réseau, infrastructure, connectivité → Evolution Platform ou Flexible SD-Branch (score 75-90)
- Si l'utilisateur évoque la sécurité, protection → Security Anticipate/Detect & Respond (score 75-90)
- Si l'utilisateur parle de collaboration, télétravail → Workplace Together (score 70-85)
- Si l'utilisateur mentionne le cloud, migration → Cloud Infrastructures (score 75-90)
- Pour tout projet complexe → Professional Services (score 60-80)

Format de sortie:
===RÉSUMÉ===
[Ton résumé ici]

===INTÉRÊTS===
- [Intérêt 1]
- [Intérêt 2]
- [Intérêt 3]

===BESOINS===
- [Besoin 1]
- [Besoin 2]

===NIVEAU TECHNIQUE===
[beginner/intermediate/advanced]

===PRODUITS RECOMMANDÉS===
1. [Nom du produit] - [Score de confiance]/100 - [Raison en une phrase]
2. [Nom du produit] - [Score de confiance]/100 - [Raison en une phrase]
...

Historique des conversations:
${conversationText}
`;

      const response = await geminiService.generateResponse(prompt, targetLanguage);
      
      // Parse the response to extract insights
      const summaryMatch = response.match(/===RÉSUMÉ===\s*([\s\S]*?)(?:===INTÉRÊTS===|$)/);
      const interestsMatch = response.match(/===INTÉRÊTS===\s*([\s\S]*?)(?:===BESOINS===|$)/);
      const needsMatch = response.match(/===BESOINS===\s*([\s\S]*?)(?:===NIVEAU TECHNIQUE===|$)/);
      const levelMatch = response.match(/===NIVEAU TECHNIQUE===\s*([\s\S]*?)(?:===PRODUITS RECOMMANDÉS===|$)/);
      const productsMatch = response.match(/===PRODUITS RECOMMANDÉS===\s*([\s\S]*?)(?:$)/);
      
      // Default values
      const insight: UserInsight = {
        summary: 'Aucun résumé disponible.',
        interests: [],
        needs: [],
        technicalLevel: 'intermediate',
        suggestedProducts: []
      };
      
      // Extract summary
      if (summaryMatch && summaryMatch[1]) {
        insight.summary = summaryMatch[1].trim();
      }
      
      // Extract interests
      if (interestsMatch && interestsMatch[1]) {
        insight.interests = interestsMatch[1]
          .trim()
          .split('\n')
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(Boolean);
      }
      
      // Extract needs
      if (needsMatch && needsMatch[1]) {
        insight.needs = needsMatch[1]
          .trim()
          .split('\n')
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(Boolean);
      }
      
      // Extract technical level
      if (levelMatch && levelMatch[1]) {
        const level = levelMatch[1].trim().toLowerCase();
        if (['beginner', 'intermediate', 'advanced'].includes(level)) {
          insight.technicalLevel = level as 'beginner' | 'intermediate' | 'advanced';
        }
      }
      
      // Extract product recommendations
      if (productsMatch && productsMatch[1]) {
        const productLines = productsMatch[1].trim().split('\n');
        const productRegex = /(\d+)\.\s+([^-]+)\s*-\s*(\d+)\/100\s*-\s*(.*)/;
        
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
                insight.suggestedProducts.push({
                  id: productId,
                  title: product.title,
                  reason: reason,
                  confidence
                });
              }
            }
          }
        }
        
        // Sort by confidence score (descending)
        insight.suggestedProducts.sort((a, b) => b.confidence - a.confidence);
      }
      
      // Essayer de détecter le persona basé sur les intérêts et besoins
      const detectedPersona = this._detectPersonaFromInsights(insight);
      if (detectedPersona) {
        insight.personaType = detectedPersona.type;
        insight.personaConfidence = detectedPersona.confidence;
      }

      // Sauvegarder les insights dans la base de données
      try {
        await this._saveUserInsights(userId, insight, currentConversationCount, targetLanguage);
      } catch (saveError) {
        console.warn('Failed to save insights, but continuing with generated insights:', saveError);
      }

      return insight;
    } catch (error) {
      console.error('Error generating user insights:', error);
      throw error;
    }
  }

  /**
   * FUNCTION: _detectPersonaFromInsights
   * ROLE: Détecte le persona probable basé sur les intérêts et besoins
   * USER VALUE: Enrichit automatiquement le profil utilisateur avec un persona
   * USER STORY: As a sales agent, I want to know the user's persona so that I can tailor my approach
   */
  private _detectPersonaFromInsights(insights: UserInsight): { type: string; confidence: number } | null {
    const allText = [...insights.interests, ...insights.needs, insights.summary].join(' ').toLowerCase();
    
    const personaKeywords = {
      'ceo': ['stratégie', 'transformation', 'digitale', 'compétitivité', 'innovation', 'roi', 'business'],
      'cto': ['technique', 'architecture', 'infrastructure', 'développement', 'api', 'intégration', 'scalabilité'],
      'coo': ['opérations', 'processus', 'efficacité', 'automatisation', 'collaboration', 'gestion'],
      'cfo': ['coût', 'budget', 'financement', 'économie', 'rentabilité', 'finops'],
      'ciso': ['sécurité', 'cybersécurité', 'protection', 'conformité', 'rgpd', 'risque'],
      'data-leader': ['données', 'analytics', 'intelligence', 'artificielle', 'machine learning', 'data'],
      'ai-manager': ['ia', 'intelligence artificielle', 'llm', 'génératif', 'automatisation'],
      'telecom-manager': ['réseau', 'connectivité', 'télécom', 'wan', 'infrastructure réseau']
    };

    let bestMatch = { type: '', confidence: 0 };

    for (const [persona, keywords] of Object.entries(personaKeywords)) {
      let matches = 0;
      for (const keyword of keywords) {
        if (allText.includes(keyword)) {
          matches++;
        }
      }
      
      const confidence = Math.min(90, (matches / keywords.length) * 100);
      if (confidence > bestMatch.confidence && confidence > 30) {
        bestMatch = { type: persona, confidence: Math.round(confidence) };
      }
    }

    return bestMatch.confidence > 0 ? bestMatch : null;
  }

  /**
   * FUNCTION: getUserInsightsFromDatabase
   * ROLE: Récupère directement les insights depuis la base de données sans génération
   * USER VALUE: Accès rapide aux insights existants pour les dashboards
   * USER STORY: As a dashboard user, I want to quickly access user insights so that I can understand user profiles
   */
  async getUserInsightsFromDatabase(userId: string, targetLanguage: string = 'fr'): Promise<UserInsight | null> {
    try {
      const storedInsights = await this._fetchUserInsights(userId, targetLanguage);
      if (storedInsights) {
        return this._convertStoredToUserInsight(storedInsights);
      }
      return null;
    } catch (error) {
      console.error('Error getting user insights from database:', error);
      return null;
    }
  }

  /**
   * FUNCTION: refreshUserInsights
   * ROLE: Force la régénération des insights pour un utilisateur
   * USER VALUE: Permet de mettre à jour manuellement les insights
   * USER STORY: As an admin, I want to refresh user insights so that I can ensure they are up to date
   */
  async refreshUserInsights(userId: string, targetLanguage: string = 'fr'): Promise<UserInsight> {
    try {
      // Supprimer les insights existants pour forcer la régénération
      if (supabaseClient) {
        await supabaseClient
          .from('user_insights')
          .delete()
          .eq('user_id', userId)
          .eq('language', targetLanguage);
      }
      
      // Générer de nouveaux insights
      return await this.generateUserInsights(userId, targetLanguage);
    } catch (error) {
      console.error('Error refreshing user insights:', error);
      throw error;
    }
  }
}

export const userInsightsService = new UserInsightsService();