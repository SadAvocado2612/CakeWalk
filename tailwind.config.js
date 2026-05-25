/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bakery: {
          cream: '#FFF8F1',
          milk: '#F5E6D3',
          biscuit: '#E8D3B9',
          caramel: '#D8B08C',
          cocoa: '#B08968',
          espresso: '#6F4E37',
          rose: '#D98CA4',
          mint: '#9FBF9F',
          ink: '#3C2B23',
        },
      },
      boxShadow: {
        bakery: '0 18px 45px rgba(111, 78, 55, 0.12)',
        soft: '0 8px 24px rgba(111, 78, 55, 0.10)',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        sprinkle:
          'radial-gradient(circle at 20% 20%, rgba(217,140,164,.18) 0 2px, transparent 3px), radial-gradient(circle at 70% 30%, rgba(159,191,159,.22) 0 2px, transparent 3px), radial-gradient(circle at 40% 80%, rgba(176,137,104,.15) 0 2px, transparent 3px)',
      },
    },
  },
  plugins: [],
};
