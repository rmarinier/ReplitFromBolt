// Base de données des mots-clés organisés par personas
// Cette base peut être étendue automatiquement lors de l'ajout de nouvelles pages produits

export interface Keyword {
  id: string;
  text: string;
  persona: PersonaType;
  category: string;
  relatedProducts: string[];
}

export type PersonaType = 'ceo' | 'cto' | 'coo' | 'cfo' | 'ciso' | 'data-leader' | 'ai-manager' | 'telecom-manager';

export const personaColors: Record<PersonaType, string> = {
  'ceo': 'persona-ceo',
  'cto': 'persona-cto', 
  'coo': 'persona-coo',
  'cfo': 'persona-cfo',
  'ciso': 'persona-ciso',
  'data-leader': 'persona-data-leader',
  'ai-manager': 'persona-ai-manager',
  'telecom-manager': 'persona-telecom-manager'
};

export const personaBackgroundColors: Record<PersonaType, string> = {
  'ceo': 'bg-purple',
  'cto': 'bg-brand-blue', 
  'coo': 'bg-brand-green',
  'cfo': 'bg-brand-yellow',
  'ciso': 'bg-brand-red',
  'data-leader': 'bg-light-blue',
  'ai-manager': 'bg-light-pink',
  'telecom-manager': 'bg-light-green'
};

export const keywords: Keyword[] = [
  // CEO Keywords - Vision stratégique et transformation
  {
    id: 'transformation-digitale',
    text: 'Transformation Digitale',
    persona: 'ceo',
    category: 'strategy',
    relatedProducts: ['live-intelligence', 'evolution-platform', 'cloud-infrastructures', 'professional-services']
  },
  {
    id: 'competitivite',
    text: 'Compétitivité',
    persona: 'ceo',
    category: 'business',
    relatedProducts: ['live-intelligence', 'cloud-infrastructures', 'professional-services']
  },
  {
    id: 'innovation',
    text: 'Innovation',
    persona: 'ceo',
    category: 'strategy',
    relatedProducts: ['live-intelligence', 'evolution-platform', 'professional-services']
  },
  {
    id: 'conseil-strategique',
    text: 'Conseil Stratégique',
    persona: 'ceo',
    category: 'strategy',
    relatedProducts: ['professional-services']
  },

  // CTO Keywords - Architecture et technologie
  {
    id: 'architecture-cloud',
    text: 'Architecture Cloud',
    persona: 'cto',
    category: 'technology',
    relatedProducts: ['cloud-infrastructures', 'evolution-platform', 'professional-services']
  },
  {
    id: 'scalabilite',
    text: 'Scalabilité',
    persona: 'cto',
    category: 'technology',
    relatedProducts: ['cloud-infrastructures', 'evolution-platform', 'professional-services']
  },
  {
    id: 'api-integration',
    text: 'API & Intégration',
    persona: 'cto',
    category: 'technology',
    relatedProducts: ['evolution-platform', 'live-intelligence', 'professional-services']
  },
  {
    id: 'migration-systemes',
    text: 'Migration de Systèmes',
    persona: 'cto',
    category: 'technology',
    relatedProducts: ['professional-services', 'cloud-infrastructures']
  },

  // COO Keywords - Opérations et efficacité
  {
    id: 'efficacite-operationnelle',
    text: 'Efficacité Opérationnelle',
    persona: 'coo',
    category: 'operations',
    relatedProducts: ['live-intelligence', 'workplace-together-webex', 'professional-services']
  },
  {
    id: 'automatisation',
    text: 'Automatisation',
    persona: 'coo',
    category: 'operations',
    relatedProducts: ['live-intelligence', 'flexible-sd-branch', 'professional-services']
  },
  {
    id: 'collaboration',
    text: 'Collaboration',
    persona: 'coo',
    category: 'operations',
    relatedProducts: ['workplace-together-webex', 'live-intelligence']
  },
  {
    id: 'gestion-projet',
    text: 'Gestion de Projet',
    persona: 'coo',
    category: 'operations',
    relatedProducts: ['professional-services']
  },

  // CFO Keywords - Coûts et ROI
  {
    id: 'reduction-couts',
    text: 'Réduction des Coûts',
    persona: 'cfo',
    category: 'finance',
    relatedProducts: ['cloud-infrastructures', 'flexible-sd-branch', 'professional-services']
  },
  {
    id: 'roi',
    text: 'ROI',
    persona: 'cfo',
    category: 'finance',
    relatedProducts: ['live-intelligence', 'cloud-infrastructures', 'professional-services']
  },
  {
    id: 'finops',
    text: 'FinOps',
    persona: 'cfo',
    category: 'finance',
    relatedProducts: ['cloud-infrastructures', 'evolution-platform', 'professional-services']
  },
  {
    id: 'optimisation-budget',
    text: 'Optimisation Budget',
    persona: 'cfo',
    category: 'finance',
    relatedProducts: ['professional-services', 'cloud-infrastructures']
  },

  // CISO Keywords - Sécurité et conformité
  {
    id: 'cybersecurite',
    text: 'Cybersécurité',
    persona: 'ciso',
    category: 'security',
    relatedProducts: ['security-anticipate', 'security-detect-respond', 'professional-services']
  },
  {
    id: 'conformite-rgpd',
    text: 'Conformité RGPD',
    persona: 'ciso',
    category: 'security',
    relatedProducts: ['cloud-infrastructures', 'security-anticipate', 'professional-services']
  },
  {
    id: 'detection-menaces',
    text: 'Détection Menaces',
    persona: 'ciso',
    category: 'security',
    relatedProducts: ['security-detect-respond', 'security-anticipate']
  },

  // Data Leader Keywords - Données et analytics
  {
    id: 'intelligence-artificielle',
    text: 'Intelligence Artificielle',
    persona: 'data-leader',
    category: 'data',
    relatedProducts: ['live-intelligence', 'professional-services']
  },
  {
    id: 'analytics',
    text: 'Analytics',
    persona: 'data-leader',
    category: 'data',
    relatedProducts: ['live-intelligence', 'cloud-infrastructures']
  },
  {
    id: 'data-platform',
    text: 'Plateforme Data',
    persona: 'data-leader',
    category: 'data',
    relatedProducts: ['cloud-infrastructures', 'live-intelligence', 'professional-services']
  },

  // AI Manager Keywords - IA et machine learning
  {
    id: 'ia-generative',
    text: 'IA Générative',
    persona: 'ai-manager',
    category: 'ai',
    relatedProducts: ['live-intelligence', 'professional-services']
  },
  {
    id: 'llm',
    text: 'LLM',
    persona: 'ai-manager',
    category: 'ai',
    relatedProducts: ['live-intelligence']
  },
  {
    id: 'machine-learning',
    text: 'Machine Learning',
    persona: 'ai-manager',
    category: 'ai',
    relatedProducts: ['live-intelligence', 'cloud-infrastructures', 'professional-services']
  },

  // Telecom Manager Keywords - Réseau et connectivité
  {
    id: 'sd-wan',
    text: 'SD-WAN',
    persona: 'telecom-manager',
    category: 'network',
    relatedProducts: ['flexible-sd-branch', 'evolution-platform']
  },
  {
    id: 'connectivite',
    text: 'Connectivité',
    persona: 'telecom-manager',
    category: 'network',
    relatedProducts: ['internet-platinum', 'evolution-platform', 'professional-services']
  },
  {
    id: 'telephonie-ip',
    text: 'Téléphonie IP',
    persona: 'telecom-manager',
    category: 'network',
    relatedProducts: ['workplace-together-webex']
  },

  // Additional keywords for Professional Services
  {
    id: 'accompagnement',
    text: 'Accompagnement',
    persona: 'coo',
    category: 'services',
    relatedProducts: ['professional-services']
  },
  {
    id: 'formation-equipes',
    text: 'Formation Équipes',
    persona: 'coo',
    category: 'services',
    relatedProducts: ['professional-services']
  },
  {
    id: 'support-technique',
    text: 'Support Technique',
    persona: 'cto',
    category: 'services',
    relatedProducts: ['professional-services']
  },
  {
    id: 'maintenance',
    text: 'Maintenance',
    persona: 'cto',
    category: 'services',
    relatedProducts: ['professional-services']
  }
];

// Fonction pour obtenir des mots-clés aléatoires pour l'affichage
export function getRandomKeywords(count: number = 15): Keyword[] {
  const shuffled = [...keywords].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

// Fonction pour obtenir des mots-clés par persona
export function getKeywordsByPersona(persona: PersonaType): Keyword[] {
  return keywords.filter(keyword => keyword.persona === persona);
}

// Fonction pour rechercher des mots-clés par produit
export function getKeywordsByProduct(productKey: string): Keyword[] {
  return keywords.filter(keyword => 
    keyword.relatedProducts.includes(productKey)
  );
}