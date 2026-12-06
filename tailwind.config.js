/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50: '#f0f0fa', 100: '#e1e1f6', 200: '#c4c3ec', 300: '#9e9cdd', 400: '#7472c9', 500: '#5250b6', 600: '#4240a8', 700: '#34329a', 800: '#2b2a8c', 900: '#211f6b', 950: '#131144' },
        aqua: { 50: '#fcfce8', 100: '#f8f8c6', 200: '#f1f190', 300: '#e9e95c', 400: '#e3e33f', 500: '#dede2e', 600: '#b8b81c', 700: '#8c8c16', 800: '#6b6b14', 900: '#565615' },
        steel: { 400: '#94a3b8', 500: '#64748b' },
        signal: { 500: '#f59e0b', 600: '#d97706' },
      },
      fontFamily: {
        sans: ['"Noto Sans Georgian"', '"BPG Arial"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(33,31,107,.06), 0 4px 16px -4px rgba(33,31,107,.10)',
        lift: '0 2px 4px rgba(33,31,107,.06), 0 16px 32px -8px rgba(33,31,107,.22)',
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-up': 'fade-up .4s ease-out both',
      },
    },
  },
  plugins: [],
};
