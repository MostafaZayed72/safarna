/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './app/**/*.{vue,js,ts}',
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './nuxt.config.{js,ts}'
  ],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['"IBM Plex Sans Arabic"', 'sans-serif'],
        english: ['Outfit', 'sans-serif'],
        sans: ['"IBM Plex Sans Arabic"', 'Outfit', 'sans-serif']
      },
      colors: {
        navy: {
          950: '#040812',
          900: '#070E1F',
          800: '#0B1528',
          700: '#122140',
          600: '#1B315E'
        },
        gold: {
          300: '#FBE18D',
          400: '#F5C451',
          500: '#D4AF37',
          600: '#B8860B'
        },
        sapphire: {
          400: '#38BDF8',
          500: '#1D63ED',
          600: '#1449B8'
        }
      },
      animation: {
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'float-delayed': 'floatSlow 6s ease-in-out 2s infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite'
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotateX(0deg)' },
          '50%': { transform: 'translateY(-12px) rotateX(3deg)' }
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(212, 175, 55, 0.25)' },
          '50%': { boxShadow: '0 0 40px rgba(245, 196, 81, 0.55)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        }
      }
    }
  },
  plugins: []
}
