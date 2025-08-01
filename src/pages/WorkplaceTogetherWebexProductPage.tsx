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
  title: "Workplace Together [Webex]",
  subtitle: "Outils de téléphonie et collaboration Cisco gérés par Orange",
  sectionTitles: {
    servicesSelectionTitle: "Choisissez les services qui vous conviennent",
    ctaSectionTitle: "Prêt à transformer votre environnement de travail ?",
    discoverButton: "Découvrir Workplace Together",
    videoSubtitle: "Workplace Together en action",
    servicesDescription: "En combinant toute la puissance de la plateforme cloud Webex, les appels globaux Orange et un service Orange \"à la carte\", vous disposez de tout ce dont vous avez besoin pour collaborer efficacement.",
    ctaDescription: "Découvrez comment Workplace Together [Webex] peut révolutionner votre façon de collaborer avec des outils modernes et sécurisés.",
    ctaButton: "Demander une démonstration",
    showLess: "Voir moins",
    showMore: "Voir plus"
  },
  presentation: {
    title: "Collaboration transparente et sécurisée dans un environnement hybride et cloud",
    description: "Les changements continus dans la façon dont les gens travaillent ont transformé de façon permanente les relations des employés avec leurs attentes de travail. Le travail hybride peut être une grande opportunité mais aussi un grand risque sans les bons outils ou une mise en œuvre appropriée."
  },
  services: [
    {
      title: "Téléphonie d'entreprise",
      description: "Webex Calling, votre service de téléphonie cloud complet avec une qualité vocale de niveau opérateur, disponible dans le monde entier",
      features: [
        "Fonctionnalités de téléphonie enrichies",
        "Connecteur Teams disponible",
        "Réponse vocale interactive, regroupement d'appels, gestion de file d'attente",
        "Équipements de téléphonie et visioconférence : large gamme de téléphones IP et dispositifs DECT"
      ]
    },
    {
      title: "Visioconférence",
      description: "Webex Meetings, votre service de réunion tout-en-un et sécurisé pour la collaboration en ligne depuis n'importe où dans le monde",
      features: [
        "Visioconférence interactive avec IA",
        "Réunions collaboratives accessibles à tous, partout",
        "De 1 000 à 100 000 participants",
        "Plateforme hautement sécurisée",
        "Pont audio natif intégré dans la solution"
      ]
    },
    {
      title: "Relations client",
      description: "Webex Contact Center, la pierre angulaire de votre expérience client",
      features: [
        "Omnicanal",
        "Profondément intégré avec Webex collaboration Calling et Meeting",
        "Équipé pour tous les besoins métier des clients"
      ]
    },
    {
      title: "Équipements de visioconférence",
      description: "Dispositifs Webex : ordinateurs, smartphones et tablettes Cisco, adaptés à chaque situation pour rester connecté",
      features: [
        "Richesse des terminaux Cisco",
        "Gestion centralisée des dispositifs"
      ]
    }
  ]
};

export default function WorkplaceTogetherWebexProductPage() {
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
    productKey: 'workplace-together-webex',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

  // Récupérer les informations produit pour le panier
  const product = getProductById('workplace-together-webex');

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
            Collaboration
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
            offerId="workplace-together-webex" 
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
              {content.sectionTitles.servicesSelectionTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-4xl mx-auto leading-relaxed transition-colors duration-300">
              {content.sectionTitles.servicesDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.services.map((service: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-medium text-grey-900 dark:text-grey-100 mb-4 transition-colors duration-300">{service.title}</h3>
                <p className="text-grey-600 dark:text-grey-400 mb-6 leading-relaxed transition-colors duration-300">{service.description}</p>
                
                <div className="space-y-3">
                  {service.features.slice(0, 3).map((feature: string, featureIndex: number) => (
                    <div key={featureIndex} className="flex items-start">
                      <Icon name="check" size={16} className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-grey-700 dark:text-grey-300 text-sm transition-colors duration-300">{feature}</span>
                    </div>
                  ))}
                </div>

                {service.features.length > 3 && (
                  <button
                    onClick={() => toggleSection(`service-${index}`)}
                    className="mt-4 text-digital-orange-1 font-medium flex items-center hover:text-digital-orange-2 transition-colors"
                  >
                    {expandedSection === `service-${index}` ? content.sectionTitles.showLess : content.sectionTitles.showMore}
                    {expandedSection === `service-${index}` ? <ChevronUp className="ml-2" size={16} /> : <ChevronDown className="ml-2" size={16} />}
                  </button>
                )}

                {expandedSection === `service-${index}` && service.features.length > 3 && (
                  <div className="mt-4 pt-4 border-t border-grey-200 dark:border-grey-700 space-y-3 transition-colors duration-300">
                    {service.features.slice(3).map((feature: string, featureIndex: number) => (
                      <div key={featureIndex} className="flex items-start">
                        <Icon name="check" size={16} className="text-digital-orange-1 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-grey-700 dark:text-grey-300 text-sm transition-colors duration-300">{feature}</span>
                      </div>
                    ))}
                  </div>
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