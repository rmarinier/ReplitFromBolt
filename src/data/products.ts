import { CartItem } from '../contexts/CartContext';

export interface Product extends Omit<CartItem, 'quantity'> {
  features: string[];
  benefits: string[];
  targetAudience: string[];
}

export const products: Product[] = [
  {
    id: 'live-intelligence',
    title: 'product.liveIntelligence.title',
    description: 'product.liveIntelligence.description',
    price: 2500,
    currency: 'EUR',
    category: 'Intelligence Artificielle',
    icon: 'ai',
    features: [
      'Solution multi-LLM',
      'Bibliothèque d\'actions pré-configurées',
      'Bases de données documentaires',
      'Interface web intuitive'
    ],
    benefits: [
      'Amélioration de la productivité',
      'Automatisation des tâches répétitives',
      'Prise de décision éclairée',
      'ROI mesurable'
    ],
    targetAudience: ['Dirigeants', 'Équipes opérationnelles', 'Analystes']
  },
  {
    id: 'evolution-platform',
    title: 'product.evolutionPlatform.title',
    description: 'product.evolutionPlatform.description',
    price: 3500,
    currency: 'EUR',
    category: 'Infrastructure',
    icon: 'network',
    features: [
      'Gestion centralisée',
      'Services modulaires',
      'API complètes',
      'Monitoring en temps réel'
    ],
    benefits: [
      'Réduction des coûts IT',
      'Agilité accrue',
      'Sécurité renforcée',
      'Évolutivité garantie'
    ],
    targetAudience: ['DSI', 'Architectes IT', 'Responsables infrastructure']
  },
  {
    id: 'flexible-sd-branch',
    title: 'product.flexibleSDBranch.title',
    description: 'product.flexibleSDBranch.description',
    price: 1800,
    currency: 'EUR',
    category: 'Réseau',
    icon: 'router',
    features: [
      'Gestion cloud centralisée',
      'SD-WAN intégré',
      'Sécurité native',
      'Déploiement simplifié'
    ],
    benefits: [
      'Réduction des coûts réseau',
      'Simplification de la gestion',
      'Performance optimisée',
      'Sécurité intégrée'
    ],
    targetAudience: ['Responsables réseau', 'DSI', 'Administrateurs IT']
  },
  {
    id: 'workplace-together-webex',
    title: 'product.workplaceTogetherWebex.title',
    description: 'product.workplaceTogetherWebex.description',
    price: 1200,
    currency: 'EUR',
    category: 'Collaboration',
    icon: 'users',
    features: [
      'Téléphonie cloud',
      'Visioconférence HD',
      'Collaboration en temps réel',
      'Intégration mobile'
    ],
    benefits: [
      'Amélioration de la collaboration',
      'Réduction des coûts télécom',
      'Flexibilité du travail hybride',
      'Expérience utilisateur optimale'
    ],
    targetAudience: ['Équipes collaboratives', 'Télétravailleurs', 'Managers']
  },
  {
    id: 'internet-platinum',
    title: 'product.internetPlatinum.title',
    description: 'product.internetPlatinum.description',
    price: 800,
    currency: 'EUR',
    category: 'Connectivité',
    icon: 'globe',
    features: [
      'Bande passante garantie',
      'Connectivité globale',
      'SLA premium',
      'Support 24/7'
    ],
    benefits: [
      'Performance garantie',
      'Fiabilité maximale',
      'Couverture mondiale',
      'Support expert'
    ],
    targetAudience: ['Entreprises critiques', 'Sites de production', 'Data centers']
  },
  {
    id: 'cloud-infrastructures',
    title: 'product.cloudInfrastructures.title',
    description: 'product.cloudInfrastructures.description',
    price: 4200,
    currency: 'EUR',
    category: 'Cloud',
    icon: 'cloud',
    features: [
      'Infrastructure as a Service',
      'Multi-cloud hybride',
      'Sauvegarde automatisée',
      'Scaling automatique'
    ],
    benefits: [
      'Réduction des investissements',
      'Agilité business',
      'Sécurité renforcée',
      'Innovation accélérée'
    ],
    targetAudience: ['DSI', 'Architectes cloud', 'DevOps']
  },
  {
    id: 'security-anticipate',
    title: 'product.securityAnticipate.title',
    description: 'product.securityAnticipate.description',
    price: 2800,
    currency: 'EUR',
    category: 'Cybersécurité',
    icon: 'security',
    features: [
      'Intelligence des menaces',
      'Surveillance 24/7',
      'Analyse prédictive',
      'Rapports détaillés'
    ],
    benefits: [
      'Protection proactive',
      'Réduction des risques',
      'Conformité assurée',
      'Tranquillité d\'esprit'
    ],
    targetAudience: ['RSSI', 'Équipes sécurité', 'Dirigeants']
  },
  {
    id: 'security-detect-respond',
    title: 'product.securityDetectRespond.title',
    description: 'product.securityDetectRespond.description',
    price: 3200,
    currency: 'EUR',
    category: 'Cybersécurité',
    icon: 'shield',
    features: [
      'Détection en temps réel',
      'Réponse automatisée',
      'Investigation forensique',
      'Remédiation guidée'
    ],
    benefits: [
      'Temps de réponse réduit',
      'Impact minimisé',
      'Expertise disponible',
      'Amélioration continue'
    ],
    targetAudience: ['SOC', 'Analystes sécurité', 'RSSI']
  },
  {
    id: 'professional-services',
    title: 'product.professionalServices.title',
    description: 'product.professionalServices.description',
    price: 5000,
    currency: 'EUR',
    category: 'Services Professionnels',
    icon: 'settings',
    features: [
      'Conseil et stratégie IT',
      'Intégration et migration',
      'Gestion de projet',
      'Support et maintenance',
      'Formation des équipes'
    ],
    benefits: [
      'Expertise reconnue',
      'Approche personnalisée',
      'Réduction des risques',
      'Transfert de compétences',
      'ROI optimisé'
    ],
    targetAudience: ['DSI', 'Chefs de projet', 'Dirigeants', 'Équipes IT']
  }
];

export function getProductById(id: string): Product | undefined {
  return products.find(product => product.id === id);
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter(product => product.category === category);
}

export function getAllCategories(): string[] {
  return [...new Set(products.map(product => product.category))];
}