// Creates (or promotes) an admin login for /admin.
// Run in YOUR terminal: npm run supabase:admin
// The service_role key is typed in hidden, used for this one run and never saved.
import { ask, readEnvFile } from './prompt.mjs';

const env = readEnvFile(new URL('../.env.local', import.meta.url));
const url = env.VITE_SUPABASE_URL;
if (!url) {
  console.error('✗ ჯერ გაუშვით: npm run supabase:env');
  process.exit(1);
}

console.log('\nადმინის ანგარიშის შექმნა —', url, '\n');
const login = (await ask('ადმინის მომხმარებელი (მაგ. murka) ან ელ. ფოსტა: ')).toLowerCase();
// Same mapping as the login form (src/services/supabase/auth.ts).
const email = login.includes('@') ? login : `${login}@dmservice.local`;
const password = await ask('პაროლი (მინ. 6 სიმბოლო): ', { secret: true });
if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
  console.error('✗ მომხმარებელი არასწორია ან პაროლი მოკლეა');
  process.exit(1);
}
console.log('\nservice_role / secret key: Project Settings → API (არ ინახება, მხოლოდ ახლა გამოიყენება)');
const key = await ask('service_role key: ', { secret: true });
const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };

// 1. create the user (already confirmed), or find it if it exists
let userId;
const created = await fetch(`${url}/auth/v1/admin/users`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ email, password, email_confirm: true }),
});
if (created.ok) {
  userId = (await created.json()).id;
  console.log('✓ მომხმარებელი შეიქმნა');
} else {
  const body = await created.text();
  if (created.status === 401 || created.status === 403) {
    console.error('✗ გასაღები არასწორია (საჭიროა service_role / secret)');
    process.exit(1);
  }
  if (!/already|exists|registered/i.test(body)) {
    console.error('✗ მომხმარებელი ვერ შეიქმნა:', body);
    process.exit(1);
  }
  for (let page = 1; !userId && page < 50; page++) {
    const r = await fetch(`${url}/auth/v1/admin/users?page=${page}&per_page=100`, { headers });
    const users = (await r.json()).users ?? [];
    userId = users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id;
    if (users.length < 100) break;
  }
  if (!userId) {
    console.error('✗ მომხმარებელი არსებობს, მაგრამ ვერ მოიძებნა');
    process.exit(1);
  }
  await fetch(`${url}/auth/v1/admin/users/${userId}`, { method: 'PUT', headers, body: JSON.stringify({ password }) });
  console.log('✓ მომხმარებელი უკვე არსებობდა — პაროლი განახლდა');
}

// 2. grant admin rights
const grant = await fetch(`${url}/rest/v1/admins`, {
  method: 'POST',
  headers: { ...headers, Prefer: 'resolution=ignore-duplicates' },
  body: JSON.stringify({ user_id: userId }),
});
if (!grant.ok) {
  console.error('✗ ადმინის უფლება ვერ მიენიჭა:', await grant.text(), '\n  (გაუშვით ჯერ supabase db push)');
  process.exit(1);
}
console.log(`✓ ${login} — ადმინია. შესვლა: /admin\n`);
