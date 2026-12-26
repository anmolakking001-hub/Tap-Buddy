'use client';

import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';

export default function ChangePassword() {
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const { error } = await supabase().auth.updateUser({ password });
    setNote(error ? error.message : 'Password changed ✓');
    if (!error) setPassword('');
  };

  return (
    <form onSubmit={submit} className="neu-raised flex flex-col gap-3 rounded-3xl p-5">
      <h2 className="font-bold">Change password</h2>
      <input className="field" type="password" required minLength={8} placeholder="New password (8+ characters)" aria-label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {note && <p role="status" className="text-muted text-sm">{note}</p>}
      <button className="neu-press h-12 rounded-2xl font-bold">Update password</button>
    </form>
  );
}
