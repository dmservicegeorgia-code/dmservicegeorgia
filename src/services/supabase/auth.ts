import type { Session } from '@supabase/supabase-js';
import { getClient } from './client';

/** Admin authentication (Supabase Auth, email + password). */

/**
 * Admins log in with a plain username (e.g. "murka"); Supabase Auth needs an
 * email, so a username maps to <username>@dmservice.local. A full email still works.
 */
export const ADMIN_EMAIL_DOMAIN = 'dmservice.local';
export function loginToEmail(login: string): string {
  const v = login.trim().toLowerCase();
  return v.includes('@') ? v : `${v}@${ADMIN_EMAIL_DOMAIN}`;
}
export async function getSession(): Promise<Session | null> {
  const sb = await getClient();
  const { data } = await sb.auth.getSession();
  return data.session;
}

export async function onAuthChange(cb: (s: Session | null) => void): Promise<() => void> {
  const sb = await getClient();
  const { data } = sb.auth.onAuthStateChange((_e, s) => cb(s));
  return () => data.subscription.unsubscribe();
}

export async function signIn(email: string, password: string): Promise<void> {
  const sb = await getClient();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message === 'Invalid login credentials' ? 'მომხმარებელი ან პაროლი არასწორია' : error.message);
  const { data, error: e2 } = await sb.rpc('is_admin');
  if (e2 || !data) {
    await sb.auth.signOut();
    throw new Error('ამ მომხმარებელს ადმინის უფლება არ აქვს');
  }
}

export async function signOut(): Promise<void> {
  const sb = await getClient();
  await sb.auth.signOut();
}
