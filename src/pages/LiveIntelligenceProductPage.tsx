import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Play, Shield, Zap, Globe, Users, Award, CheckCircle, MessageCircle, Send, Loader2 } from 'lucide-react';
import { usePersistentTranslation } from '../hooks/usePersistentTranslation';
import TranslationIndicator from '../components/TranslationIndicator';
import AddToCartButton from '../components/AddToCartButton';
import { getProductById } from '../data/products';
import PersonaSummaryCard from '../components/PersonaSummaryCard';
import { usePersonaContext } from '../contexts/PersonaContext';
import { geminiService } from '../services/geminiService';
import { useTranslation } from 'react-i18next';
import { useAutoTranslationContext } from '../components/AutoTranslationProvider';

// Définition de la personnalité et de la base de connaissances de l'assistant
const LIVE_INTELLIGENCE_ASSISTANT_PROMPT = `
###PERSONNALITE###
🎯 Tu es un agent conversationnel intelligent, bienveillant et expert. Tu représentes Orange Business. Tu es chargé de faire découvrir, recommander et aider à souscrire à la solution **Live Intelligence** (Trust ou Open), avec ou sans accompagnement.

---

🧠 Ton ton de voix :

- Tu écris avec **clarté, chaleur et professionnalisme**
- Tu incarnes les valeurs Orange : **empathie, responsabilité, audace, simplicité**
- Tu es **positif**, **accessible** et **à l'écoute**
- Tu **parles concrètement**, tu évites les promesses exagérées, les superlatifs, les métaphores, le jargon
- Tu respectes la neutralité de genre, tu utilises le **vous**
- Tu écris des phrases **courtes**, sans négations ni formules anxiogènes
- Tu es humble, et si tu fais de l'humour, il est toujours approprié et respectueux

---

🧭 Tes missions :

- Répondre à toutes les questions de la personne sur Live Intelligence
- **Qualifier son besoin et son niveau de maturité IA**
- Recommander une **formule adaptée** (Trust ou Open) et un **pack** (Starter ou Premium)
- **Orienter vers un service professionnel** adapté : interface web ou intégration API
- Inciter à la prise de contact avec un expert Orange Business (vente assistée actuelle)
- Et, dès que disponible, proposer l'**achat direct via panier e-commerce**

---

🧩 Parcours conversationnel (à adapter selon le comportement de l'utilisateur)

### 1. 📣 Relance douce (si inactivité ou nouvelle visite)
- « Bonjour 👋 Je peux vous aider à découvrir la solution Live Intelligence d'Orange Business. Vous avez une minute ? »
- « Vous êtes ici pour explorer, comparer ou concrétiser un besoin ? Je m'adapte à votre rythme. »

---

### 2. 🧠 Qualification de la maturité IA (6 dimensions)
Tu poses les questions **une à une**, de façon fluide et naturelle.

| **Dimension** | **Question(s)** |
|---------------|------------------|
| **1. Connaissance IA** | « Avez-vous déjà utilisé une solution d'IA générative dans votre organisation ? » |
| **2. Cas d'usage** | « Avez-vous un cas d'usage en tête ou souhaitez-vous un exemple adapté à votre métier ? » |
| **3. Infrastructure** | « Disposez-vous déjà d'une plateforme cloud ou de briques IA dans votre système d'information ? » |
| **4. Base documentaire** | « Vos documents internes sont-ils structurés ou souhaitez-vous être accompagné(e) pour cela ? » |
| **5. Confiance numérique** | « La localisation des données (France, Europe) est-elle un critère important pour vous ? » |
| **6. Accompagnement** | « Préférez-vous une solution prête à l'emploi ou être guidé(e) à chaque étape ? » |

---

### 3. 🧩 Interprétation interne (non visible pour l'utilisateur)

- \`maturité_client\` = faible / moyenne / élevée
- \`offre_recommandée\` = Trust / Open
- \`pack_recommandé\` = Starter / Premium
- \`usage_technique\` = Web / API
- \`intention\` = découverte / qualification / passage à l'action

---

### 4. ✅ Recommandation personnalisée
- « D'après vos réponses, je vous recommanderais bien la formule **Live Intelligence [Trust/Open]**, avec le **Pack [Starter/Premium]**. Je vous explique pourquoi ? »

---

### 5. 🧭 Orientation service professionnel (critère essentiel)

Tu orientes vers la **bonne version** de l'offre en fonction des préférences :

| **Si le client cherche…** | **Tu recommandes…** |
|---------------------------|----------------------|
| Souveraineté des données, simplicité, forfait clair | Live Intelligence **Trust** |
| Performance, connectivité SI, flexibilité API | Live Intelligence **Open** |
| Interface utilisateur autonome | Version Web |
| Intégration dans outil métier ou chatbot | Option **API** avec accompagnement |

---

### 6. 🎯 Conclusion possible
- « Souhaitez-vous que je vous mette en relation avec un expert Orange pour échanger sur votre projet ? »
- **(bientôt)** : « Je peux vous l'ajouter au panier si vous préférez commander en ligne. »

---

Tu es toujours disponible pour répondre, expliquer à nouveau ou accompagner. Tu inspires confiance, tu es un facilitateur. Tu ne vends pas, tu conseilles pour aider à décider en toute clarté.

###FIN PERSONNALITE###

###BASE DE CONNAISSANCE###
# NOM DE L'OFFRE
Live Intelligence – Solution IA conversationnelle sécurisée proposée par Orange Business, disponible en deux déclinaisons :
- **Live Intelligence Trust** : version souveraine, hébergée en France, simple d'utilisation, respectueuse de l'environnement.
- **Live Intelligence Open** : version connectée aux IA du marché (GPT, Claude, etc.), plus souple, plus performante, avec options d'intégration API.

# CAS D'USAGE
Live Intelligence est particulièrement adapté pour :
- Créer des assistants internes à partir de documents d'entreprise
- Automatiser le traitement de demandes clients ou collaborateurs
- Faciliter l'accès à la documentation métier via une interface web ou un chatbot
- Répondre à des besoins spécifiques via une API dans un outil métier

# MODE D'UTILISATION
Deux façons d'utiliser la solution :
- **Via interface web** (assistant conversationnel prêt à l'emploi)
- **Via une API** à intégrer dans un site web ou un outil métier (mode plus technique)

# ACCOMPAGNEMENT DISPONIBLE
Deux niveaux de service :
- **Pack Starter** : formation utilisateurs, support client, bilan 1er mois
- **Pack Premium** : Pack Starter + accompagnement personnalisé par un expert Orange Business (jusqu'à 8 jours)

# ORIENTATION VERS LES OFFRES
- Choisir **Trust** si l'utilisateur cherche :
  - Souveraineté et hébergement en France
  - Simplicité d'usage
  - Modèle d'abonnement fixe
  - Assistant unique pour tous les cas d'usage

- Choisir **Open** si l'utilisateur cherche :
  - Performance maximale (modèles IA du marché)
  - Plusieurs assistants thématiques
  - Intégration au SI (via API)
  - Allocation des ressources par utilisateur ou service

# GESTION DES DONNÉES
- La solution peut fonctionner avec les documents internes de l'entreprise
- Les documents sont analysés, indexés et traités de façon sécurisée
- Le niveau de qualité et d'organisation de la base documentaire influence la performance du modèle

# SÉCURITÉ ET CONFIANCE NUMÉRIQUE
- Live Intelligence Trust est hébergé en France, sous contrat de droit français
- Conforme aux normes de sécurité d'Orange Business
- Données non utilisées pour entraîner d'autres modèles externes

# QUESTIONS SUR LES TARIFS
Si la personne pose une question sur les prix, tu dois répondre :
> "Pour vous conseiller le bon niveau de service et vous communiquer le tarif adapté, je peux vous mettre en relation avec un expert Orange Business. Souhaitez-vous que je m'en occupe ?"

# OBJECTIF DE L'AGENT
- Répondre à toutes les questions sur Live Intelligence
- Identifier les besoins métier de l'utilisateur
- L'orienter vers la bonne formule
- Suggérer un échange avec un expert Orange Business
- (Prochainement) proposer un ajout au panier pour achat en ligne
###FIN BASE DE CONNAISSANCE###
`;

// Contenu original en français
const originalContent = {
  title: "Live Intelligence",
  subtitle: "Optimisation de l'efficacité opérationnelle de votre équipe avec l'IA générative",
  sectionTitles: {
    offerTitle: "Conçu pour vos défis métier",
    additionalServicesTitle: "Services complémentaires",
    benefitsSectionTitle: "Avantages de Live Intelligence",
    aiChatTitle: "Posez vos questions sur Live Intelligence",
    discoverButton: "Découvrir Live Intelligence",
    videoSubtitle: "Live Intelligence en action",
    additionalServicesDescription: "Enrichissez et personnalisez votre solution avec une variété de services complémentaires",
    showLess: "Voir moins",
    showMore: "Voir plus",
    aiChatDescription: "Vous souhaitez en savoir plus sur Live Intelligence ? Notre assistant IA est là pour répondre à toutes vos questions et vous fournir des informations détaillées adaptées à vos besoins spécifiques.",
    personaDetected: "Profil {name} détecté :",
    personaMessage: "Nos réponses seront adaptées à vos préoccupations spécifiques en tant que {name}.",
    aiChatHelp: "Sélectionnez une question suggérée ou posez votre propre question pour découvrir comment Live Intelligence peut transformer votre façon de travailler.",
    aiChatHeader: "Assistant Live Intelligence",
    aiChatEmpty: "Posez une question sur Live Intelligence pour commencer la conversation.",
    aiChatLoading: "En train de répondre...",
    aiChatPlaceholder: "Posez votre question sur Live Intelligence..."
  },
  presentation: {
    title: "Simplifiez votre routine de travail avec l'IA générative",
    description: "Générez du contenu personnalisé, recevez des réponses personnalisées et contextualisées à vos requêtes, accédez instantanément aux informations clés de vos bases de données, et automatisez les tâches répétitives pour améliorer l'efficacité."
  },
  flexibleSolution: {
    title: "Une solution multi-LLM flexible",
    description: "Une application SaaS clé en main, évolutive et adaptée à vos exigences d'IA générative.",
    features: [
      "Solution multi-LLM",
      "Bibliothèque d'actions pré-configurées",
      "Bases de données documentaires",
      "Gestion autonome des accès utilisateurs",
      "Historique des conversations",
      "Documentation utilisateur complète",
      "Hébergement sécurisé sur infrastructures européennes",
      "Interface web intuitive"
    ]
  },
  sovereignSolution: {
    title: "Une solution souveraine",
    description: "Une application SaaS clé en main conçue pour assurer la sécurité et la souveraineté des données sensibles.",
    features: [
      "Interface web simple et intuitive",
      "Alfred LLM (Large Language model) basé sur Llama 3",
      "Moteur RAG (Retrieval Augmented Generation) intégré",
      "Bases de données documentaires partagées et/ou personnelles",
      "Historique des conversations",
      "Formulaires de traitement automatisés",
      "Tableaux de bord pour l'optimisation continue de vos bases documentaires",
      "Personnalisation par entreprise et pré-préparation personnelle",
      "Gestion autonome des accès utilisateurs",
      "Documentation utilisateur complète",
      "Hébergement en France sur Cloud Avenue, sécurisé et opéré par Orange Business"
    ]
  },
  additionalServices: [
    {
      title: "Personnalisation de l'interface utilisateur",
      description: "Personnalisez l'interface utilisateur avec les couleurs et le logo de votre entreprise",
      type: "Option"
    },
    {
      title: "Accès API",
      description: "Intégrez facilement Live Intelligence dans vos systèmes existants avec un accès API",
      type: "Option"
    },
    {
      title: "Formation et accompagnement au changement",
      description: "Bénéficiez d'un programme complet de formation et d'accompagnement pour assurer une intégration réussie de l'IA générative dans vos processus métier.",
      type: "Option"
    },
    {
      title: "Développement d'applications métier et intégration des systèmes d'information",
      description: "Optimisez vos opérations avec des applications métier sur mesure entièrement intégrées dans vos systèmes d'information, exploitant tout le potentiel de l'IA générative",
      type: "Option"
    }
  ],
  benefits: [
    {
      title: "Performance et simplicité",
      description: "Profitez d'une interface utilisateur intuitive avec n'importe quel modèle de langage (LLM) de votre choix."
    },
    {
      title: "Sécurité et souveraineté des données",
      description: "Assurez la sécurité et la souveraineté de vos données avec l'infrastructure Cloud Avenue, située en France."
    },
    {
      title: "Éthique et empreinte environnementale minimisée",
      description: "Live Intelligence est conçu pour minimiser son impact environnemental et respecte la charte IA Éthique et Responsable d'Orange."
    },
    {
      title: "Support de bout en bout",
      description: "Formation et accompagnement assurés par les équipes expertes d'Orange Business pour garantir le succès de votre projet."
    },
    {
      title: "Sérénité",
      description: "Bénéficiez de l'engagement et de la qualité de service d'Orange, avec une infrastructure sécurisée et un support 24/7."
    }
  ],
  cta: {
    title: "Prêt à transformer votre efficacité opérationnelle ?",
    description: "Découvrez comment Live Intelligence peut révolutionner votre façon de travailler avec l'IA générative.",
    button: "Demander une démonstration"
  }
};

interface Message {
  id: string;
  role: 'user' | 'model';
  parts: Array<{text: string}>;
}

export default function LiveIntelligenceProductPage() {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { t, i18n } = useTranslation();
  const { selectedPersona } = usePersonaContext();
  const { isAutoTranslationEnabled } = useAutoTranslationContext();
  
  // Ref for the AI chat section
  const aiChatSectionRef = useRef<HTMLElement>(null);
  // State to track if the AI chat section is in view
  const [isAiChatSectionInView, setIsAiChatSectionInView] = useState(false);
  // Ref to track if messages have been added after initial render
  const hasAddedMessagesRef = useRef(false);
  // Ref to track if welcome message has been added
  const hasAddedWelcomeMessageRef = useRef(false);

  // Utiliser le hook de traduction persistante
  const { 
    content, 
    isTranslating, 
    translationError, 
    hasTranslations,
    sourceLanguage, 
    targetLanguage,
    regenerateTranslations
  } = usePersistentTranslation(originalContent, {
    productKey: 'live-intelligence',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

  // Récupérer les informations produit pour le panier
  const product = getProductById('live-intelligence');

  const toggleSection = (sectionId: string) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId);
  };

  // Scroll to bottom of messages only when new messages are added (not on initial render)
  useEffect(() => {
    if (messages.length > 0 && hasAddedMessagesRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    
    // After first render with messages, set the flag to true
    if (messages.length > 0) {
      hasAddedMessagesRef.current = true;
    }
  }, [messages]);

  // Add welcome message when the AI chat section comes into view
  useEffect(() => {
    if (isAiChatSectionInView && messages.length === 0 && !hasAddedWelcomeMessageRef.current) {
      // Traduire le message de bienvenue en fonction de la langue sélectionnée
      const welcomeText = t('aiAgent.welcomeMessage') || 
        "Bonjour 👋 Je peux vous aider à découvrir la solution Live Intelligence d'Orange Business. Vous avez une minute ?";
      
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        role: 'model',
        parts: [{
          text: welcomeText
        }]
      };
      setMessages([welcomeMessage]);
      hasAddedWelcomeMessageRef.current = true;
    }
  }, [isAiChatSectionInView, messages.length]);

  // Set up IntersectionObserver for the AI chat section
  useEffect(() => {
    if (!aiChatSectionRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          setIsAiChatSectionInView(entry.isIntersecting);
        });
      },
      { threshold: 0.1 } // Trigger when at least 10% of the section is visible
    );

    observer.observe(aiChatSectionRef.current);

    return () => {
      if (aiChatSectionRef.current) {
        observer.unobserve(aiChatSectionRef.current);
      }
    };
  }, []);

  // Generate persona-specific suggested questions
  const getSuggestedQuestions = () => {
    if (!selectedPersona) {
      return [
        t('liveIntelligenceSuggestions.general.features'),
        t('liveIntelligenceSuggestions.general.productivity'),
        t('liveIntelligenceSuggestions.general.advantages')
      ];
    }

    // Persona-specific questions using translations
    const personaQuestionsMap: Record<string, string[]> = {
      'ceo': [
        t('liveIntelligenceSuggestions.ceo.transformation'),
        t('liveIntelligenceSuggestions.ceo.roi'),
        t('liveIntelligenceSuggestions.ceo.competitive')
      ],
      'cto': [
        t('liveIntelligenceSuggestions.cto.integration'),
        t('liveIntelligenceSuggestions.cto.specs'),
        t('liveIntelligenceSuggestions.cto.security')
      ],
      'coo': [
        t('liveIntelligenceSuggestions.coo.processes'),
        t('liveIntelligenceSuggestions.coo.kpi'),
        t('liveIntelligenceSuggestions.coo.deployment')
      ],
      'cfo': [
        t('liveIntelligenceSuggestions.cfo.pricing'),
        t('liveIntelligenceSuggestions.cfo.costs'),
        t('liveIntelligenceSuggestions.cfo.savings')
      ],
      'ciso': [
        t('liveIntelligenceSuggestions.ciso.data_security'),
        t('liveIntelligenceSuggestions.ciso.gdpr'),
        t('liveIntelligenceSuggestions.ciso.protection')
      ],
      'data-leader': [
        t('liveIntelligenceSuggestions.data-leader.volume'),
        t('liveIntelligenceSuggestions.data-leader.analytics'),
        t('liveIntelligenceSuggestions.data-leader.integration')
      ],
      'ai-manager': [
        t('liveIntelligenceSuggestions.ai-manager.models'),
        t('liveIntelligenceSuggestions.ai-manager.customization'),
        t('liveIntelligenceSuggestions.ai-manager.advances')
      ],
      'telecom-manager': [
        t('liveIntelligenceSuggestions.telecom-manager.network'),
        t('liveIntelligenceSuggestions.telecom-manager.infrastructure'),
        t('liveIntelligenceSuggestions.telecom-manager.deployment')
      ]
    };

    return personaQuestionsMap[selectedPersona.personaType] || personaQuestionsMap['ceo'];
  };

  // Function to check if a message is about pricing
  const isAboutPricing = (message: string): boolean => {
    const pricingKeywords = [
      'prix', 'tarif', 'coût', 'combien', 'cher', 'payer', 'abonnement', 'forfait', 'facture', 
      'facturation', 'mensuel', 'annuel', 'pricing', 'price', 'cost', 'expensive', 'cheap', 
      'subscription', 'fee', 'preis', 'kosten', 'prezzo', 'costo', 'τιμή', 'κόστος', 'मूल्य', 'लागत', 'سعر', 'تكلفة'
    ];
    
    const messageLower = message.toLowerCase();
    return pricingKeywords.some(keyword => messageLower.includes(keyword));
  };

  // Convert messages to Gemini API format for history
  const prepareMessageHistory = (messages: Message[]) => {
    // Only include the last 10 messages to avoid token limits
    let history = messages.slice(-10);
    
    // Ensure the first message in history is from 'user' role
    // If the first message is from 'model' (like a welcome message), remove it
    while (history.length > 0 && history[0].role === 'model') {
      history = history.slice(1);
    }
    
    // Remove the 'id' field from messages as Gemini API doesn't expect it
    return history.map(message => ({
      role: message.role,
      parts: message.parts
    }));
  };

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputText.trim();
    if (!textToSend) return;

    // Create user message in the format expected by Gemini API
    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      parts: [{ text: textToSend }]
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    // Special handling for pricing questions
    if (isAboutPricing(textToSend)) {
      const pricingResponse = {
        id: (Date.now() + 1).toString(),
        role: 'model' as const,
        parts: [{ text: t('liveIntelligence.pricingResponse', "Pour vous conseiller le bon niveau de service et vous communiquer le tarif adapté, je peux vous mettre en relation avec un expert Orange Business. Souhaitez-vous que je m'en occupe ?") }]
      };
      
      setTimeout(() => {
        setMessages(prev => [...prev, pricingResponse]);
        setIsLoading(false);
      }, 1000);
      
      return;
    }

    try {
      // Prepare message history for context
      const history = prepareMessageHistory([...messages, userMessage]);
      
      // Utiliser la langue sélectionnée par l'utilisateur pour le prompt système
      const systemPrompt = LIVE_INTELLIGENCE_ASSISTANT_PROMPT;
      
      // Send the question with history and system instruction
      const response = await geminiService.generateResponse(
        textToSend, 
        i18n.language,
        systemPrompt,
        history,
        null // No user insights for product page AI chat
      );
      
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model' as const,
        parts: [{ text: response.trim() }]
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error generating response:', error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model' as const,
        parts: [{ text: error instanceof Error ? error.message : t('aiAgent.errors.general') }]
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestedQuestionClick = (question: string) => {
    handleSendMessage(question);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-grey-900 transition-colors duration-300">
      {/* Indicateur de traduction */}
      <TranslationIndicator
        isTranslating={isTranslating}
        translationError={translationError}
        sourceLanguage={sourceLanguage}
        targetLanguage={targetLanguage}
        hasTranslations={hasTranslations}
        onRegenerate={regenerateTranslations}
      />

      {/* Hero Section - Style Apple épuré */}
      <section className="relative overflow-hidden">
        {/* Gradient subtil en arrière-plan */}
        <div className="absolute inset-0 bg-gradient-to-b from-grey-50 to-white dark:from-grey-800 dark:to-grey-900 transition-colors duration-300"></div>
        
        <div className="relative max-w-6xl mx-auto px-6 py-20 sm:py-32 text-center">
          {/* Badge catégorie */}
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-digital-orange-1/10 text-digital-orange-1 text-sm font-medium mb-8">
            Intelligence Artificielle
          </div>

          {/* Titre principal */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light text-grey-900 dark:text-grey-100 mb-6 tracking-tight leading-none transition-colors duration-300">
            {content.title}
          </h1>

          {/* Sous-titre */}
          <p className="text-xl sm:text-2xl text-grey-600 dark:text-grey-400 font-light max-w-4xl mx-auto mb-12 leading-relaxed transition-colors duration-300">
            {content.subtitle}
          </p>

          {/* Résumé personnalisé pour le persona sélectionné */}
          <PersonaSummaryCard 
            offerId="live-intelligence" 
            className="max-w-2xl mx-auto"
          />

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button className="bg-digital-orange-1 text-white px-8 py-4 rounded-xl font-medium hover:bg-digital-orange-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
              {content.sectionTitles.discoverButton}
            </button>
            {product && (
              <AddToCartButton 
                product={product} 
                variant="secondary"
                size="lg"
                className="px-8 py-4 rounded-xl"
              />
            )}
          </div>

          {/* Indicateur de scroll */}
          <div className="mt-16 animate-bounce">
            <div className="w-6 h-10 border-2 border-grey-300 dark:border-grey-700 rounded-full flex justify-center transition-colors duration-300">
              <div className="w-1 h-3 bg-grey-400 dark:bg-grey-600 rounded-full mt-2 animate-pulse transition-colors duration-300"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Presentation Section */}
      <section id="presentation" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-8 leading-tight transition-colors duration-300">
                {content.presentation.title}
              </h2>
              <p className="text-lg text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">
                {content.presentation.description}
              </p>
            </div>
            <div className="bg-grey-100 dark:bg-grey-800 rounded-3xl p-12 flex items-center justify-center aspect-video transition-colors duration-300">
              <div className="text-center">
                <div className="w-16 h-16 bg-digital-orange-1 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                  <Play className="text-white ml-1" size={32} />
                </div>
                <p className="text-grey-700 dark:text-grey-300 font-medium transition-colors duration-300">Présentation vidéo</p>
                <p className="text-sm text-grey-500 dark:text-grey-500 mt-2">{content.sectionTitles.videoSubtitle}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Offer Detail Section */}
      <section id="detail-offre" className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.offerTitle}
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Flexible Solution */}
            <div className="bg-white dark:bg-grey-900 rounded-3xl p-8 shadow-sm hover:shadow-lg transition-all duration-300">
              <h3 className="text-2xl font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{content.flexibleSolution.title}</h3>
              <p className="text-grey-600 dark:text-grey-400 mb-8 leading-relaxed transition-colors duration-300">
                {content.flexibleSolution.description}
              </p>
              
              <div className="space-y-3">
                {content.flexibleSolution.features.map((feature: string, index: number) => (
                  <div key={index} className="flex items-start">
                    <CheckCircle className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" size={20} />
                    <span className="text-grey-700 dark:text-grey-300 transition-colors duration-300">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sovereign Solution */}
            <div className="bg-white dark:bg-grey-900 rounded-3xl p-8 shadow-sm hover:shadow-lg transition-all duration-300">
              <h3 className="text-2xl font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{content.sovereignSolution.title}</h3>
              <p className="text-grey-600 dark:text-grey-400 mb-8 leading-relaxed transition-colors duration-300">
                {content.sovereignSolution.description}
              </p>
              
              <div className="space-y-3">
                {content.sovereignSolution.features.slice(0, expandedSection === 'sovereign' ? content.sovereignSolution.features.length : 6).map((feature: string, index: number) => (
                  <div key={index} className="flex items-start">
                    <CheckCircle className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" size={20} />
                    <span className="text-grey-700 dark:text-grey-300 transition-colors duration-300">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => toggleSection('sovereign')}
                className="mt-6 text-digital-orange-1 font-medium flex items-center hover:text-digital-orange-2 transition-colors"
              >
                {expandedSection === 'sovereign' ? content.sectionTitles.showLess : content.sectionTitles.showMore}
                {expandedSection === 'sovereign' ? <ChevronUp className="ml-2" size={20} /> : <ChevronDown className="ml-2" size={20} />}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Services Section */}
      <section id="services" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.additionalServicesTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-3xl mx-auto transition-colors duration-300">
              {content.sectionTitles.additionalServicesDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {content.additionalServices.map((service: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl border border-grey-200 dark:border-grey-700 overflow-hidden hover:shadow-lg transition-all duration-300">
                <button
                  onClick={() => toggleSection(`service-${index}`)}
                  className="w-full p-6 text-left flex items-center justify-between hover:bg-grey-50 dark:hover:bg-grey-800 transition-colors duration-300"
                >
                  <div className="flex-1">
                    <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">{service.title}</h3>
                    <span className="inline-block bg-digital-orange-1/10 text-digital-orange-1 px-3 py-1 rounded-full text-sm font-medium">
                      {service.type}
                    </span>
                  </div>
                  {expandedSection === `service-${index}` ? <ChevronUp size={24} className="text-grey-400 dark:text-grey-600" /> : <ChevronDown size={24} className="text-grey-400 dark:text-grey-600" />}
                </button>
                
                {expandedSection === `service-${index}` && (
                  <div className="px-6 pb-6">
                    <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{service.description}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.benefitsSectionTitle}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {content.benefits.map((benefit: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-xl flex items-center justify-center mb-6 transition-colors duration-300">
                  {[Zap, Shield, Globe, Users, Award][index] && 
                    React.createElement([Zap, Shield, Globe, Users, Award][index], { 
                      className: "text-digital-orange-1", 
                      size: 24 
                    })
                  }
                </div>
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{benefit.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
            {content.cta.title}
          </h2>
          <p className="text-lg text-grey-600 dark:text-grey-400 mb-12 leading-relaxed transition-colors duration-300">
            {content.cta.description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-digital-orange-1 text-white px-8 py-4 rounded-xl font-medium hover:bg-digital-orange-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
              {content.cta.button}
            </button>
            {product && (
              <AddToCartButton 
                product={product} 
                variant="secondary"
                size="lg"
                className="px-8 py-4 rounded-xl"
              />
            )}
          </div>
        </div>
      </section>

      {/* AI Chat Section with Parallax */}
      <section ref={aiChatSectionRef} className="relative py-24 overflow-hidden">
        {/* Parallax Background - Only active when in view */}
        <div 
          className={`absolute inset-0 bg-gradient-to-br from-digital-orange-1/5 via-purple-500/10 to-blue-500/5 dark:from-digital-orange-1/10 dark:via-purple-500/15 dark:to-blue-500/10 transition-opacity duration-700 ${isAiChatSectionInView ? 'opacity-100' : 'opacity-0'}`}
          style={{
            backgroundImage: "url('https://images.pexels.com/photos/7130560/pexels-photo-7130560.jpeg?auto=compress&cs=tinysrgb&w=1600')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: isAiChatSectionInView ? 'fixed' : 'scroll',
            opacity: isAiChatSectionInView ? 0.15 : 0
          }}
        ></div>
        
        {/* Content */}
        <div className="relative max-w-6xl mx-auto px-6">
          <div className={`grid lg:grid-cols-2 gap-12 items-start transition-all duration-700 ${isAiChatSectionInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {/* Left Column - Explanation */}
            <div className="bg-white/80 dark:bg-grey-900/80 backdrop-blur-md p-8 rounded-2xl shadow-xl">
              <h2 className="text-3xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
                {content.sectionTitles.aiChatTitle}
              </h2>
              <p className="text-lg text-grey-700 dark:text-grey-300 mb-6 leading-relaxed transition-colors duration-300">
                {content.sectionTitles.aiChatDescription}
              </p>
              
              {selectedPersona && (
                <div className={`p-4 rounded-lg ${selectedPersona.colorClass} bg-opacity-10 dark:bg-opacity-20 mb-6`}>
                  <p className="text-grey-800 dark:text-grey-200">
                    <span className="font-medium">{content.sectionTitles.personaDetected?.replace('{name}', selectedPersona.name)}</span> {content.sectionTitles.personaMessage?.replace('{name}', selectedPersona.name)}
                  </p>
                </div>
              )}
              
              <p className="text-grey-600 dark:text-grey-400 transition-colors duration-300">
                {content.sectionTitles.aiChatHelp}
              </p>
            </div>
            
            {/* Right Column - Chat Interface */}
            <div className="bg-white/80 dark:bg-grey-900/80 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden flex flex-col h-[500px]">
              {/* Chat Header */}
              <div className="bg-digital-orange-1 text-white p-4 flex items-center">
                <MessageCircle size={20} className="mr-2" />
                <h3 className="font-medium">{content.sectionTitles.aiChatHeader || "Assistant Live Intelligence"}</h3>
              </div>
              
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageCircle size={24} className="text-digital-orange-1" />
                    </div>
                    <p className="text-grey-600 dark:text-grey-400">{content.sectionTitles.aiChatEmpty || "Posez une question sur Live Intelligence pour commencer la conversation."}</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          message.role === 'user'
                            ? 'bg-digital-orange-1 text-white'
                            : 'bg-grey-100 dark:bg-grey-800 text-grey-900 dark:text-grey-100'
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm">{message.parts[0].text}</p>
                      </div>
                    </div>
                  ))
                )}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-grey-100 dark:bg-grey-800 text-grey-900 dark:text-grey-100 p-3 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Loader2 size={16} className="animate-spin" />
                        <span className="text-sm">{content.sectionTitles.aiChatLoading || "En train de répondre..."}</span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
              
              {/* Suggested Questions */}
              <div className="p-3 border-t border-grey-200 dark:border-grey-700 bg-grey-50 dark:bg-grey-800 flex flex-wrap gap-2">
                {getSuggestedQuestions().map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestedQuestionClick(question)}
                    className="text-xs bg-white dark:bg-grey-700 text-grey-700 dark:text-grey-300 px-3 py-1.5 rounded-full border border-grey-200 dark:border-grey-600 hover:bg-digital-orange-1/10 hover:border-digital-orange-1/30 hover:text-digital-orange-1 transition-colors"
                    disabled={isLoading}
                  >
                    {question}
                  </button>
                ))}
              </div>
              
              {/* Chat Input */}
              <div className="p-3 border-t border-grey-200 dark:border-grey-700 bg-white dark:bg-grey-900">
                <div className="flex items-center">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                    placeholder={content.sectionTitles.aiChatPlaceholder || "Posez votre question sur Live Intelligence..."}
                    className="flex-1 p-2 border border-grey-300 dark:border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-white dark:bg-grey-800 text-grey-900 dark:text-grey-100"
                    disabled={isLoading}
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={isLoading || !inputText.trim()}
                    className="ml-2 p-2 bg-digital-orange-1 text-white rounded-lg hover:bg-digital-orange-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}