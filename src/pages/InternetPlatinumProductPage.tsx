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
  title: "Internet Platinum",
  subtitle: "Internet Platinum offre un accès Internet dédié avec 100% de bande passante garantie sur le réseau Orange",
  sectionTitles: {
    premiumServiceTitle: "Service Internet premium pour entreprises",
    ctaSectionTitle: "Prêt à transformer votre connectivité Internet ?",
    discoverButton: "Découvrir Internet Platinum",
    videoSubtitle: "Internet Platinum en action",
    premiumServiceDescription: "Internet Platinum offre un accès Internet dédié de haute qualité avec 100% de bande passante garantie sur le réseau Orange. Il garantit une connectivité fiable et sécurisée et des services à valeur ajoutée comme la gestion DNS et la surveillance proactive pour les multinationales.",
    ctaDescription: "Découvrez comment Internet Platinum peut révolutionner votre accès Internet avec performance, sécurité et fiabilité garanties.",
    ctaButton: "Demander une démonstration"
  },
  presentation: {
    title: "Internet dédié alimenté par le réseau Orange",
    description: "Orange Business présente Internet Platinum, notre service Internet premium conçu et adapté pour les entreprises multinationales dans le monde entier, avec surveillance proactive et garantie de disponibilité 100% idéale pour soutenir votre transformation numérique."
  },
  services: [
    {
      title: "Accès Internet dédié",
      description: "Fournit une bande passante dédiée de haute qualité avec une portée mondiale",
      features: [
        "Bande passante garantie de haute qualité",
        "Connectivité globale",
        "Performance fiable et cohérente"
      ]
    },
    {
      title: "Services à valeur ajoutée",
      description: "Inclut la gestion DNS, l'enregistrement d'adresses IP et la surveillance proactive",
      features: [
        "Diversité complète des chemins",
        "Continuité – Dual, Dual Load Balancing",
        "Routage BGP-4 et multi-homing",
        "IPv6 dual stack",
        "Enregistrement d'adresses IP",
        "Gestion DNS",
        "Surveillance proactive du réseau et rapports"
      ]
    },
    {
      title: "Sécurité complète",
      description: "Offre une protection robuste avec atténuation DDoS et pratiques de réseau sécurisées",
      features: [
        "Atténuation DDoS",
        "Pratiques de réseau sécurisées",
        "Gestion proactive des incidents 24/7"
      ]
    }
  ]
};

export default function InternetPlatinumProductPage() {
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
    productKey: 'internet-platinum',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

  // Récupérer les informations produit pour le panier
  const product = getProductById('internet-platinum');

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
            Connectivité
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
            offerId="internet-platinum" 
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
              {content.sectionTitles.premiumServiceTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-4xl mx-auto leading-relaxed transition-colors duration-300">
              {content.sectionTitles.premiumServiceDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {content.services.map((service: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300">
                <h3 className="text-xl font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{service.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 mb-6 leading-relaxed transition-colors duration-300">{service.description}</p>
                
                <div className="space-y-3">
                  {service.features.slice(0, 3).map((feature: string, featureIndex: number) => (
                    <div key={featureIndex} className="flex items-start">
                      <Icon name="check" size={16} className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-grey-700 dark:text-grey-300 transition-colors duration-300">{feature}</span>
                    </div>
                  ))}
                </div>

                {service.features.length > 3 && (
                  <>
                    <button
                      onClick={() => toggleSection(`service-${index}`)}
                      className="mt-6 text-digital-orange-1 font-medium flex items-center hover:text-digital-orange-2 transition-colors"
                    >
                      {expandedSection === `service-${index}` ? 'Voir moins' : 'Voir plus'}
                      {expandedSection === `service-${index}` ? <ChevronUp className="ml-2" size={16} /> : <ChevronDown className="ml-2" size={16} />}
                    </button>

                    {expandedSection === `service-${index}` && (
                      <div className="mt-6 pt-6 border-t border-grey-200 dark:border-grey-700 space-y-3 transition-colors duration-300">
                        {service.features.slice(3).map((feature: string, featureIndex: number) => (
                          <div key={featureIndex} className="flex items-start">
                            <Icon name="check" size={16} className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" />
                            <span className="text-grey-700 dark:text-grey-300 transition-colors duration-300">{feature}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
            {content.sectionTitles.ctaSectionTitle}
          </h2>
          <p className="text-lg text-grey-600 dark:text-grey-400 mb-12 leading-relaxed transition-colors duration-300">
            {content.sectionTitles.ctaDescription}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-digital-orange-1 text-white px-8 py-4 rounded-xl font-medium hover:bg-digital-orange-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
              {content.sectionTitles.ctaButton}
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