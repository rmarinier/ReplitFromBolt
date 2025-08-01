import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import Logo from './Logo';
import LanguageSelector from './LanguageSelector';
import HeaderIconButtons from './HeaderIconButtons';
import ThemeToggle from './ThemeToggle';
import { usePersonaContext } from '../contexts/PersonaContext';

export default function Header() {
  const { t } = useTranslation();
  const { selectedPersona, setSelectedPersona } = usePersonaContext();

  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-white dark:bg-grey-900 shadow-sm border-b border-grey-300 dark:border-grey-700 transition-colors duration-300" role="banner">
      <div className="container mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo et titre - prend plus d'espace sur mobile */}
          <div className="flex items-center space-x-2 sm:space-x-4 flex-1 min-w-0">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <Logo size="lg" />
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-bold text-grey-900 dark:text-grey-100 truncate transition-colors duration-300">
                  <span className="sm:hidden">OB</span>
                  <span className="hidden sm:inline">ORBIS BUSINESS</span>
                </span>
                
                {/* Affichage du persona sélectionné */}
                {selectedPersona && (
                  <div className="flex items-center">
                    <div 
                      className={`text-xs px-2 py-0.5 rounded-full text-white ${selectedPersona.colorClass} flex items-center`}
                    >
                      <span className="truncate max-w-[100px]">{selectedPersona.name}</span>
                      <button 
                        onClick={() => setSelectedPersona(null)}
                        className="ml-1 hover:bg-white/20 rounded-full p-0.5"
                        aria-label="Fermer le profil"
                        title="Fermer le profil"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            {/* Sélecteur de langue - caché sur très petits écrans */}
            <div className="hidden sm:block">
              <LanguageSelector variant="header" />
            </div>
          </div>
          
          {/* Controls à droite - avec espace pour le burger menu */}
          <div className="flex items-center space-x-2 sm:space-x-3 pr-16">
            <ThemeToggle />
            <HeaderIconButtons />
          </div>
        </div>
        
        {/* Sélecteur de langue sur mobile - ligne séparée */}
        <div className="sm:hidden mt-3 flex justify-center">
          <LanguageSelector variant="header" />
        </div>
      </div>
    </header>
  );
}