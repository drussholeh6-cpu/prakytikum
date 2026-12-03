/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: '#203D34',
        gold: '#8A6D31',
        mist: '#29483D',
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        arab: ['Amiri', 'serif'],
      },
    },
  },
  plugins: [],
}
