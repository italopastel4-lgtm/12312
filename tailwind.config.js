/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: '#e8dcc7',
        background: '#faf8f3',
        foreground: '#5c4425',
        primary: {
          50: '#fef7ee',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          900: '#9a3412',
        },
        luxury: {
          50: '#faf8f3',
          100: '#f4f0e6',
          200: '#e8dcc7',
          300: '#d9c5a0',
          400: '#c8a872',
          500: '#b8954f',
          600: '#a67c3a',
          700: '#8a6530',
          800: '#70522a',
          900: '#5c4425',
        }
      },
      fontFamily: {
        'luxury': ['Playfair Display', 'serif'],
        'modern': ['Inter', 'sans-serif']
      }
    },
  },
  plugins: [],
}
