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
  title: "Security Anticipate",
  subtitle: "Cybersécurité proactive : anticipez et prévenez les menaces numériques",
  sectionTitles: {
    proactiveSecurityTitle: "Cybersécurité proactive pour prévenir les menaces",
    additionalServicesTitle: "Services supplémentaires",
    processTitle: "Un processus en 5 étapes",
    useCasesTitle: "Cas d'usage pour les solutions Anticipate",
    benefitsSectionTitle: "Avantages des solutions Anticipate",
    discoverButton: "Découvrir Security Anticipate",
    videoSubtitle: "Security Anticipate en action",
    proactiveSecurityDescription: "Anticipate fournit une surveillance continue des menaces, une collecte d'intelligence avancée et une gestion des vulnérabilités, incluant World Watch pour l'analyse globale des menaces et Managed Vulnerability Intelligence pour identifier, prioriser et atténuer les risques."
  },
  presentation: {
    title: "Protégez votre entreprise des vulnérabilités de sécurité",
    description: "Orange Cyberdefense présente Anticipate, un ensemble de solutions de cybersécurité proactives conçues pour prévoir et prévenir les menaces numériques.",
    details: "Gardez une longueur d'avance sur les risques cyber avec une observation continue des menaces, une intelligence avancée et une gestion des vulnérabilités sur mesure. Cette solution de cybersécurité complète comprend la surveillance continue des menaces, l'intelligence avancée des menaces et la gestion proactive des vulnérabilités."
  },
  services: [
    {
      title: "World Watch Service",
      description: "Collecte et analyse complète de renseignements",
      features: [
        "Collecte et analyse les renseignements sur les menaces mondiales, géographiques et verticales",
        "Fournit des rapports exploitables avec des résumés exécutifs, des recommandations exploitables et des indicateurs de compromission",
        "Filtre les informations non pertinentes pour fournir des renseignements précis et opportuns"
      ]
    },
    {
      title: "Managed Vulnerability Intelligence",
      description: "Surveillance et gestion continues des vulnérabilités",
      features: [
        "Identifie les vulnérabilités en temps réel",
        "Priorise les vulnérabilités en fonction de la criticité et de l'impact potentiel",
        "Fournit des bulletins personnalisés avec une analyse détaillée et des mesures correctives",
        "Offre des informations contextuelles d'experts et des stratégies de remédiation"
      ]
    }
  ],
  additionalServices: [
    {
      title: "Portail de co-gestion",
      description: "Interface en temps réel pour configurer et surveiller votre gestion des vulnérabilités"
    },
    {
      title: "Revue de presse sécurité quotidienne",
      description: "Informations concernant les dernières actualités de cybersécurité"
    },
    {
      title: "Support d'experts",
      description: "Accès aux experts Orange Cyberdefense pour des conseils et un support"
    }
  ],
  process: [
    {
      title: "Configuration",
      description: "Orange Cyberdefense configure les paramètres de surveillance pour vous, garantissant un accès utilisateur personnalisé et des préférences d'alerte."
    },
    {
      title: "Détection",
      description: "Orange Cyberdefense surveille en continu vos systèmes d'information pour identifier de nouvelles vulnérabilités en temps réel, vous gardant protégé."
    },
    {
      title: "Analyse",
      description: "Orange Cyberdefense priorise les vulnérabilités identifiées, évaluant leur criticité et leurs impacts potentiels sur votre organisation."
    },
    {
      title: "Publication",
      description: "Orange Cyberdefense fournit des rapports détaillés avec des bulletins complets et des recommandations exploitables pour la remédiation."
    },
    {
      title: "Remédiation",
      description: "Nous mettons en œuvre des actions correctives, telles que l'application de correctifs ou de solutions de contournement, et surveillons leur efficacité pour garantir que votre sécurité reste intacte."
    }
  ],
  useCases: [
    {
      title: "Assurer la sécurité des infrastructures critiques dans la fabrication",
      description: "Protégez vos opérations de fabrication en utilisant les solutions Anticipate pour surveiller en continu les systèmes IT et OT pour les vulnérabilités. Recevez des rapports opportuns et des recommandations d'experts pour atténuer les risques et éviter les perturbations."
    },
    {
      title: "Prévenir la fraude numérique dans les services financiers",
      description: "Protégez votre institution financière contre les menaces persistantes avancées et la fraude. Les solutions Anticipate fournissent une intelligence continue des menaces et une gestion des vulnérabilités, vous aidant à garder une longueur d'avance sur les cybermenaces et à protéger les données des clients."
    },
    {
      title: "Sécuriser les données sensibles dans la santé",
      description: "Assurez la confidentialité et l'intégrité des données des patients avec une surveillance en temps réel et une analyse détaillée des menaces. Les solutions Anticipate vous aident à prioriser et à traiter rapidement les vulnérabilités tout en respectant les exigences réglementaires."
    }
  ],
  benefits: [
    {
      title: "Améliorer la protection",
      description: "Tirez parti de la surveillance continue et de l'intelligence avancée pour garder une longueur d'avance sur les cybermenaces, garantissant la sécurité de vos systèmes."
    },
    {
      title: "Prioriser les actions",
      description: "Recevez des recommandations d'experts opportunes pour prioriser les vulnérabilités critiques et vous concentrer sur vos problèmes les plus pressants."
    },
    {
      title: "Assurer la conformité",
      description: "Restez conforme aux exigences réglementaires grâce à une analyse détaillée des menaces et des stratégies efficaces de gestion des risques."
    },
    {
      title: "Atténuer les risques",
      description: "Mettez en œuvre des mesures proactives pour atténuer les risques, réduisant la probabilité de perturbations commerciales et protégeant votre réputation."
    },
    {
      title: "Obtenir des insights",
      description: "Utilisez des rapports complets et des renseignements exploitables pour prendre des décisions éclairées et renforcer votre posture de sécurité globale."
    }
  ],
  cta: {
    title: "Prêt à anticiper les menaces cybersécurité ?",
    description: "Découvrez comment Security Anticipate peut révolutionner votre approche de la cybersécurité avec une protection proactive et une intelligence avancée.",
    button: "Demander une démonstration"
  }
};

export default function SecurityAnticipateProductPage() {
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
    productKey: 'security-anticipate',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

  // Récupérer les informations produit pour le panier
  const product = getProductById('security-anticipate');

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
            Cybersécurité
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
            offerId="security-anticipate" 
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

      {/* Services Section */}
      <section id="detail-offre" className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.proactiveSecurityTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-4xl mx-auto leading-relaxed transition-colors duration-300">
              {content.sectionTitles.proactiveSecurityDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {content.services.map((service: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300">
                <h3 className="text-xl font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{service.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 mb-6 leading-relaxed transition-colors duration-300">{service.description}</p>
                
                <div className="space-y-3">
                  {service.features.map((feature: string, featureIndex: number) => (
                    <div key={featureIndex} className="flex items-start">
                      <Icon name="check" size={16} className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-grey-700 dark:text-grey-300 transition-colors duration-300">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Additional Services */}
          <div className="text-center mb-12">
            <h3 className="text-2xl font-light text-grey-900 dark:text-grey-100 mb-8 transition-colors duration-300">{content.sectionTitles.additionalServicesTitle}</h3>
            <div className="grid md:grid-cols-3 gap-6">
              {content.additionalServices.map((service: any, index: number) => (
                <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-6 shadow-sm transition-colors duration-300">
                  <h4 className="font-medium text-grey-900 dark:text-grey-100 mb-3 transition-colors duration-300">{service.title}</h4>
                  <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{service.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.processTitle}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-5 gap-8">
            {content.process.map((step: any, index: number) => (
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
          
          <div className="grid md:grid-cols-3 gap-8">
            {content.useCases.map((useCase: any, index: number) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
                <h3 className="font-medium text-white mb-4">{useCase.title}</h3>
                <p className="text-white/90 leading-relaxed">{useCase.description}</p>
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
          
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8">
            {content.benefits.map((benefit: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300 border border-grey-100 dark:border-grey-800">
                <div className="w-12 h-12 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-xl flex items-center justify-center mb-6 transition-colors duration-300">
                  <Icon name={['security', 'target', 'check', 'shield', 'lightbulb'][index] as any} size={24} className="text-digital-orange-1" />
                </div>
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{benefit.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{benefit.description}</p>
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