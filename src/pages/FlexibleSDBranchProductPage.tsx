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
  title: "Flexible SD-Branch",
  subtitle: "Gérez votre réseau d'entreprise dans le cloud avec des coûts réduits et une sécurité transparente, tout en offrant une expérience utilisateur optimale",
  sectionTitles: {
    lanWanTitle: "Infrastructure LAN et WAN gérée depuis le cloud",
    supportLifecycleTitle: "Support tout au long du cycle de vie",
    useCasesTitle: "Cas d'usage de Flexible SD-Branch",
    benefitsSectionTitle: "Avantages de Flexible SD-Branch",
    whyOrangeTitle: "Pourquoi choisir Orange Business ?",
    partnersTitle: "Nos partenaires",
    discoverButton: "Découvrir Flexible SD-Branch",
    videoSubtitle: "Flexible SD-Branch en action",
    thinkBuildRun: "Think, Build, Run",
    orangeSupport: "Orange Business vous accompagne dans votre transformation numérique",
    ciscoMeraki: "Logo Cisco Meraki"
  },
  presentation: {
    title: "Gérez votre infrastructure LAN/WAN globale depuis le cloud",
    description: "Orange Business présente Flexible SD-Branch, une solution de connectivité basée sur le cloud, conviviale, qui vous aide à optimiser vos réseaux LAN et/ou WAN dans le monde entier.",
    details: "Avec Flexible SD-Branch, vous obtenez une solution de connectivité gérée LAN et WAN compétitive, sécurisée, performante et \"single-pane-of-glass\" basée sur la technologie Cisco Meraki. Depuis le tableau de bord Meraki dans le cloud, vous pouvez facilement gérer les besoins LAN/WAN simples de vos succursales ou emplacements de vente au détail : surveillance de la connectivité, visibilité des applications, mises à niveau logicielles automatisées, amélioration continue du service, etc."
  },
  benefits: [
    {
      title: "Gérez votre réseau en temps réel",
      description: "Vous voyez quels utilisateurs sont connectés à votre réseau et comment la bande passante WAN est utilisée par chaque site et par quelles applications."
    },
    {
      title: "Sécurisez votre infrastructure réseau",
      description: "Le dispositif Meraki SD-WAN agit également comme un pare-feu, fournissant une sécurité web locale à la succursale (plus de 80 catégories de sites web) sans avoir besoin d'un pare-feu supplémentaire. Vous recevez un pare-feu basé sur la géo-IP et une protection avancée contre les logiciels malveillants."
    },
    {
      title: "Optimisez vos coûts IT",
      description: "Vous n'avez pas besoin d'acheter un contrôleur de réseau, des plateformes de gestion de services IT (réseau, IoT, sécurité) ou une solution de visibilité des applications. Votre LAN et WAN sont gérés par une seule équipe utilisant un portail de gestion unique, ce qui réduit les coûts opérationnels."
    },
    {
      title: "Réduisez la complexité de votre infrastructure réseau",
      description: "Vous pouvez optimiser les performances de votre équipe IT en utilisant le même portail de gestion convivial pour gérer LAN, WAN et sécurité locale."
    }
  ],
  keyFeatures: [
    {
      title: "Wi-Fi",
      description: "Points d'accès (MR) pour une couverture optimale"
    },
    {
      title: "LAN",
      description: "Commutateurs (MS) pour la connectivité locale"
    },
    {
      title: "SD-WAN",
      description: "Dispositif SD-WAN avec fonctions de sécurité (MX) pour créer des réseaux overlay sécurisés"
    },
    {
      title: "Sécurité/SASE",
      description: "Dispositif Meraki MX, qui peut être combiné avec la sécurité basée sur le cloud (Zscaler, Umbrella, Prisma, etc.) pour le déchargement des performances du dispositif et/ou des fonctionnalités de sécurité améliorées"
    },
    {
      title: "Parcours client complet",
      description: "Conception d'infrastructure LAN/WAN basée sur vos besoins, configuration des dispositifs, installation des dispositifs sur site, maintenance en conditions opérationnelles et amélioration continue du service"
    }
  ],
  useCases: [
    {
      title: "Connectivité WAN/LAN des succursales",
      description: "Connectez rapidement vos petits bureaux.",
      features: [
        "Construisez un hub Meraki qui agit comme un concentrateur VPN",
        "Déployez vos petits sites qui agissent comme des rayons",
        "Utilisez des modèles pour faciliter le provisioning des sites partageant les mêmes besoins"
      ]
    },
    {
      title: "Mobilité des utilisateurs avec Wi-Fi haute performance",
      description: "Profitez d'une gamme complète de points d'accès Wi-Fi haute performance pour l'automatisation de bureau et les applications métier.",
      features: [
        "Détectez et configurez les points d'accès et commutateurs à distance",
        "Choisissez la livraison, l'installation et le câblage optionnels",
        "Obtenez un support à distance et une maintenance sur site"
      ]
    },
    {
      title: "Tout-en-un",
      description: "Utilisez un seul dispositif (Meraki MX) pour LAN, WAN et sécurité.",
      features: [
        "Les dispositifs WAN Meraki sont à la fois des points de terminaison SD-WAN et des pare-feu de nouvelle génération. Certains modèles Meraki incluent un commutateur LAN et des points d'accès sans fil natifs dans la même boîte physique, parfait pour connecter de petits sites avec sécurité et performance réseau"
      ]
    },
    {
      title: "Intégration facile des bâtiments intelligents",
      description: "Augmentez la sécurité de vos sites à distance.",
      features: [
        "Déployez des capteurs pour détecter les fuites d'eau et les intrusions et pour surveiller la température",
        "Installez des caméras intelligentes",
        "Utilisez un service de géolocalisation"
      ]
    }
  ],
  steps: [
    {
      title: "Définition de l'architecture",
      description: "Nos experts conçoivent l'infrastructure Meraki LAN/WAN selon vos besoins"
    },
    {
      title: "Configuration des équipements",
      description: "Nos ingénieurs effectuent le provisioning des équipements dans le tableau de bord Meraki"
    },
    {
      title: "Installation sur site",
      description: "Nos ingénieurs installent les dispositifs Meraki et effectuent la validation technique du service"
    },
    {
      title: "Maintenance de l'infrastructure",
      description: "Notre help desk vous donne accès aux experts techniques de niveau 2/3 pour les problèmes logiciels. Un ingénieur sera envoyé sur votre site avec une unité de rechange en cas de défaillance matérielle"
    }
  ],
  whyOrange: [
    {
      title: "Support technique",
      description: "Vous bénéficiez d'une intervention rapide à distance et/ou sur site."
    },
    {
      title: "Accompagnement",
      description: "Vous recevez des conseils sur l'architecture à déployer au sein de votre organisation."
    },
    {
      title: "Mise en service à distance",
      description: "Votre équipe d'experts Orange Business permet la mise en service à distance pour plus de flexibilité."
    },
    {
      title: "Formation",
      description: "Vous pouvez améliorer vos connaissances LAN/SD-WAN selon le package auquel vous avez souscrit."
    }
  ],
  partners: {
    title: "Nos partenaires",
    description: "Cisco Meraki, partenariat de 25 ans pour créer les réseaux de demain."
  },
  cta: {
    title: "Prêt à transformer votre infrastructure réseau ?",
    description: "Découvrez comment Flexible SD-Branch peut révolutionner votre approche de l'infrastructure réseau avec flexibilité, sécurité et performance.",
    button: "Demander une démonstration"
  }
};

export default function FlexibleSDBranchProductPage() {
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
    productKey: 'flexible-sd-branch',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

  // Récupérer les informations produit pour le panier
  const product = getProductById('flexible-sd-branch');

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
            Réseau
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
            offerId="flexible-sd-branch" 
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

      {/* Offer Detail Section */}
      <section id="detail-offre" className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.lanWanTitle}
            </h2>
          </div>

          <div className="bg-white dark:bg-grey-900 rounded-3xl p-8 shadow-sm transition-colors duration-300">
            <h3 className="text-2xl font-medium text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">Flexible SD-Branch</h3>
            <p className="text-grey-600 dark:text-grey-400 mb-8 leading-relaxed transition-colors duration-300">
              Flexible SD-Branch fournit une solution de connectivité basée sur le cloud, single-pane-of-glass pour répondre aux besoins de connectivité LAN et/ou WAN simples de vos succursales ou sites de vente au détail.
            </p>
            
            <div className="grid md:grid-cols-2 gap-6">
              {content.keyFeatures.map((feature: any, index: number) => (
                <div key={index} className="flex items-start">
                  <div className="w-10 h-10 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-xl flex items-center justify-center mr-4 flex-shrink-0 transition-colors duration-300">
                    <Icon name={['wifi', 'network', 'router', 'security', 'settings'][index] as any} size={20} className="text-digital-orange-1" />
                  </div>
                  <div>
                    <h5 className="font-medium text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">{feature.title}</h5>
                    <p className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.supportLifecycleTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 transition-colors duration-300">{content.sectionTitles.thinkBuildRun}</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {content.steps.map((step: any, index: number) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 bg-digital-orange-1 rounded-xl flex items-center justify-center mb-6 mx-auto text-white font-medium">
                  {index + 1}
                </div>
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{step.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section id="exemple" className="bg-grey-900 text-white py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light mb-6">
              {content.sectionTitles.useCasesTitle}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {content.useCases.map((useCase: any, index: number) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
                <h3 className="font-medium text-white mb-4">{useCase.title}</h3>
                <p className="text-white/80 mb-6 leading-relaxed">{useCase.description}</p>
                <div className="space-y-3">
                  {useCase.features.map((feature: string, featureIndex: number) => (
                    <div key={featureIndex} className="flex items-start">
                      <Icon name="check" size={16} className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-white/90">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.benefitsSectionTitle}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {content.benefits.map((benefit: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300 border border-grey-100 dark:border-grey-800">
                <div className="w-12 h-12 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-xl flex items-center justify-center mb-6 transition-colors duration-300">
                  <Icon name={['monitoring', 'security', 'gauge', 'settings'][index] as any} size={24} className="text-digital-orange-1" />
                </div>
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{benefit.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Orange Business Section */}
      <section className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.whyOrangeTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-3xl mx-auto transition-colors duration-300">
              {content.sectionTitles.orangeSupport}
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {content.whyOrange.map((reason: any, index: number) => (
              <div key={index} className="text-center">
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{reason.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{reason.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.partnersTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 transition-colors duration-300">
              {content.partners.description}
            </p>
          </div>
          
          <div className="bg-grey-100 dark:bg-grey-800 rounded-3xl p-12 flex items-center justify-center transition-colors duration-300">
            <div className="text-center">
              <div className="w-16 h-16 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors duration-300">
                <Icon name="network" size={32} className="text-digital-orange-1" />
              </div>
              <p className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{content.sectionTitles.ciscoMeraki}</p>
            </div>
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