import React, { createContext, useContext, useState, ReactNode } from 'react';

interface UserInsight {
  summary: string;
  interests: string[];
  needs: string[];
  technicalLevel: 'beginner' | 'intermediate' | 'advanced';
  suggestedProducts: {
    id: string;
    title: string;
    reason: string;
    confidence: number;
  }[];
}

interface AIAgentContextType {
  userInsights: UserInsight | null;
  isLoadingInsights: boolean;
  insightsError: string | null;
  isAIAgentOpen: boolean;
  showRecommendationsModal: boolean;
  setShowRecommendationsModal: (isOpen: boolean) => void;
  setUserInsights: (insights: UserInsight | null) => void;
  setIsLoadingInsights: (isLoading: boolean) => void;
  setInsightsError: (error: string | null) => void;
  setAIAgentOpen: (isOpen: boolean) => void;
}

const AIAgentContext = createContext<AIAgentContextType | undefined>(undefined);

interface AIAgentProviderProps {
  children: ReactNode;
}

export function AIAgentProvider({ children }: AIAgentProviderProps) {
  const [userInsights, setUserInsights] = useState<UserInsight | null>(null);
  const [isLoadingInsights, setIsLoadingInsights] = useState<boolean>(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  const [isAIAgentOpen, setAIAgentOpen] = useState<boolean>(false);
  const [showRecommendationsModal, setShowRecommendationsModal] = useState<boolean>(false);

  const value: AIAgentContextType = {
    userInsights,
    isLoadingInsights,
    insightsError,
    isAIAgentOpen,
    showRecommendationsModal,
    setShowRecommendationsModal,
    setUserInsights,
    setIsLoadingInsights,
    setInsightsError,
    setAIAgentOpen
  };

  return (
    <AIAgentContext.Provider value={value}>
      {children}
    </AIAgentContext.Provider>
  );
}

export function useAIAgentContext() {
  const context = useContext(AIAgentContext);
  if (context === undefined) {
    throw new Error('useAIAgentContext must be used within an AIAgentProvider');
  }
  return context;
}