import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface PromotionSettingsContextType {
  rememberPromotionPreference: boolean;
  setRememberPromotionPreference: (remember: boolean) => void;
}

const PromotionSettingsContext = createContext<PromotionSettingsContextType | undefined>(undefined);

interface PromotionSettingsProviderProps {
  children: ReactNode;
}

export function PromotionSettingsProvider({ children }: PromotionSettingsProviderProps) {
  const [rememberPromotionPreference, setRememberPromotionPreferenceState] = useState<boolean>(true);

  // Charger les préférences depuis localStorage au démarrage
  useEffect(() => {
    const savedPreference = localStorage.getItem('remember_promotion_preference');
    if (savedPreference !== null) {
      setRememberPromotionPreferenceState(JSON.parse(savedPreference));
    }
  }, []);

  // Sauvegarder les préférences
  const setRememberPromotionPreference = (remember: boolean) => {
    setRememberPromotionPreferenceState(remember);
    localStorage.setItem('remember_promotion_preference', JSON.stringify(remember));
  };

  const value: PromotionSettingsContextType = {
    rememberPromotionPreference,
    setRememberPromotionPreference
  };

  return (
    <PromotionSettingsContext.Provider value={value}>
      {children}
    </PromotionSettingsContext.Provider>
  );
}

export function usePromotionSettingsContext() {
  const context = useContext(PromotionSettingsContext);
  if (context === undefined) {
    throw new Error('usePromotionSettingsContext must be used within a PromotionSettingsProvider');
  }
  return context;
}