/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: 'rgb(var(--text-rgb) / <alpha-value>)',
        gold: 'rgb(var(--accent-rgb) / <alpha-value>)',
        mist: 'rgb(var(--muted-rgb) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Sora', 'Figtree', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        arab: ['Amiri', 'serif'],
      },
    },
  },
  plugins: [],
}
