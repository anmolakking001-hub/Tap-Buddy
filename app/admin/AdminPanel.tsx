'use client';

import { useCallback, useState } from 'react';
import { Copy, ExternalLink, Pause, Pencil, Play, Plus, QrCode, Trash2 } from 'lucide-react';
import BusinessForm from '@/components/BusinessForm';
import OwnerLogin from '@/components/OwnerLogin';
import Skeleton from '@/components/Skeleton';
import QrModal from '@/components/QrModal';
import StatCards from '@/components/StatCards';
import { useBusinesses } from '@/components/useBusinesses';
import { SITE_URL } from '@/lib/links';
import { supabase } from '@/lib/supabase';
import type { Business } from '@/lib/types';

export default function AdminPanel() {
  const { list, error, reload } = useBusinesses(false);
  const [editing, setEditing] = useState<Business | 'new' | null>(null);
  const [formCount, setFormCount] = useState(0);
  const [qr, setQr] = useState<Business | null>(null);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [confirmId, setConfirmId] = useState('');
  const closeQr = useCallback(() => setQr(null), []);

  const urlOf = (b: Business) => `${SITE_URL}/${b.slug}`;

  const copy = async (b: Business) => {
    try {
      await navigator.clipboard.writeText(urlOf(b));
      setNotice(`Copied ${urlOf(b)}`);
    } catch {
      setNotice(`Copy this link: ${urlOf(b)}`);
    }
  };

  const toggle = async (b: Business) => {
    const { error: e } = await supabase().from('businesses').update({ is_active: !b.is_active }).eq('id', b.id);
    setNotice(e ? e.message : `${b.name} ${b.is_active ? 'paused' : 'activated'}`);
    await reload();
  };

  const remove = async (b: Business) => {
    const { error: e } = await supabase().from('businesses').delete().eq('id', b.id);
    setConfirmId('');
    setNotice(e ? e.message : `${b.name} deleted`);
    if (!e && editing !== 'new' && editing?.id === b.id) setEditing(null);
    await reload();
  };

  const shown = list?.filter((b) => `${b.name} ${b.slug}`.toLowerCase().includes(search.toLowerCase()));
  const icon = 'neu-press grid size-11 place-items-center rounded-full';

  return (
    <>
      <StatCards businessId={null} />

      <div className="flex gap-4">
        <input className="field" placeholder="Search businesses" aria-label="Search businesses" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button type="button" onClick={() => { setFormCount((n) => n + 1); setEditing('new'); }} className="neu-press flex shrink-0 items-center gap-2 rounded-2xl px-4 font-bold">
          <Plus className="size-4" /> Add
        </button>
      </div>

      {editing && (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={() => setEditing(null)} className="text-muted self-end text-sm underline">Close form</button>
          <BusinessForm key={editing === 'new' ? `new-${formCount}` : editing.id} business={editing === 'new' ? null : editing} isAdmin onSaved={reload} />
          {editing !== 'new' && <OwnerLogin key={`owner-${editing.id}`} businessId={editing.id} onDone={() => void reload()} />}
        </div>
      )}

      {(error || notice) && <p role="status" className="text-sm break-all">{error || notice}</p>}
      {!list && !error && <Skeleton />}
      {list?.length === 0 && <p className="text-muted">No businesses yet. Tap Add to create the first card.</p>}

      <ul className="grid items-start gap-4 md:grid-cols-2">
        {shown?.map((b) => (
          <li key={b.id} className="neu-raised flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div className="min-w-0">
              <p className="truncate font-bold">{b.name}</p>
              <p className="text-muted truncate text-xs">/{b.slug} · {b.is_active ? 'Active' : 'Paused'}</p>
            </div>
            <div className="flex gap-3">
              <button type="button" className={icon} aria-label={`Edit ${b.name}`} onClick={() => { setEditing(b); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Pencil className="size-4" /></button>
              <button type="button" className={icon} aria-label={b.is_active ? `Pause ${b.name}` : `Activate ${b.name}`} onClick={() => void toggle(b)}>{b.is_active ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
              <button type="button" className={icon} aria-label="Copy NFC URL" onClick={() => void copy(b)}><Copy className="size-4" /></button>
              <button type="button" className={icon} aria-label="QR code" onClick={() => setQr(b)}><QrCode className="size-4" /></button>
              <a className={icon} aria-label="Open card" href={`/${b.slug}`} target="_blank" rel="noreferrer"><ExternalLink className="size-4" /></a>
              <button type="button" className={icon} aria-label={`Delete ${b.name}`} onClick={() => setConfirmId(b.id)}><Trash2 className="size-4 text-red-500" /></button>
            </div>
            {confirmId === b.id && (
              <div className="flex w-full flex-wrap items-center gap-3 text-sm">
                <span className="w-full">Delete {b.name}, its analytics and feedback? This cannot be undone.</span>
                <button type="button" onClick={() => void remove(b)} className="neu-press rounded-xl px-4 py-2 font-bold"><span className="text-red-500">Delete</span></button>
                <button type="button" onClick={() => setConfirmId('')} className="neu-press rounded-xl px-4 py-2">Keep</button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {qr && <QrModal url={urlOf(qr)} filename={qr.slug} onClose={closeQr} />}
    </>
  );
}
