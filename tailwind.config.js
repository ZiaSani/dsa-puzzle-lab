/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk Variable"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: {
          950: '#060807',
          900: '#090B0A',
          850: '#0C0F0D',
          800: '#101412',
          750: '#141917',
          700: '#1A201D',
          600: '#242B27',
        },
        acid: {
          50: '#F6FFE0',
          100: '#EDFFC0',
          200: '#DBFA8A',
          300: '#C8F560',
          400: '#B4E13F',
          500: '#98C72B',
          600: '#76A01F',
        },
        mist: {
          100: '#EEF2ED',
          200: '#D3DAD4',
          300: '#AEB8B0',
          400: '#87928A',
          500: '#657069',
          600: '#4A544E',
        },
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 24px 60px -32px rgba(0,0,0,0.8)',
        lift: '0 1px 0 0 rgba(255,255,255,0.06) inset, 0 30px 70px -30px rgba(0,0,0,0.9)',
        acid: '0 8px 30px -10px rgba(200,245,96,0.45)',
      },
      keyframes: {
        'pulse-dot': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.35', transform: 'scale(0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-7px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'pulse-dot': 'pulse-dot 2.4s ease-in-out infinite',
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
      },
    },
  },
  plugins: [],
};
