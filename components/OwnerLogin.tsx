'use client';

import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

/** Admin creates (or resets) the owner's email + password without opening Supabase. */
export default function OwnerLogin({ businessId, onDone }: { businessId: string; onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setStatus(null);
    try {
      const { data } = await supabase().auth.getSession();
      const res = await fetch('/api/admin/owner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
        body: JSON.stringify({ businessId, email, password }),
      });
      const result = (await res.json()) as { message?: string; error?: string };
      setStatus({ ok: res.ok, text: result.message ?? result.error ?? 'Something went wrong' });
      if (res.ok) onDone();
    } catch {
      setStatus({ ok: false, text: 'Could not reach the server.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="neu-raised flex flex-col gap-3 rounded-3xl p-5">
      <h2 className="font-bold">Owner login</h2>
      <p className="text-muted text-xs">Create it, or reset the password. Share both with the owner; they sign in at /dashboard.</p>
      <input className="field" type="email" required placeholder="Owner email" aria-label="Owner email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="field" type="text" required minLength={8} placeholder="Password (8+ characters)" aria-label="Owner password" autoComplete="off" autoCapitalize="none" value={password} onChange={(e) => setPassword(e.target.value)} />
      {status && <p role="status" className={`text-sm ${status.ok ? 'text-green-500' : 'text-red-500'}`}>{status.text}</p>}
      <button disabled={busy} className="neu-press h-12 rounded-2xl font-bold disabled:opacity-60">{busy ? 'Working…' : 'Save login'}</button>
    </form>
  );
}
