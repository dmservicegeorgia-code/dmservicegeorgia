import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// On Vercel, until VITE_SITE_URL is set to the real domain, canonical URLs,
// sitemap and JSON-LD use the project's own production address (*.vercel.app).
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (!process.env.VITE_SITE_URL && vercelUrl) process.env.VITE_SITE_URL = `https://${vercelUrl}`;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173 },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    sourcemap: false,
    reportCompressedSize: true,
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});
