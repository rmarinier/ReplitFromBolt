import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme, Theme } from '../contexts/ThemeContext';

const themes: { value: Theme; icon: React.ComponentType<any>; label: string }[] = [
  { value: 'light', icon: Sun, label: 'Mode clair' },
  { value: 'dark', icon: Moon, label: 'Mode sombre' },
  { value: 'system', icon: Monitor, label: 'Thème système' },
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentThemeIndex = themes.findIndex(t => t.value === theme);
  const currentTheme = themes[currentThemeIndex];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setFocusedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setFocusedIndex(currentThemeIndex);
        } else if (focusedIndex >= 0) {
          setTheme(themes[focusedIndex].value);
          setIsOpen(false);
          setFocusedIndex(-1);
          toggleRef.current?.focus();
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setFocusedIndex(-1);
        toggleRef.current?.focus();
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setFocusedIndex(currentThemeIndex);
        } else {
          setFocusedIndex(prev => (prev + 1) % themes.length);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
          setFocusedIndex(currentThemeIndex);
        } else {
          setFocusedIndex(prev => prev <= 0 ? themes.length - 1 : prev - 1);
        }
        break;
      case 'Tab':
        if (isOpen) {
          setIsOpen(false);
          setFocusedIndex(-1);
        }
        break;
    }
  };

  const handleThemeSelect = (selectedTheme: Theme) => {
    setTheme(selectedTheme);
    setIsOpen(false);
    setFocusedIndex(-1);
    toggleRef.current?.focus();
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Toggle Button */}
      <button
        ref={toggleRef}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className="group relative flex items-center justify-center w-10 h-10 rounded-xl bg-grey-100 hover:bg-grey-200 dark:bg-grey-800 dark:hover:bg-grey-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-digital-orange-1 focus:ring-offset-2 dark:focus:ring-offset-grey-900"
        aria-label={`Thème actuel : ${currentTheme.label}. Cliquez pour changer de thème.`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        {/* Icon with smooth transition */}
        <div className="relative w-5 h-5">
          {themes.map((themeOption) => {
            const Icon = themeOption.icon;
            const isActive = themeOption.value === theme;
            return (
              <Icon
                key={themeOption.value}
                className={`absolute inset-0 w-5 h-5 transition-all duration-300 ${
                  isActive
                    ? 'opacity-100 scale-100 rotate-0 text-grey-700 dark:text-grey-300'
                    : 'opacity-0 scale-75 rotate-45 text-grey-500'
                }`}
              />
            );
          })}
        </div>

        {/* Hover indicator */}
        <div className="absolute inset-0 rounded-xl bg-digital-orange-1/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </button>

      {/* Dropdown Menu */}
      <div
        className={`absolute top-full right-0 mt-2 w-48 bg-white dark:bg-grey-800 rounded-xl shadow-lg border border-grey-200 dark:border-grey-700 py-2 z-50 transition-all duration-300 origin-top-right ${
          isOpen
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
        }`}
        role="menu"
        aria-orientation="vertical"
        aria-labelledby="theme-menu"
      >
        {themes.map((themeOption, index) => {
          const Icon = themeOption.icon;
          const isActive = themeOption.value === theme;
          const isFocused = focusedIndex === index;

          return (
            <button
              key={themeOption.value}
              onClick={() => handleThemeSelect(themeOption.value)}
              className={`w-full flex items-center px-4 py-3 text-left transition-all duration-200 ${
                isActive
                  ? 'bg-digital-orange-1/10 text-digital-orange-1 dark:bg-digital-orange-1/20'
                  : isFocused
                  ? 'bg-grey-100 dark:bg-grey-700 text-grey-900 dark:text-grey-100'
                  : 'text-grey-700 dark:text-grey-300 hover:bg-grey-50 dark:hover:bg-grey-700'
              }`}
              role="menuitem"
              aria-current={isActive ? 'true' : 'false'}
            >
              <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
              <span className="font-medium">{themeOption.label}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 bg-digital-orange-1 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}