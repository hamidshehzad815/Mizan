/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0B0F19',
          900: '#0F1626',
          850: '#111B2B',
          800: '#141E30',
          200: '#E9E7E2',
          100: '#F6F5F2',
        },
        gold: {
          500: '#C9A84C',
          400: '#D8BC6B',
        },
      },
      fontFamily: {
        heading: ['"Cormorant Garamond"', 'serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0,0,0,0.25)',
      },
    },
  },
  plugins: [],
}

