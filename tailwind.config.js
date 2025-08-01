/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Core colors
        'digital-orange-1': '#FF7900',
        'digital-orange-2': '#F16E00',
        
        // Functional colors
        'brand-green': '#32C832',
        'brand-blue': '#527EDB',
        'brand-yellow': '#FFCC00',
        'brand-red': '#CD3C14',
        
        // Supporting colors
        'light-blue': '#4BB4E6',
        'light-yellow': '#FFD200',
        'light-green': '#50BE87',
        'purple': '#A885D8', // Original purple
        'light-pink': '#FFB4E6',
        
        // Dark mode variants
        'purple-dark': '#C4A9E6',
        'brand-blue-dark': '#7C9DE4',
        'brand-green-dark': '#5AD85A',
        'brand-yellow-dark': '#FFD633',
        'brand-red-dark': '#E05A35',
        'light-blue-dark': '#7CCAED',
        'purple-hover': '#8C6BBF', // Darker shade for hover state
        'light-green-dark': '#7AD0A9',
        'light-pink-dark': '#FFCAED',
        
        // Greyscale with dark mode variants
        'grey-50': '#fafafa',
        'grey-100': '#f5f5f5',
        'grey-200': '#e5e5e5',
        'grey-300': '#d4d4d4',
        'grey-400': '#a3a3a3',
        'grey-500': '#737373',
        'grey-600': '#525252',
        'grey-700': '#404040',
        'grey-800': '#262626',
        'grey-900': '#171717',
        'grey-950': '#0a0a0a',
        
        // Microsoft Teams color
        'teams-blue': '#4B53BC',
        
        // Purple hover state
        'purple-hover': '#8C6BBF',
      },
      animation: {
        'bounce-soft': 'bounce-soft 2s infinite',
        'pulse-glow': 'pulse-glow 2s infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'slide-down': 'slide-down 0.3s ease-out',
        'wave': 'wave 2s infinite',
        'pulsation-1': 'pulsation 1.5s infinite ease-out',
        'pulsation-2': 'pulsation 1.5s infinite ease-out 0.3s',
        'pulsation-3': 'pulsation 1.5s infinite ease-out 0.6s',
      },
      keyframes: {
        'bounce-soft': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255, 121, 0, 0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(255, 121, 0, 0.6)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-down': {
          '0%': { transform: 'translateY(0)', opacity: '1' },
          '100%': { transform: 'translateY(100%)', opacity: '0' },
        },
        'wave': {
          '0%': { 
            transform: 'scale(1)', 
            opacity: '0.7' 
          },
          '50%': { 
            transform: 'scale(1.4)', 
            opacity: '0.3' 
          },
          '100%': { 
            transform: 'scale(1.8)', 
            opacity: '0' 
          },
        },
        'pulsation': {
          '0%': { 
            transform: 'scale(1)', 
            opacity: '0.15' 
          },
          '50%': { 
            transform: 'scale(1.4)', 
            opacity: '0.08' 
          },
          '100%': { 
            transform: 'scale(1.8)', 
            opacity: '0' 
          },
        },
      },
    },
  },
  fontSize: {
    'xxs': '0.625rem', // 10px
    'xs': '0.75rem',   // 12px
    'sm': '0.875rem',  // 14px
    'base': '1rem',    // 16px
    'lg': '1.125rem',  // 18px
    'xl': '1.25rem',   // 20px
    '2xl': '1.5rem',   // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
    '6xl': '3.75rem',  // 60px
  },
  plugins: [],
};