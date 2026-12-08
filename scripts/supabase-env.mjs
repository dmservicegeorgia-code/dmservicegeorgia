// Writes .env.local (git-ignored) with the project's PUBLIC settings.
// Run: npm run supabase:env
import { writeFileSync } from 'node:fs';
import { ask, readEnvFile } from './prompt.mjs';

const file = new URL('../.env.local', import.meta.url);
const cur = readEnvFile(file);

console.log('\nSupabase → Project Settings → API (ან: supabase projects api-keys)\n');
let url = (await ask(`Project URL${cur.VITE_SUPABASE_URL ? ` [${cur.VITE_SUPABASE_URL}]` : ''}: `)) || cur.VITE_SUPABASE_URL || '';
url = url.replace(/\/$/, '');
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) {
  console.error('✗ URL უნდა იყოს ასეთი: https://xxxxxxxx.supabase.co');
  process.exit(1);
}
const key = (await ask('anon / publishable key: ')) || cur.VITE_SUPABASE_ANON_KEY || '';

// Refuse the secret key: it must never reach the browser bundle.
const isSecret =
  key.startsWith('sb_secret_') ||
  (() => {
    try {
      return JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role === 'service_role';
    } catch {
      return false;
    }
  })();
if (isSecret) {
  console.error('✗ ეს service_role / secret გასაღებია. აქ საჭიროა anon / publishable გასაღები.');
  process.exit(1);
}

const r = await fetch(`${url}/rest/v1/settings?select=id`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
console.log(r.ok ? '✓ კავშირი მუშაობს' : `! კავშირის შემოწმება: ${r.status} (ბაზა ჯერ შეიძლება ცარიელი იყოს — გაუშვით supabase db push)`);

writeFileSync(
  file,
  [
    `VITE_SITE_URL=${cur.VITE_SITE_URL || 'https://dmservicegeorgia.ge'}`,
    'VITE_DATA_SOURCE=supabase',
    `VITE_SUPABASE_URL=${url}`,
    `VITE_SUPABASE_ANON_KEY=${key}`,
    '',
  ].join('\n'),
);
console.log('✓ ჩაიწერა .env.local (GitHub-ზე არ აიტვირთება)\n');
