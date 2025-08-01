import React, { useState, useEffect, useRef } from 'react';
import { X, Mail, Phone, MessageSquare, Video, Calendar, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Logo from './Logo';

interface ExpertAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ExpertAdvisorModal({ isOpen, onClose }: ExpertAdvisorModalProps) {
  const { t } = useTranslation();
  const modalRef = useRef<HTMLDivElement>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Empêcher le défilement du corps de la page lorsque le modal est ouvert
  useEffect(() => {
    if (isOpen) {
      // Sauvegarder la position de défilement actuelle
      const scrollY = window.scrollY;
      
      // Désactiver le défilement du corps
      document.body.style.overflow = 'hidden';
      // Fixer la position pour éviter le saut de page
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Récupérer la position de défilement
      const scrollY = document.body.style.top;
      
      // Réactiver le défilement du corps
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      
      // Restaurer la position de défilement
      window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
    
    // Nettoyer l'effet lors du démontage du composant
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const contactOptions = [
    {
      id: 'email',
      icon: Mail,
      title: 'Email',
      description: 'Recevez une réponse dans les 24h',
      color: 'text-blue-500'
    },
    {
      id: 'phone',
      icon: Phone,
      title: 'Téléphone',
      description: 'Être rappelé par un conseiller',
      color: 'text-green-500'
    },
    {
      id: 'sms',
      icon: MessageSquare,
      title: 'SMS',
      description: 'Échangez par messages texte',
      color: 'text-purple-500'
    },
    {
      id: 'whatsapp',
      icon: MessageSquare,
      title: 'WhatsApp',
      description: 'Discutez via WhatsApp',
      color: 'text-green-600'
    },
    {
      id: 'teams',
      icon: Video,
      title: 'Microsoft Teams',
      description: 'Visioconférence via Teams',
      color: 'text-teams-blue'
    },
    {
      id: 'appointment',
      icon: Calendar,
      title: 'Rendez-vous',
      description: 'Planifiez une rencontre',
      color: 'text-orange-500'
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    // Ici vous pourriez envoyer les données à votre backend
    setTimeout(() => {
      onClose();
      setFormSubmitted(false);
      setSelectedOption(null);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 bg-black/70 dark:bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div ref={modalRef} className="bg-grey-900 dark:bg-grey-950 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-grey-800 transition-colors duration-300">
        {/* Header */}
        <div className="bg-grey-800 dark:bg-grey-900 text-grey-100 p-4 flex items-center justify-between border-b border-grey-700">
          <div>
            <h2 className="text-xl font-bold">Contacter un conseiller expert</h2>
            <p className="text-grey-400 text-sm">
              Choisissez votre mode de contact préféré
            </p>
          </div>
          <button
            onClick={onClose}
            className="hover:bg-grey-700 p-2 rounded-full transition-colors"
            aria-label="Fermer"
          >
            <X size={20} className="text-grey-300" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {formSubmitted ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-grey-800 dark:bg-grey-900 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white">
                  <Check size={20} />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-grey-100 mb-2 transition-colors duration-300">Demande envoyée avec succès</h3>
              <p className="text-grey-400 mb-6 transition-colors duration-300">Un conseiller expert vous contactera très prochainement.</p>
              <div className="animate-pulse">
                <p className="text-sm text-grey-500">Fermeture automatique...</p>
              </div>
            </div>
          ) : selectedOption ? (
            <div>
              <button 
                onClick={() => setSelectedOption(null)}
                className="flex items-center text-grey-400 hover:text-digital-orange-1 mb-6 transition-colors duration-300"
              >
                <ArrowLeft size={16} className="mr-2" />
                Retour aux options
              </button>
              
              <h3 className="text-xl font-semibold text-grey-100 mb-6 transition-colors duration-300">
                Contact par {contactOptions.find(opt => opt.id === selectedOption)?.title}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-grey-300 mb-1 transition-colors duration-300">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    id="name"
                    className="w-full px-4 py-2 border border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-grey-800 text-grey-100 transition-colors duration-300"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="company" className="block text-sm font-medium text-grey-300 mb-1 transition-colors duration-300">
                    Entreprise
                  </label>
                  <input
                    type="text"
                    id="company"
                    className="w-full px-4 py-2 border border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-grey-800 text-grey-100 transition-colors duration-300"
                    required
                  />
                </div>
                
                {selectedOption === 'email' && (
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-grey-300 mb-1 transition-colors duration-300">
                      Email professionnel
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="w-full px-4 py-2 border border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-grey-800 text-grey-100 transition-colors duration-300"
                      required
                    />
                  </div>
                )}
                
                {(selectedOption === 'phone' || selectedOption === 'sms' || selectedOption === 'whatsapp') && (
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-grey-300 mb-1 transition-colors duration-300">
                      Numéro de téléphone
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      className="w-full px-4 py-2 border border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-grey-800 text-grey-100 transition-colors duration-300"
                      required
                    />
                  </div>
                )}
                
                {selectedOption === 'teams' && (
                  <div>
                    <label htmlFor="teams" className="block text-sm font-medium text-grey-300 mb-1 transition-colors duration-300">
                      Adresse email Microsoft Teams
                    </label>
                    <input
                      type="email"
                      id="teams"
                      className="w-full px-4 py-2 border border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-grey-800 text-grey-100 transition-colors duration-300"
                      required
                    />
                  </div>
                )}
                
                {selectedOption === 'appointment' && (
                  <>
                    <div>
                      <label htmlFor="date" className="block text-sm font-medium text-grey-300 mb-1 transition-colors duration-300">
                        Date souhaitée
                      </label>
                      <input
                        type="date"
                        id="date"
                        className="w-full px-4 py-2 border border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-grey-800 text-grey-100 transition-colors duration-300"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="time" className="block text-sm font-medium text-grey-300 mb-1 transition-colors duration-300">
                        Heure préférée
                      </label>
                      <select
                        id="time"
                        className="w-full px-4 py-2 border border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-grey-800 text-grey-100 transition-colors duration-300"
                        required
                      >
                        <option value="">Sélectionnez une plage horaire</option>
                        <option value="morning">Matin (9h-12h)</option>
                        <option value="afternoon">Après-midi (14h-17h)</option>
                      </select>
                    </div>
                  </>
                )}
                
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-grey-300 mb-1 transition-colors duration-300">
                    Votre demande
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    className="w-full px-4 py-2 border border-grey-700 rounded-lg focus:ring-2 focus:ring-digital-orange-1 focus:border-digital-orange-1 bg-grey-800 text-grey-100 transition-colors duration-300"
                    placeholder="Décrivez brièvement votre besoin..."
                    required
                  ></textarea>
                </div>
                
                <div className="flex items-start">
                  <input
                    type="checkbox"
                    id="consent"
                    className="mt-1 h-4 w-4 text-digital-orange-1 border-grey-700 rounded focus:ring-digital-orange-1 bg-grey-800 transition-colors duration-300"
                    required
                  />
                  <label htmlFor="consent" className="ml-2 block text-sm text-grey-400 transition-colors duration-300">
                    J'accepte que mes informations soient utilisées pour être recontacté par un conseiller expert ORBIS BUSINESS
                  </label>
                </div>
                
                <button
                  type="submit"
                  className="w-full bg-digital-orange-1 text-white px-6 py-3 rounded-lg font-semibold hover:bg-digital-orange-2 transition-colors shadow-md hover:shadow-lg"
                >
                  Envoyer ma demande
                </button>
              </form>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contactOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setSelectedOption(option.id)}
                  className="bg-grey-800 dark:bg-grey-900 border border-grey-700 dark:border-grey-800 rounded-xl p-6 text-left hover:border-digital-orange-1 hover:bg-grey-700 dark:hover:bg-grey-800 transition-all duration-200 flex items-start space-x-4 group"
                >
                  <div className="bg-grey-700 dark:bg-grey-800 w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                    <option.icon size={24} className={option.color} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-grey-100 mb-1 group-hover:text-digital-orange-1 transition-colors duration-300">
                      {option.title}
                    </h3>
                    <p className="text-sm text-grey-400 transition-colors duration-300">{option.description}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Check(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      {...props}
    >
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  );
}

function ArrowLeft(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      {...props}
    >
      <path d="m12 19-7-7 7-7"></path>
      <path d="M19 12H5"></path>
    </svg>
  );
}