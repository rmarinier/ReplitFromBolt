import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Icon } from '../components/IconLibrary';
import { usePersistentTranslation } from '../hooks/usePersistentTranslation';
import PersonaSummaryCard from '../components/PersonaSummaryCard';
import TranslationIndicator from '../components/TranslationIndicator';
import { useAutoTranslationContext } from '../components/AutoTranslationProvider';

// Contenu original en français
const originalContent = {
  title: "Services Professionnels",
  subtitle: "Accompagnement expert pour votre transformation numérique et l'optimisation de vos infrastructures IT",
  sectionTitles: {
    servicesTitle: "Notre gamme de services professionnels",
    methodologyTitle: "Notre méthodologie éprouvée",
    benefitsSectionTitle: "Les avantages de nos Services Professionnels",
    discoverButton: "Découvrir nos Services",
    videoSubtitle: "Services Professionnels en action",
    servicesDescription: "De la stratégie à l'implémentation, nos experts vous accompagnent à chaque étape de votre transformation numérique",
    methodologyDescription: "Une approche structurée en 4 étapes pour garantir le succès de vos projets",
    showLess: "Voir moins",
    showMore: "Voir plus"
  },
  presentation: {
    title: "Expertise et conseil pour accélérer votre transformation",
    description: "Nos services professionnels vous accompagnent dans votre transformation numérique avec une expertise technique et métier reconnue.",
    details: "De l'audit initial à la mise en œuvre complète, nos experts vous guident à chaque étape pour garantir le succès de vos projets IT et maximiser votre retour sur investissement."
  },
  services: [
    {
      title: "Conseil et Stratégie IT",
      description: "Définition de votre stratégie IT et accompagnement dans vos choix technologiques",
      features: [
        "Audit et diagnostic de l'existant",
        "Définition de la roadmap technologique",
        "Conseil en architecture IT",
        "Étude de faisabilité et ROI",
        "Accompagnement dans la prise de décision"
      ]
    },
    {
      title: "Intégration et Migration",
      description: "Services d'intégration et de migration pour une transition en douceur",
      features: [
        "Migration vers le cloud",
        "Intégration de systèmes",
        "Migration de données",
        "Tests et validation",
        "Formation des équipes"
      ]
    },
    {
      title: "Gestion de Projet",
      description: "Pilotage et coordination de vos projets IT complexes",
      features: [
        "Management de projet IT",
        "Coordination des équipes",
        "Suivi des livrables",
        "Gestion des risques",
        "Reporting et communication"
      ]
    },
    {
      title: "Support et Maintenance",
      description: "Services de support technique et maintenance préventive",
      features: [
        "Support technique 24/7",
        "Maintenance préventive",
        "Monitoring proactif",
        "Gestion des incidents",
        "Optimisation continue"
      ]
    }
  ],
  methodology: [
    {
      title: "Analyse",
      description: "Audit complet de votre environnement IT et identification des besoins"
    },
    {
      title: "Conception",
      description: "Élaboration de la solution optimale adaptée à vos contraintes"
    },
    {
      title: "Implémentation",
      description: "Déploiement de la solution avec accompagnement de vos équipes"
    },
    {
      title: "Optimisation",
      description: "Suivi et amélioration continue pour maximiser les bénéfices"
    }
  ],
  benefits: [
    {
      title: "Expertise reconnue",
      description: "Bénéficiez de l'expertise de nos consultants certifiés et de notre expérience terrain."
    },
    {
      title: "Approche personnalisée",
      description: "Solutions sur mesure adaptées à votre secteur d'activité et vos contraintes spécifiques."
    },
    {
      title: "Réduction des risques",
      description: "Minimisez les risques projet grâce à notre méthodologie éprouvée et notre expérience."
    },
    {
      title: "Transfert de compétences",
      description: "Formation et montée en compétences de vos équipes pour l'autonomie opérationnelle."
    },
    {
      title: "ROI optimisé",
      description: "Maximisez votre retour sur investissement avec des solutions efficaces et pérennes."
    }
  ],
  cta: {
    title: "Prêt à accélérer votre transformation ?",
    description: "Découvrez comment nos Services Professionnels peuvent vous accompagner dans la réussite de vos projets IT.",
    button: "Demander une consultation"
  }
};

export default function ProfessionalServicesProductPage() {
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
    productKey: 'professional-services',
    sourceLanguage: 'fr',
    enableAutoTranslation: isAutoTranslationEnabled,
    preGenerateAll: false
  });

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
            Services Professionnels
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
            offerId="professional-services" 
            className="max-w-2xl mx-auto"
          />

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button className="bg-digital-orange-1 text-white px-8 py-4 rounded-xl font-medium hover:bg-digital-orange-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
              {content.sectionTitles.discoverButton}
            </button>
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
              {content.sectionTitles.servicesTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-4xl mx-auto leading-relaxed transition-colors duration-300">
              {content.sectionTitles.servicesDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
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
                      {expandedSection === `service-${index}` ? content.sectionTitles.showLess : content.sectionTitles.showMore}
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

      {/* Methodology Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {content.sectionTitles.methodologyTitle}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 transition-colors duration-300">
              {content.sectionTitles.methodologyDescription}
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {content.methodology.map((step: any, index: number) => (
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

      {/* Benefits Section */}
      <section className="bg-grey-50 dark:bg-grey-800 py-20 px-6 transition-colors duration-300">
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
                  <Icon name={['award', 'target', 'shield', 'users', 'trending'][index] as any} size={24} className="text-digital-orange-1" />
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
          <button className="bg-digital-orange-1 text-white px-8 py-4 rounded-xl font-medium hover:bg-digital-orange-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
            {content.cta.button}
          </button>
        </div>
      </section>
    </div>
  );
}