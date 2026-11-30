import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-allo)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-allo)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#09090a',
        surface: '#121214',
        'surface-2': '#18181b',
        line: '#26262b',
        cream: '#f2efe8',
        muted: '#a8a59f',
        faint: '#8a8782',
        accent: {
          DEFAULT: '#e8ac5c',
          soft: 'rgba(232, 172, 92, 0.14)',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'hero-in': 'heroIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        heroIn: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
