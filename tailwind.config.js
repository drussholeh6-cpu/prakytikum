/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: '#171735',
        gold: '#B74720',
        mist: '#28304A',
      },
      fontFamily: {
        display: ['VT323', 'monospace'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        arab: ['Amiri', 'serif'],
        pixel: ['Press Start 2P', 'monospace'],
      },
    },
  },
  plugins: [],
}
