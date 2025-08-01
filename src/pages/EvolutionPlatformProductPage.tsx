import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Icon } from '../components/IconLibrary';
import { usePersistentTranslation } from '../hooks/usePersistentTranslation';
import PersonaSummaryCard from '../components/PersonaSummaryCard';
import TranslationIndicator from '../components/TranslationIndicator';
import AddToCartButton from '../components/AddToCartButton';
import { getProductById } from '../data/products';
import { useAutoTranslationContext } from '../components/AutoTranslationProvider';

// Contenu original en français
const originalContent = {
  title: "Evolution Platform Catalog",
  subtitle: "Concevez, déployez et gérez facilement une plateforme de services de connectivité, cybersécurité et cloud qui s'adapte aux besoins changeants de votre entreprise",
  sectionTitles: {
    catalogTitle: "Une gamme de services illimitée et dynamique",
    reinventTitle: "Réinventez votre infrastructure réseau",
    adaptivePlatformTitle: "Une plateforme adaptative avec gestion centralisée",
    benefitsTitle: "Les avantages d'Evolution Platform",
    whyOrangeTitle: "Pourquoi choisir Orange Business ?",
    partnersTitle: "Nos partenaires",
    discoverButton: "Découvrir Evolution Platform",
    videoSubtitle: "L'avenir de vos infrastructures réseau",
    managementConsole: "Console de gestion",
    managementSubtitle: "Interface centralisée pour tous vos services"
  },
  presentation: {
    title: "Libérez votre réseau, façonnez l'avenir",
    description: "Evolution Platform combine l'expertise de nos partenaires avec la puissance du réseau Orange Business pour vous offrir un nouveau modèle de plateforme haute performance et sécurisée de nouvelle génération.",
    details: "Avec Evolution Platform, vous bénéficiez d'un service de gestion simplifié vous permettant de composer, déployer et ajuster vos services de connectivité, cybersécurité et cloud à la demande, selon les besoins de votre entreprise."
  },
  catalogTitle: "Une gamme de services illimitée et dynamique",
  catalogDescription: "Avec des modules qui peuvent être assemblés individuellement ou avec nos packages de services prédéfinis et standardisés, vous pouvez libérer votre créativité et façonner sans effort votre propre chaîne de composants IT et réseau selon vos besoins.",
  onDemandCloudConnect: {
    title: "On demand Cloud Connect",
    description: "Avec On demand Cloud Connect, vous pouvez créer et modifier vos accès aux principaux fournisseurs de cloud partout dans le monde en temps réel et en toute autonomie.",
    features: [
      "Bénéficiez d'un accès natif et haute disponibilité aux leaders du cloud",
      "Accédez à des connecteurs cloud dédiés, liés au meilleur des réseaux Orange Business",
      "Produisez et configurez vos connexions de manière indépendante"
    ]
  },
  keyFeatures: [
    {
      title: "Expérience client inspirée du cloud",
      description: "Obtenez une infrastructure qui offre le même niveau de flexibilité et d'évolutivité que le cloud, avec des solutions conçues pour être déployées et ajustées à la demande."
    },
    {
      title: "Gestion optimale de vos systèmes IT",
      description: "Bénéficiez d'une visibilité complète de votre IT et de données concrètes pour optimiser la détection et la résolution des problèmes potentiels."
    },
    {
      title: "Support adapté à vos besoins IT",
      description: "Garantissez le succès de votre transformation en choisissant l'assistance dont vous avez besoin, de la gestion autonome au support complet d'Orange Business."
    }
  ],
  benefits: [
    {
      title: "Contrôle total de vos coûts",
      description: "Gardez le contrôle de vos coûts avec une estimation en temps réel de votre consommation et un paiement au prorata journalier."
    },
    {
      title: "Intégration facile",
      description: "Déployez des solutions complètes et cohérentes grâce à la capacité d'Evolution Platform à s'intégrer facilement avec d'autres systèmes et applications."
    },
    {
      title: "Sécurité renforcée",
      description: "Protégez vos données sensibles avec les fonctionnalités de sécurité native avancées d'Evolution Platform, qui garantissent la confidentialité, l'intégrité et la disponibilité de vos systèmes."
    },
    {
      title: "Infrastructure durable et flexible",
      description: "Bénéficiez d'une infrastructure durable, moderne et compétitive avec des services conçus pour être déployés et ajustés selon l'évolution de votre entreprise et du marché."
    }
  ],
  whyOrange: [
    {
      title: "Orange Business : votre guichet unique",
      description: "Grâce à l'intégration native des services de nos partenaires sur le réseau Orange Business, nous sommes en mesure d'intervenir sur toutes les solutions déployées."
    },
    {
      title: "Un réseau mondial de haute qualité",
      description: "Bénéficiez de solutions haute performance, de haut débit et de couverture internationale avec notre réseau à haute capillarité."
    },
    {
      title: "Les analystes sont d'accord...",
      description: "Pour la 23e année consécutive, Orange Business continue de conserver sa position parmi les Leaders du Magic Quadrant de Gartner pour les services WAN globaux 2024."
    }
  ],
  cta: {
    title: "Prêt à transformer votre infrastructure réseau ?",
    description: "Découvrez comment Evolution Platform peut révolutionner votre approche de l'infrastructure réseau avec flexibilité, sécurité et performance.",
    button: "Demander une démonstration"
  }
};

export default function EvolutionPlatformProductPage() {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const { isAutoTranslationEnabled } = useAutoTranslationContext();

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
    productKey: 'evolution-platform',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

  // Récupérer les informations produit pour le panier
  const product = getProductById('evolution-platform');

  const toggleSection = (sectionId: string) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId);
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
            Infrastructure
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
            offerId="evolution-platform" 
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
              <p className="text-lg text-grey-600 dark:text-grey-400 mb-6 leading-relaxed transition-colors duration-300">
                {content.presentation.description}
              </p>
              <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">
                {content.presentation.details}
              </p>
            </div>
            <div className="bg-grey-100 dark:bg-grey-800 rounded-3xl p-12 flex items-center justify-center aspect-video transition-colors duration-300">
              <div className="text-center">
                <div className="w-16 h-16 bg-digital-orange-1 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                  <Icon name="play" size={32} className="text-white ml-1" />
                </div>
                <p className="text-grey-700 dark:text-grey-300 font-medium transition-colors duration-300">Présentation vidéo</p>
                <p className="text-sm text-grey-500 dark:text-grey-500 mt-2">{content.sectionTitles.videoSubtitle}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Services Section */}
      <section id="detail-offre" className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.catalogTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-4xl mx-auto leading-relaxed transition-colors duration-300">
              {content.catalogDescription}
            </p>
          </div>

          <div className="bg-white dark:bg-grey-900 rounded-3xl p-8 shadow-sm transition-colors duration-300">
            <div className="flex items-start justify-between mb-8">
              <div className="flex-1">
                <h3 className="text-2xl font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{content.onDemandCloudConnect.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{content.onDemandCloudConnect.description}</p>
              </div>
              <div className="ml-8">
                <div className="w-16 h-16 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-2xl flex items-center justify-center transition-colors duration-300">
                  <Icon name="cloud" size={32} className="text-digital-orange-1" />
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              {content.onDemandCloudConnect.features.map((feature: string, index: number) => (
                <div key={index} className="flex items-start">
                  <Icon name="check" size={20} className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-grey-700 dark:text-grey-300 transition-colors duration-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Adaptive Platform Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">{content.sectionTitles.adaptivePlatformTitle}</h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-4xl mx-auto leading-relaxed transition-colors duration-300">
              En utilisant soit la console Evolution Platform soit votre propre interface via des API, composez, déployez et ajustez vos services de connectivité, cybersécurité et cloud à la demande et en toute autonomie.
            </p>
          </div>
          
          <div className="text-center">
            <h3 className="text-2xl font-medium text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">{content.sectionTitles.managementConsole}</h3>
            <p className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{content.sectionTitles.managementSubtitle}</p>
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.reinventTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-4xl mx-auto leading-relaxed transition-colors duration-300">
              Avec Evolution Platform, profitez d'une nouvelle approche de l'infrastructure réseau, où performance, sécurité et flexibilité sont intégrées
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {content.keyFeatures.map((feature: any, index: number) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-2xl flex items-center justify-center mb-6 mx-auto transition-colors duration-300">
                  <Icon name={['cloud', 'monitoring', 'users'][index] as any} size={32} className="text-digital-orange-1" />
                </div>
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{feature.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{feature.description}</p>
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
              {content.sectionTitles.benefitsTitle}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {content.benefits.map((benefit: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-xl flex items-center justify-center mb-6 transition-colors duration-300">
                  <Icon name={['gauge', 'layers', 'security', 'trending'][index] as any} size={24} className="text-digital-orange-1" />
                </div>
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{benefit.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Orange Business Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.whyOrangeTitle}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {content.whyOrange.map((reason: any, index: number) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-2xl flex items-center justify-center mb-6 mx-auto transition-colors duration-300">
                  <Icon name={['building', 'globe', 'award'][index] as any} size={32} className="text-digital-orange-1" />
                </div>
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{reason.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{reason.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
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
    </div>
  );
}