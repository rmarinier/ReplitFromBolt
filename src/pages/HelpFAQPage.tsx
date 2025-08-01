import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronUp, MessageCircle, Phone, Mail, Book, Settings, Shield, Cloud, Users, Globe, Zap, HelpCircle, ExternalLink, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Icon } from '../components/IconLibrary';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
}

interface FAQCategory {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
}

export default function HelpFAQPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [filteredFAQs, setFilteredFAQs] = useState<FAQItem[]>([]);

  // Categories
  const categories: FAQCategory[] = [
    {
      id: 'general',
      title: t('helpFAQ.categories.general.title'),
      description: t('helpFAQ.categories.general.description'),
      icon: HelpCircle,
      color: 'bg-blue-500'
    },
    {
      id: 'live-intelligence',
      title: 'Live Intelligence',
      description: t('helpFAQ.categories.liveIntelligence.description'),
      icon: Zap,
      color: 'bg-purple-500'
    },
    {
      id: 'security',
      title: t('helpFAQ.categories.security.title'),
      description: t('helpFAQ.categories.security.description'),
      icon: Shield,
      color: 'bg-red-500'
    },
    {
      id: 'cloud',
      title: t('helpFAQ.categories.cloud.title'),
      description: t('helpFAQ.categories.cloud.description'),
      icon: Cloud,
      color: 'bg-green-500'
    },
    {
      id: 'network',
      title: t('helpFAQ.categories.network.title'),
      description: t('helpFAQ.categories.network.description'),
      icon: Globe,
      color: 'bg-indigo-500'
    },
    {
      id: 'collaboration',
      title: t('helpFAQ.categories.collaboration.title'),
      description: t('helpFAQ.categories.collaboration.description'),
      icon: Users,
      color: 'bg-orange-500'
    },
    {
      id: 'billing',
      title: t('helpFAQ.categories.billing.title'),
      description: t('helpFAQ.categories.billing.description'),
      icon: Settings,
      color: 'bg-gray-500'
    }
  ];

  // FAQ Items
  const faqItems: FAQItem[] = [
    // Questions générales
    {
      id: 'what-is-orange-business',
      question: t('helpFAQ.faqs.whatIsOrangeBusiness.question'),
      answer: t('helpFAQ.faqs.whatIsOrangeBusiness.answer'),
      category: 'general',
      tags: ['orange', 'business', 'services']
    },
    {
      id: 'how-to-contact-support',
      question: t('helpFAQ.faqs.howToContactSupport.question'),
      answer: t('helpFAQ.faqs.howToContactSupport.answer'),
      category: 'general',
      tags: ['support', 'contact', 'aide']
    },
    {
      id: 'service-availability',
      question: t('helpFAQ.faqs.serviceAvailability.question'),
      answer: t('helpFAQ.faqs.serviceAvailability.answer'),
      category: 'general',
      tags: ['disponibilité', 'service', 'horaires']
    },

    // Live Intelligence
    {
      id: 'what-is-live-intelligence',
      question: t('helpFAQ.faqs.whatIsLiveIntelligence.question'),
      answer: t('helpFAQ.faqs.whatIsLiveIntelligence.answer'),
      category: 'live-intelligence',
      tags: ['ia', 'intelligence artificielle', 'live intelligence']
    },
    {
      id: 'live-intelligence-pricing',
      question: t('helpFAQ.faqs.liveIntelligencePricing.question'),
      answer: t('helpFAQ.faqs.liveIntelligencePricing.answer'),
      category: 'live-intelligence',
      tags: ['prix', 'tarif', 'coût']
    },
    {
      id: 'live-intelligence-security',
      question: t('helpFAQ.faqs.liveIntelligenceSecurity.question'),
      answer: t('helpFAQ.faqs.liveIntelligenceSecurity.answer'),
      category: 'live-intelligence',
      tags: ['sécurité', 'données', 'confidentialité']
    },

    // Sécurité
    {
      id: 'security-solutions-overview',
      question: t('helpFAQ.faqs.securitySolutionsOverview.question'),
      answer: t('helpFAQ.faqs.securitySolutionsOverview.answer'),
      category: 'security',
      tags: ['cybersécurité', 'protection', 'menaces']
    },
    {
      id: 'security-compliance',
      question: t('helpFAQ.faqs.securityCompliance.question'),
      answer: t('helpFAQ.faqs.securityCompliance.answer'),
      category: 'security',
      tags: ['conformité', 'rgpd', 'certification']
    },

    // Cloud
    {
      id: 'cloud-migration',
      question: t('helpFAQ.faqs.cloudMigration.question'),
      answer: t('helpFAQ.faqs.cloudMigration.answer'),
      category: 'cloud',
      tags: ['migration', 'cloud', 'infrastructure']
    },
    {
      id: 'cloud-backup',
      question: t('helpFAQ.faqs.cloudBackup.question'),
      answer: t('helpFAQ.faqs.cloudBackup.answer'),
      category: 'cloud',
      tags: ['sauvegarde', 'backup', 'données']
    },

    // Réseau
    {
      id: 'network-performance',
      question: t('helpFAQ.faqs.networkPerformance.question'),
      answer: t('helpFAQ.faqs.networkPerformance.answer'),
      category: 'network',
      tags: ['réseau', 'performance', 'bande passante']
    },
    {
      id: 'sd-wan-benefits',
      question: t('helpFAQ.faqs.sdWanBenefits.question'),
      answer: t('helpFAQ.faqs.sdWanBenefits.answer'),
      category: 'network',
      tags: ['sd-wan', 'réseau', 'avantages']
    },

    // Collaboration
    {
      id: 'webex-features',
      question: t('helpFAQ.faqs.webexFeatures.question'),
      answer: t('helpFAQ.faqs.webexFeatures.answer'),
      category: 'collaboration',
      tags: ['webex', 'collaboration', 'visioconférence']
    },

    // Facturation
    {
      id: 'billing-cycle',
      question: t('helpFAQ.faqs.billingCycle.question'),
      answer: t('helpFAQ.faqs.billingCycle.answer'),
      category: 'billing',
      tags: ['facturation', 'paiement', 'cycle']
    },
    {
      id: 'payment-methods',
      question: t('helpFAQ.faqs.paymentMethods.question'),
      answer: t('helpFAQ.faqs.paymentMethods.answer'),
      category: 'billing',
      tags: ['paiement', 'méthodes', 'facturation']
    }
  ];

  // Filter FAQs based on search and category
  useEffect(() => {
    let filtered = faqItems;

    if (selectedCategory) {
      filtered = filtered.filter(faq => faq.category === selectedCategory);
    }

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(faq => 
        faq.question.toLowerCase().includes(searchLower) ||
        faq.answer.toLowerCase().includes(searchLower) ||
        faq.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    setFilteredFAQs(filtered);
  }, [searchTerm, selectedCategory]);

  const toggleFAQ = (faqId: string) => {
    setExpandedFAQ(expandedFAQ === faqId ? null : faqId);
  };

  const popularFAQs = faqItems.slice(0, 6);

  return (
    <div className="min-h-screen bg-white dark:bg-grey-900 transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-digital-orange-1/10 via-purple-500/5 to-blue-500/10 dark:from-digital-orange-1/20 dark:via-purple-500/10 dark:to-blue-500/20 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-6 py-20 sm:py-32 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-digital-orange-1/10 text-digital-orange-1 text-sm font-medium mb-8">
            <Book className="mr-2" size={16} />
            {t('helpFAQ.hero.badge')}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light text-grey-900 dark:text-grey-100 mb-6 tracking-tight leading-none transition-colors duration-300">
            {t('helpFAQ.hero.title')}
          </h1>

          <p className="text-xl sm:text-2xl text-grey-600 dark:text-grey-400 font-light max-w-4xl mx-auto mb-12 leading-relaxed transition-colors duration-300">
            {t('helpFAQ.hero.subtitle')}
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-grey-500 dark:text-grey-400" size={20} />
              <input
                type="text"
                placeholder={t('helpFAQ.search.placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 text-lg border border-grey-300 dark:border-grey-700 rounded-xl focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-white dark:bg-grey-800 text-grey-900 dark:text-grey-100 shadow-sm transition-colors duration-300"
              />
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-digital-orange-1 mb-2">50+</div>
              <div className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{t('helpFAQ.stats.articles')}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-digital-orange-1 mb-2">24/7</div>
              <div className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{t('helpFAQ.stats.support')}</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-digital-orange-1 mb-2">98%</div>
              <div className="text-grey-600 dark:text-grey-400 transition-colors duration-300">{t('helpFAQ.stats.satisfaction')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 px-6 bg-grey-50 dark:bg-grey-800 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {t('helpFAQ.categories.title')}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-3xl mx-auto transition-colors duration-300">
              {t('helpFAQ.categories.subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                className={`p-6 rounded-2xl text-left transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1 ${
                  selectedCategory === category.id
                    ? 'bg-digital-orange-1 text-white shadow-xl'
                    : 'bg-white dark:bg-grey-900 hover:bg-grey-50 dark:hover:bg-grey-800 border border-grey-200 dark:border-grey-700'
                } transition-colors duration-300`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                  selectedCategory === category.id ? 'bg-white/20' : category.color
                }`}>
                  <category.icon 
                    size={24} 
                    className={selectedCategory === category.id ? 'text-white' : 'text-white'} 
                  />
                </div>
                <h3 className={`font-semibold mb-2 ${
                  selectedCategory === category.id ? 'text-white' : 'text-grey-900 dark:text-grey-100'
                } transition-colors duration-300`}>
                  {category.title}
                </h3>
                <p className={`text-sm ${
                  selectedCategory === category.id ? 'text-white/80' : 'text-grey-600 dark:text-grey-400'
                } transition-colors duration-300`}>
                  {category.description}
                </p>
              </button>
            ))}
          </div>

          {selectedCategory && (
            <div className="mt-8 text-center">
              <button
                onClick={() => setSelectedCategory(null)}
                className="text-digital-orange-1 hover:text-digital-orange-2 font-medium"
              >
                {t('helpFAQ.categories.showAll')}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Popular FAQs or Filtered Results */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {searchTerm || selectedCategory 
                ? t('helpFAQ.results.title') 
                : t('helpFAQ.popular.title')
              }
            </h2>
            {!searchTerm && !selectedCategory && (
              <p className="text-lg text-grey-600 dark:text-grey-400 transition-colors duration-300">
                {t('helpFAQ.popular.subtitle')}
              </p>
            )}
            {(searchTerm || selectedCategory) && (
              <p className="text-lg text-grey-600 dark:text-grey-400 transition-colors duration-300">
                {filteredFAQs.length} {t('helpFAQ.results.count')}
              </p>
            )}
          </div>

          <div className="space-y-4">
            {(searchTerm || selectedCategory ? filteredFAQs : popularFAQs).map((faq) => (
              <div
                key={faq.id}
                className="bg-white dark:bg-grey-900 border border-grey-200 dark:border-grey-700 rounded-xl overflow-hidden hover:shadow-md transition-all duration-300"
              >
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full p-6 text-left flex items-center justify-between hover:bg-grey-50 dark:hover:bg-grey-800 transition-colors duration-300"
                >
                  <h3 className="font-semibold text-grey-900 dark:text-grey-100 pr-4 transition-colors duration-300">{faq.question}</h3>
                  {expandedFAQ === faq.id ? (
                    <ChevronUp className="text-digital-orange-1 flex-shrink-0" size={24} />
                  ) : (
                    <ChevronDown className="text-grey-500 dark:text-grey-400 flex-shrink-0 transition-colors duration-300" size={24} />
                  )}
                </button>
                
                {expandedFAQ === faq.id && (
                  <div className="px-6 pb-6">
                    <div className="pt-4 border-t border-grey-200 dark:border-grey-700 transition-colors duration-300">
                      <p className="text-grey-700 dark:text-grey-300 leading-relaxed whitespace-pre-line transition-colors duration-300">
                        {faq.answer}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {faq.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 bg-grey-100 dark:bg-grey-800 text-grey-600 dark:text-grey-400 rounded-full text-sm transition-colors duration-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {filteredFAQs.length === 0 && (searchTerm || selectedCategory) && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-grey-200 dark:bg-grey-700 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300">
                <Search size={24} className="text-grey-500 dark:text-grey-400 transition-colors duration-300" />
              </div>
              <h3 className="text-lg font-semibold text-grey-900 dark:text-grey-100 mb-2 transition-colors duration-300">
                {t('helpFAQ.noResults.title')}
              </h3>
              <p className="text-grey-600 dark:text-grey-400 mb-6 transition-colors duration-300">
                {t('helpFAQ.noResults.subtitle')}
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory(null);
                }}
                className="bg-digital-orange-1 text-white px-6 py-3 rounded-lg hover:bg-digital-orange-2 transition-colors"
              >
                {t('helpFAQ.noResults.reset')}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Contact Support Section */}
      <section className="py-20 px-6 bg-grey-900 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light mb-6">
              {t('helpFAQ.contact.title')}
            </h2>
            <p className="text-lg text-grey-300 max-w-3xl mx-auto">
              {t('helpFAQ.contact.subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center hover:bg-white/15 transition-colors">
              <div className="w-16 h-16 bg-digital-orange-1 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <MessageCircle size={32} className="text-white" />
              </div>
              <h3 className="font-semibold mb-4">{t('helpFAQ.contact.chat.title')}</h3>
              <p className="text-grey-300 mb-6">{t('helpFAQ.contact.chat.description')}</p>
              <button className="bg-digital-orange-1 text-white px-6 py-3 rounded-lg hover:bg-digital-orange-2 transition-colors">
                {t('helpFAQ.contact.chat.button')}
              </button>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center hover:bg-white/15 transition-colors">
              <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Phone size={32} className="text-white" />
              </div>
              <h3 className="font-semibold mb-4">{t('helpFAQ.contact.phone.title')}</h3>
              <p className="text-grey-300 mb-6">{t('helpFAQ.contact.phone.description')}</p>
              <div className="text-digital-orange-1 font-semibold mb-4">
                {t('helpFAQ.contact.phone.number')}
              </div>
              <p className="text-sm text-grey-400">{t('helpFAQ.contact.phone.hours')}</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center hover:bg-white/15 transition-colors">
              <div className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Mail size={32} className="text-white" />
              </div>
              <h3 className="font-semibold mb-4">{t('helpFAQ.contact.email.title')}</h3>
              <p className="text-grey-300 mb-6">{t('helpFAQ.contact.email.description')}</p>
              <button className="bg-white/20 text-white px-6 py-3 rounded-lg hover:bg-white/30 transition-colors">
                {t('helpFAQ.contact.email.button')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Resources */}
      <section className="py-20 px-6 bg-grey-50 dark:bg-grey-800 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-light text-grey-900 dark:text-grey-100 mb-6 transition-colors duration-300">
              {t('helpFAQ.resources.title')}
            </h2>
            <p className="text-lg text-grey-600 dark:text-grey-400 max-w-3xl mx-auto transition-colors duration-300">
              {t('helpFAQ.resources.subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link
              to="/live-intelligence"
              className="bg-white dark:bg-grey-900 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group border border-grey-200 dark:border-grey-700"
            >
              <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center mb-4">
                <Zap size={24} className="text-white" />
              </div>
              <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-2 group-hover:text-digital-orange-1 transition-colors duration-300">
                Live Intelligence
              </h3>
              <p className="text-grey-600 dark:text-grey-400 text-sm mb-4 transition-colors duration-300">
                {t('helpFAQ.resources.liveIntelligence')}
              </p>
              <div className="flex items-center text-digital-orange-1 text-sm font-medium">
                <span>{t('helpFAQ.resources.learnMore')}</span>
                <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              to="/security-anticipate"
              className="bg-white dark:bg-grey-900 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group border border-grey-200 dark:border-grey-700"
            >
              <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center mb-4">
                <Shield size={24} className="text-white" />
              </div>
              <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-2 group-hover:text-digital-orange-1 transition-colors duration-300">
                {t('helpFAQ.resources.security')}
              </h3>
              <p className="text-grey-600 dark:text-grey-400 text-sm mb-4 transition-colors duration-300">
                {t('helpFAQ.resources.securityDesc')}
              </p>
              <div className="flex items-center text-digital-orange-1 text-sm font-medium">
                <span>{t('helpFAQ.resources.learnMore')}</span>
                <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              to="/cloud-infrastructures"
              className="bg-white dark:bg-grey-900 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group border border-grey-200 dark:border-grey-700"
            >
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mb-4">
                <Cloud size={24} className="text-white" />
              </div>
              <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-2 group-hover:text-digital-orange-1 transition-colors duration-300">
                {t('helpFAQ.resources.cloud')}
              </h3>
              <p className="text-grey-600 dark:text-grey-400 text-sm mb-4 transition-colors duration-300">
                {t('helpFAQ.resources.cloudDesc')}
              </p>
              <div className="flex items-center text-digital-orange-1 text-sm font-medium">
                <span>{t('helpFAQ.resources.learnMore')}</span>
                <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              to="/professional-services"
              className="bg-white dark:bg-grey-900 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group border border-grey-200 dark:border-grey-700"
            >
              <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center mb-4">
                <Users size={24} className="text-white" />
              </div>
              <h3 className="font-semibold text-grey-900 dark:text-grey-100 mb-2 group-hover:text-digital-orange-1 transition-colors duration-300">
                {t('helpFAQ.resources.services')}
              </h3>
              <p className="text-grey-600 dark:text-grey-400 text-sm mb-4 transition-colors duration-300">
                {t('helpFAQ.resources.servicesDesc')}
              </p>
              <div className="flex items-center text-digital-orange-1 text-sm font-medium">
                <span>{t('helpFAQ.resources.learnMore')}</span>
                <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}