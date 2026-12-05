import { useState, type FormEvent } from 'react';
import { Loader2, LogIn } from 'lucide-react';
import { useSeo } from '@/hooks';
import { errorMessage } from '@/utils';
import { LogoMark } from '@/components/layout/Logo';
import { loginToEmail, signIn } from '@/services/supabase/auth';

export default function AdminLogin() {
  useSeo({ title: 'შესვლა', noindex: true });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(loginToEmail(email), password);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-slate-100 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-900/5">
        <div className="mb-6 flex items-center gap-3">
          <LogoMark className="h-10 w-10" />
          <div>
            <h1 className="font-bold text-navy-900">მართვის პანელი</h1>
            <p className="text-sm text-slate-500">შედით ადმინის მომხმარებლით</p>
          </div>
        </div>
        <label className="label" htmlFor="login-email">მომხმარებელი</label>
        <input id="login-email" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label mt-4" htmlFor="login-pass">პაროლი</label>
        <input id="login-pass" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="mt-3 text-sm font-medium text-red-600" role="alert">{error}</p>}
        <button type="submit" className="btn-primary mt-6 w-full py-3" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <LogIn className="h-4 w-4" aria-hidden />}
          შესვლა
        </button>
      </form>
    </div>
  );
}
