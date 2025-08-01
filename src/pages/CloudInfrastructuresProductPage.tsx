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
  title: "Cloud Infrastructures",
  subtitle: "Gagnez en agilité, résilience et performance avec le cloud",
  sectionTitles: {
    presentation: "Accélérez votre transformation avec le cloud",
    services: "Pilotez votre transformation avec le cloud",
    benefits: "Les avantages de nos solutions Cloud Infrastructures",
    discoverButton: "Découvrir Cloud Infrastructures",
    videoSubtitle: "Cloud Infrastructures en action",
    ctaTitle: "Prêt à transformer votre infrastructure cloud ?",
    ctaDescription: "Découvrez comment nos solutions Cloud Infrastructures peuvent accélérer votre transformation numérique avec agilité, sécurité et performance."
  },
  presentation: {
    title: "Accélérez votre transformation avec le cloud",
    description: "Le cloud offre des ressources informatiques virtualisées à la demande, éliminant les investissements matériels substantiels tout en stimulant la compétitivité et la productivité.",
    details: "En tant que pierre angulaire de votre transformation numérique, il protège vos données et accélère la création de valeur."
  },
  services: [
    {
      title: "Cloud Avenue",
      description: "Une solution IaaS de nouvelle génération exploitant la technologie VMware et les serveurs HPE, disponible en configurations partagées et dédiées, avec des options de libre-service ou de services entièrement gérés.",
      features: [
        "Hébergement en France, conforme RGPD",
        "Migration accélérée des applications avec l'approche Lift and Shift",
        "Configurations de reprise après sinistre",
        "Tarification à l'usage"
      ]
    },
    {
      title: "Solutions Cloud Privé",
      description: "Un cloud privé hautement disponible, fiable et sécurisé hébergé dans nos centres de données et géré par nos experts pour répondre à vos besoins spécifiques.",
      features: [
        "Catalogue de services complet et flexible",
        "Architectures hyperconvergées pour tous types d'applications (legacy, base de données, cloud native)",
        "Hybridation avec les clouds publics leaders",
        "Infrastructures disponibles en France et à l'international"
      ]
    },
    {
      title: "Services de Colocation",
      description: "Hébergez vos équipements IT dans nos centres de données Orange modernes, écologiques et souverains.",
      features: [
        "Nos centres de données sont certifiés infrastructure équivalente Tier III+",
        "Sécurité avec contrôle d'accès, vidéosurveillance et support pour les équipes opérationnelles",
        "Tarification modulaire basée sur l'espace occupé, la demande d'énergie et la consommation énergétique"
      ]
    },
    {
      title: "Multicloud Ready",
      description: "Une solution de revente pour les services cloud publics de nos partenaires Amazon Web Services, Microsoft et Google Cloud, combinée avec nos services de support.",
      features: [
        "Un seul contact, contrat et facture",
        "Services de support : analyse, sélection cloud, migration et gestion",
        "Espace de gestion centralisé"
      ]
    },
    {
      title: "Services Professionnels et Conseil",
      description: "Nos services de transition et transformation sont conçus pour guider en douceur votre organisation à travers les changements technologiques, complétés par une assistance experte pour résoudre les défis d'infrastructure complexes.",
      features: [
        "Audit et conseil en sécurité",
        "Évaluation et outils FinOps",
        "Projet de migration de bout en bout, dans les temps et le budget"
      ]
    }
  ],
  benefits: [
    {
      title: "Agilité et flexibilité",
      description: "Adaptez rapidement vos ressources IT aux besoins changeants de votre entreprise avec des solutions cloud évolutives."
    },
    {
      title: "Réduction des coûts",
      description: "Éliminez les investissements matériels importants et optimisez vos dépenses IT avec des modèles de paiement à l'usage."
    },
    {
      title: "Sécurité et conformité",
      description: "Bénéficiez d'infrastructures sécurisées conformes aux réglementations européennes et françaises."
    },
    {
      title: "Performance optimisée",
      description: "Accédez à des infrastructures haute performance pour accélérer vos applications et services."
    }
  ],
  cta: {
    title: "Prêt à transformer votre infrastructure cloud ?",
    description: "Découvrez comment nos solutions Cloud Infrastructures peuvent accélérer votre transformation numérique avec agilité, sécurité et performance.",
    button: "Demander une démonstration"
  }
};

export default function CloudInfrastructuresProductPage() {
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
    productKey: 'cloud-infrastructures',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

  // Récupérer les informations produit pour le panier
  const product = getProductById('cloud-infrastructures');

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
            Cloud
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
            offerId="cloud-infrastructures" 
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
              {content.sectionTitles.services}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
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

      {/* Benefits Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.benefits}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {content.benefits.map((benefit: any, index: number) => (
              <div key={index} className="bg-white dark:bg-grey-900 rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300 border border-grey-100 dark:border-grey-800">
                <div className="w-12 h-12 bg-digital-orange-1/10 dark:bg-digital-orange-1/20 rounded-xl flex items-center justify-center mb-6 transition-colors duration-300">
                  <Icon name={['zap', 'gauge', 'security', 'trending'][index] as any} size={24} className="text-digital-orange-1" />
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
            {content.sectionTitles.ctaDescription}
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