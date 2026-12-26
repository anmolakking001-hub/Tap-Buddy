'use client';

import { useCallback, useEffect, useState } from 'react';
import { Contact, MapPin, MessageCircle, Nfc, Star } from 'lucide-react';
import { InstagramIcon } from './InstagramIcon';
import { supabase } from '@/lib/supabase';
import type { EventType } from '@/lib/types';

const CARDS = [
  { type: 'tap', label: 'Total Taps', icon: Nfc },
  { type: 'google_review', label: 'Google Review Clicks', icon: Star },
  { type: 'whatsapp', label: 'WhatsApp Clicks', icon: MessageCircle },
  { type: 'instagram', label: 'Instagram Clicks', icon: InstagramIcon },
  { type: 'maps', label: 'Third Button', icon: MapPin },
  { type: 'contact_save', label: 'Contact Saves', icon: Contact },
] as const;

const RANGES = [
  { label: '7 days', days: 7 },
  { label: '30 days', days: 30 },
  { label: 'All time', days: null },
] as const;

/** businessId = null means "everything this user is allowed to see". */
export default function StatCards({ businessId }: { businessId: string | null }) {
  const [days, setDays] = useState<number | null>(30);
  const [stats, setStats] = useState<Partial<Record<EventType, number>> | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async (isStale: () => boolean) => {
    const { data, error: rpcError } = await supabase().rpc('get_stats', { p_business_id: businessId, p_days: days });
    if (isStale()) return;
    if (rpcError) return setError(rpcError.message);
    setError('');
    const rows = (data ?? []) as { event_type: EventType; total: number }[];
    setStats(Object.fromEntries(rows.map((r) => [r.event_type, Number(r.total)])));
  }, [businessId, days]);

  useEffect(() => {
    let stale = false;
    setStats(null);
    const run = () => { if (document.visibilityState === 'visible') void load(() => stale); };
    run();
    const timer = setInterval(run, 15_000);
    document.addEventListener('visibilitychange', run);
    return () => {
      stale = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', run);
    };
  }, [load]);

  return (
    <section className="flex flex-col gap-4" aria-label="Analytics">
      <div className="flex gap-3">
        {RANGES.map((r) => (
          <button key={r.label} type="button" aria-pressed={days === r.days} data-pressed={days === r.days} onClick={() => setDays(r.days)} className="neu-press rounded-full px-4 py-2 text-xs font-semibold">
            {r.label}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {CARDS.map(({ type, label, icon: Icon }) => (
          <div key={type} className="neu-raised rounded-2xl p-4">
            <Icon className="text-accent size-5" />
            <p className="mt-2 text-2xl font-extrabold tabular-nums">{stats ? (stats[type] ?? 0) : '–'}</p>
            <p className="text-muted text-xs">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
