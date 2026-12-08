# DM Service Georgia: notes for development

This is a product catalog for a pump and equipment shop in Batumi. It is built
with React, Vite, TypeScript and Tailwind, and uses Supabase. The UI is in
Georgian. The owner writes in Georgian, so reply in Georgian.

## Commands

- `npm run dev`: dev server. Set `VITE_DATA_SOURCE=mock` for local data without Supabase.
- `npm run build`: runs typecheck, then the Vite build, then `scripts/prerender.mjs` (static HTML per route, sitemap, robots).
- `npm run seo:check`: SEO audit of `dist/`. It must report 0 errors.
- `npm run lint`, `npm run typecheck`.

## Rules

- The public site has three languages with their own URLs: Georgian (no prefix), Russian (`/ru`), English (`/en`). Interface text and translations are in `src/i18n/dict.js`; the admin stays Georgian only.
- SEO: follow `SEO.md`.
  - All titles, descriptions and JSON-LD come from `src/seo/shared.js`, which both the React pages and the prerender script use.
  - Run `npm run build && npm run seo:check` after touching pages, routes or SEO.
- Do not change the visible site or the admin panel unless the owner asks for it.
- Test anything that creates or deletes data against a mock-mode server, never the live Supabase database.
- Never commit secrets: `.env.local`, Supabase secret keys, or the business-card photo in the repo root (it contains bank details).
- Commit and push only when the owner asks ("ატვირთე").
