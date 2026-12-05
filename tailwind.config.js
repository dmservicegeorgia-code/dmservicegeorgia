/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50: '#eef4fb', 100: '#d6e4f4', 200: '#adc8e8', 300: '#7aa5d6', 400: '#4a7fbf', 500: '#2b62a3', 600: '#1d4b85', 700: '#163a69', 800: '#0f2c52', 900: '#0b2540', 950: '#06172a' },
        aqua: { 50: '#ecfeff', 100: '#cff9fe', 200: '#a5f1fc', 300: '#67e4f9', 400: '#22cdee', 500: '#06b0d4', 600: '#088cb2', 700: '#0e7090', 800: '#155b75', 900: '#164c63' },
        steel: { 400: '#94a3b8', 500: '#64748b' },
        signal: { 500: '#f59e0b', 600: '#d97706' },
      },
      fontFamily: {
        sans: ['"Noto Sans Georgian"', '"BPG Arial"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,44,82,.06), 0 4px 16px -4px rgba(15,44,82,.10)',
        lift: '0 2px 4px rgba(15,44,82,.06), 0 16px 32px -8px rgba(15,44,82,.22)',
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
