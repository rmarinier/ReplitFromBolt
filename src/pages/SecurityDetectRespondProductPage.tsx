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
  title: "Security Detect & Respond",
  subtitle: "Une cybersécurité complète en détectant les menaces en temps réel et en répondant rapidement pour minimiser les dommages",
  sectionTitles: {
    solutionsTitle: "Solutions de cybersécurité pour la détection et la réponse",
    processTitle: "Detect and Respond en 4 étapes",
    applicationsTitle: "Applications pratiques de Detect and Respond",
    benefitsSectionTitle: "Avantages de notre solution Detect and Respond",
    lifecycleTitle: "Accompagnement tout au long du cycle de vie des menaces",
    discoverButton: "Découvrir Security Detect & Respond",
    videoSubtitle: "Security Detect & Respond en action",
    solutionsDescription: "Detect and Respond offre une détection des menaces en temps réel et une réponse rapide aux incidents, avec une surveillance 24/7, une intelligence avancée des menaces et des capacités de réponse active."
  },
  presentation: {
    title: "Détectez et répondez aux menaces de cybersécurité rapidement et efficacement",
    description: "Detect and Respond est une suite complète de services de cybersécurité qui identifie les menaces en temps réel et répond rapidement pour minimiser les dommages.",
    details: "Les avantages clés incluent la surveillance des menaces 24/7, l'intelligence avancée et la gestion efficace des incidents pour une récupération rapide et un impact réduit des cyberattaques."
  },
  services: [
    {
      title: "Detect",
      description: "Détection des menaces en temps réel et visibilité complète",
      features: [
        "Détection des menaces en temps réel : Identifiez instantanément les risques de cybersécurité avec une surveillance 24/7",
        "Visibilité complète : Obtenez des insights à l'intérieur et à l'extérieur de votre organisation en utilisant l'intelligence avancée des menaces",
        "Mesures proactives : Détectez et analysez les alertes et les anomalies de comportement pour prévenir les attaques"
      ]
    },
    {
      title: "Respond",
      description: "Réponse rapide aux incidents, gestion efficace des incidents et récupération rapide",
      features: [
        "Réponse rapide aux incidents : Mettez en œuvre des actions immédiates pour contenir et atténuer les menaces",
        "Gestion efficace des incidents : Optimisez les ressources et réduisez les coûts avec une gestion efficace des incidents",
        "Récupération rapide : Assurez un retour rapide aux opérations normales avec un impact minimal"
      ]
    }
  ],
  process: [
    {
      title: "Détection des menaces",
      description: "Les experts Orange mettent en place une surveillance 24/7 pour identifier les risques de cybersécurité en temps réel en utilisant l'intelligence avancée des menaces."
    },
    {
      title: "Analyse des alertes",
      description: "Orange Cyberdefense aide vos équipes à analyser les alertes et les anomalies de comportement, fournissant une visibilité complète pour détecter les menaces potentielles."
    },
    {
      title: "Réponse aux incidents",
      description: "Nous sommes capables de répondre rapidement aux menaces identifiées avec des actions immédiates pour contenir et atténuer leur impact."
    },
    {
      title: "Récupération et optimisation",
      description: "Nos équipes gèrent les incidents efficacement, assurant une récupération rapide et un impact minimal, tout en optimisant les ressources pour les menaces futures."
    }
  ],
  useCases: [
    {
      title: "Répondre aux incidents de cybersécurité",
      description: "Lorsqu'une violation de données soudaine se produit, les experts Orange analysent rapidement l'incident, contiennent la violation et mettent en œuvre des mesures pour prévenir les occurrences futures.",
      benefits: [
        "Assure une perturbation minimale",
        "Aide à maintenir l'intégrité de sécurité de votre organisation"
      ]
    },
    {
      title: "Récupérer des attaques de ransomware",
      description: "En cas d'attaque de ransomware, nos équipes atténuent rapidement l'impact, récupèrent les données chiffrées et restaurent les opérations normales avec un temps d'arrêt minimal.",
      benefits: [
        "Minimise les dommages",
        "Aide votre organisation à reprendre efficacement les activités régulières"
      ]
    }
  ],
  benefits: [
    {
      title: "Améliorer la sécurité",
      description: "Obtenez une visibilité complète et détectez les menaces à l'intérieur et à l'extérieur de votre organisation."
    },
    {
      title: "Répondre rapidement",
      description: "Utilisez la surveillance 24/7 et les options de réponse active pour atténuer rapidement les menaces."
    },
    {
      title: "Optimiser les ressources",
      description: "Économisez du temps et réduisez les coûts avec une gestion efficace des incidents et une intelligence avancée des menaces."
    }
  ],
  lifecycle: [
    {
      title: "Anticiper",
      description: "Anticipez les dernières cybermenaces et prévenez les risques numériques. Orange Cyberdefense investit massivement dans la recherche et développement et fournit des services de renseignement qui peuvent être utilisés comme input pour définir les domaines de focus d'une stratégie de sécurité."
    },
    {
      title: "Identifier",
      description: "Nos services de conseil et gérés vous aident à analyser votre stratégie, identifier et gérer les risques, assurer la conformité et définir votre feuille de route de sécurité."
    },
    {
      title: "Protéger",
      description: "Protégez votre organisation avec la bonne technologie et expertise. Orange Cyberdefense fournit une protection dans plusieurs domaines."
    },
    {
      title: "Détecter et Répondre",
      description: "Nous vous aidons à détecter les cyberattaques grâce à l'analyse des alertes et des anomalies de comportement et à répondre avec des plans de confinement et de remédiation appropriés."
    }
  ],
  cta: {
    title: "Prêt à détecter et répondre aux cybermenaces ?",
    description: "Découvrez comment Security Detect & Respond peut révolutionner votre approche de la cybersécurité avec une détection en temps réel et une réponse rapide.",
    button: "Demander une démonstration"
  }
};

export default function SecurityDetectRespondProductPage() {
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
    productKey: 'security-detect-respond',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

  // Récupérer les informations produit pour le panier
  const product = getProductById('security-detect-respond');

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
            offerId="security-detect-respond" 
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
              {content.sectionTitles.solutionsTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-4xl mx-auto leading-relaxed transition-colors duration-300">
              {content.sectionTitles.solutionsDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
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
          
          <div className="grid md:grid-cols-4 gap-8">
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
              {content.sectionTitles.applicationsTitle}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {content.useCases.map((useCase: any, index: number) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
                <h3 className="font-medium text-white mb-4">{useCase.title}</h3>
                <p className="text-white/90 mb-6 leading-relaxed">{useCase.description}</p>
                <div className="space-y-3">
                  {useCase.benefits.map((benefit: string, benefitIndex: number) => (
                    <div key={benefitIndex} className="flex items-start">
                      <Icon name="check" size={16} className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-white/90">{benefit}</span>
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
          
          <div className="grid md:grid-cols-3 gap-8">
            {content.benefits.map((benefit: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300 border border-grey-100 dark:border-grey-800">
                <div className="w-12 h-12 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-xl flex items-center justify-center mb-6 transition-colors duration-300">
                  <Icon name={['security', 'zap', 'settings'][index] as any} size={24} className="text-digital-orange-1" />
                </div>
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{benefit.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lifecycle Section */}
      <section className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.lifecycleTitle}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {content.lifecycle.map((phase: any, index: number) => (
              <div key={index} className="text-center">
                <h3 className="font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{phase.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 leading-relaxed transition-colors duration-300">{phase.description}</p>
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
    </div>
  );
}