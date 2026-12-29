/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Earthy Sage Green Design System
        ivory: {
          DEFAULT: '#F4F3F1',
          card: '#FAF9F7',
          pure: '#FFFFFF',
          border: '#E2E0DB',
        },
        blush: {
          DEFAULT: '#DECEBF',
          soft: '#F4ECE4',
          muted: '#EFE4DA',
          border: '#C7AE98',
          ink: '#4C3426',
        },
        sage: {
          DEFAULT: '#A1A79E',
          soft: '#E9ECE7',
          muted: '#DFE4DC',
          border: '#C8CFC4',
          strong: '#68756D',
        },
        evergreen: {
          DEFAULT: '#68756D',
          dark: '#505D55',
          darker: '#3E4942',
          hover: '#434F48',
          ring: '#68756D',
        },
        terracotta: {
          DEFAULT: '#B57B66',
          soft: '#F5EAE5',
          border: '#D9B1A1',
          text: '#8F5642', // WCAG AA darkened for text & white-text buttons (~5.6:1)
          dark: '#754433',
          deep: '#5C3426',
        },
        forest: {
          DEFAULT: '#2F3A34',
          ink: '#2F3A34',
          secondary: '#505D55',
          muted: '#5A665F',
        },

        // Remap semantic palettes so every component inherits Earthy Sage seamlessly
        navy: {
          50: '#F4F3F1',
          100: '#EAE7E2',
          200: '#D5DBD2',
          300: '#B8C0B4',
          400: '#76827A',
          500: '#5A665F',
          600: '#505D55',
          700: '#3E4942',
          800: '#343F38',
          900: '#2F3A34',
          950: '#1F2723',
        },
        brand: {
          50: '#F4F3F1',
          100: '#E9ECE7',
          200: '#C8CFC4',
          300: '#A1A79E',
          400: '#7D8A82',
          500: '#68756D',
          600: '#5A675F',
          700: '#505D55',
          800: '#3E4942',
          900: '#2F3A34',
        },
        lavender: {
          DEFAULT: '#E9ECE7',
          soft: '#FAF9F7',
          muted: '#F4ECE4',
          border: '#D5DBD2',
        },
        slate: {
          50: '#FAF9F7',
          100: '#EFECE7',
          200: '#D5DBD2',
          300: '#BCC3B9',
          400: '#7C877F',
          500: '#5A665F',
          600: '#505D55',
          700: '#3E4942',
          800: '#2F3A34',
          900: '#252E29',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 2px 10px -2px rgba(47, 58, 52, 0.06), 0 1px 3px -1px rgba(47, 58, 52, 0.04)',
        card: '0 8px 24px -6px rgba(47, 58, 52, 0.09), 0 2px 6px -2px rgba(47, 58, 52, 0.04)',
        evergreen: '0 8px 22px -6px rgba(47, 58, 52, 0.28)',
        terracotta: '0 8px 22px -6px rgba(143, 86, 66, 0.30)',
        glow: '0 8px 22px -6px rgba(80, 93, 85, 0.26)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
