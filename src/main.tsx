import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { initAnalytics } from './analytics';
import { seed } from './services/cache';

// Static SEO content injected by scripts/prerender.mjs is only for crawlers
// without JS; it is hidden by CSS and dropped once the app takes over.
document.getElementById('prerender')?.remove();

initAnalytics();

// First-screen data embedded by the prerender script (settings, categories and
// the products this page shows). Rendering from it avoids an API round-trip
// before the main image can appear; useQuery refreshes it in the background.
const seedEl = document.getElementById('seed');
if (seedEl?.textContent) {
  try {
    seed(JSON.parse(seedEl.textContent));
  } catch {
    /* ignore a broken seed: the app simply fetches everything */
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
