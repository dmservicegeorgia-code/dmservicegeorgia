import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Static SEO content injected by scripts/prerender.mjs is only for crawlers
// without JS; it is hidden by CSS and dropped once the app takes over.
document.getElementById('prerender')?.remove();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
