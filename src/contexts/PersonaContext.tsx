import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PersonaType } from '../data/keywords';

interface Persona {
  name: string;
  colorClass: string;
  personaType: PersonaType;
}

interface PersonaContextType {
  selectedPersona: Persona | null;
  setSelectedPersona: (persona: Persona | null) => void;
}

const PersonaContext = createContext<PersonaContextType | undefined>(undefined);

interface PersonaProviderProps {
  children: ReactNode;
}

export function PersonaProvider({ children }: PersonaProviderProps) {
  const [selectedPersona, setSelectedPersonaState] = useState<Persona | null>(null);

  // Charger le persona depuis localStorage au démarrage
  useEffect(() => {
    const savedPersona = localStorage.getItem('selected_persona');
    if (savedPersona) {
      try {
        setSelectedPersonaState(JSON.parse(savedPersona));
      } catch (error) {
        console.error('Error loading persona from localStorage:', error);
      }
    }
  }, []);

  // Sauvegarder le persona dans localStorage à chaque changement
  const setSelectedPersona = (persona: Persona | null) => {
    setSelectedPersonaState(persona);
    if (persona) {
      localStorage.setItem('selected_persona', JSON.stringify(persona));
    } else {
      localStorage.removeItem('selected_persona');
    }
  };

  return (
    <PersonaContext.Provider value={{ selectedPersona, setSelectedPersona }}>
      {children}
    </PersonaContext.Provider>
  );
}

export function usePersonaContext() {
  const context = useContext(PersonaContext);
  if (context === undefined) {
    throw new Error('usePersonaContext must be used within a PersonaProvider');
  }
  return context;
}