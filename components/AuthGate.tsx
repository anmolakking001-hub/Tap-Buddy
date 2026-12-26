'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { LogOut } from 'lucide-react';
import Skeleton from './Skeleton';
import { supabase } from '@/lib/supabase';

type State = 'loading' | 'out' | 'in' | 'denied';

/** Login screen. Real protection is Row-Level Security in the database; this only picks the UI. */
export default function AuthGate({ title, adminOnly = false, children }: { title: string; adminOnly?: boolean; children: ReactNode }) {
  const [state, setState] = useState<State>('loading');
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const { data } = supabase().auth.onAuthStateChange((_event, session) => {
        setUserId(session?.user.id ?? null);
        if (!session) setState('out');
      });
      return () => data.subscription.unsubscribe();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Setup error');
      setState('out');
    }
  }, []);

  // Checked outside the auth callback: calling Supabase inside it can deadlock.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      if (!adminOnly) return setState('in');
      const { data, error: rpcError } = await supabase().rpc('is_admin');
      if (!cancelled) setState(!rpcError && data === true ? 'in' : 'denied');
    })();
    return () => { cancelled = true; };
  }, [userId, adminOnly]);

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { error: authError } = await supabase().auth.signInWithPassword({
        email: String(form.get('email')),
        password: String(form.get('password')),
      });
      if (authError) setError(authError.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => void supabase().auth.signOut();

  if (state === 'loading') return <main className="page items-center"><div className="w-full max-w-3xl"><Skeleton rows={4} /></div></main>;

  if (state === 'out') {
    return (
      <main className="page items-center justify-center">
        <form onSubmit={signIn} className="neu-raised flex w-full max-w-sm flex-col gap-4 rounded-3xl p-6">
          <h1 className="text-xl font-extrabold">{title}</h1>
          <input className="field" name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" required />
          <input className="field" name="password" type="password" placeholder="Password" aria-label="Password" autoComplete="current-password" required />
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <button disabled={busy} className="neu-press h-12 rounded-2xl font-bold disabled:opacity-60">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </main>
    );
  }

  if (state === 'denied') {
    return (
      <main className="page items-center justify-center gap-4 text-center">
        <p>This account is not an admin.</p>
        <button type="button" onClick={signOut} className="neu-press rounded-2xl px-6 py-3 font-semibold">Sign out</button>
      </main>
    );
  }

  return (
    <div className="page">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold">{title}</h1>
          <button type="button" onClick={signOut} aria-label="Sign out" className="neu-press grid size-11 place-items-center rounded-full">
            <LogOut className="size-4" />
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}
