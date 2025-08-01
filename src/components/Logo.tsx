import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { usePersonaContext } from '../contexts/PersonaContext';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function Logo({ size = 'md', className = '' }: LogoProps) {
  const { actualTheme } = useTheme();
  const { selectedPersona } = usePersonaContext();
  
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  };

  // Utiliser la couleur du persona sélectionné ou la couleur par défaut
  const logoColorClass = selectedPersona ? selectedPersona.colorClass : 'bg-digital-orange-1';

  return (
    <div className={`flex items-center justify-center ${sizeClasses[size]} ${className}`}>
      <div className={`${logoColorClass} w-full h-full flex items-end justify-center overflow-hidden rounded-xl transition-colors duration-300`}>
        <div className={`${actualTheme === 'dark' ? 'bg-grey-900' : 'bg-white'} h-[5px] w-2/3 mb-1.5 rounded-full transition-colors duration-300`}></div>
      </div>
    </div>
  );
}