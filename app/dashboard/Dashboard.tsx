'use client';

import { useCallback, useEffect, useState } from 'react';
import BusinessForm from '@/components/BusinessForm';
import ChangePassword from '@/components/ChangePassword';
import ShareCard from '@/components/ShareCard';
import TapChart from '@/components/TapChart';
import StatCards from '@/components/StatCards';
import { useBusinesses } from '@/components/useBusinesses';
import { feedbackCsv } from '@/lib/csv';
import { normalizeWhatsApp, whatsappUrl } from '@/lib/links';
import { supabase } from '@/lib/supabase';
import type { Feedback } from '@/lib/types';

function Inbox({ businessId }: { businessId: string }) {
  const [items, setItems] = useState<Feedback[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data, error: e } = await supabase()
      .from('private_feedback').select('*').eq('business_id', businessId)
      .order('created_at', { ascending: false }).limit(100);
    if (e) return setError(e.message);
    setError('');
    setItems(data as Feedback[]);
  }, [businessId]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 30_000);
    return () => clearInterval(timer);
  }, [load]);

  const markRead = async (id: string) => {
    const { error: e } = await supabase().from('private_feedback').update({ is_read: true }).eq('id', id);
    if (e) return setError(e.message);
    await load();
  };

  const exportCsv = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([feedbackCsv(items ?? [])], { type: 'text/csv' }));
    link.download = 'feedback.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Private Feedback</h2>
        {!!items?.length && <button type="button" onClick={exportCsv} className="neu-press rounded-full px-4 py-2 text-xs font-bold">Export CSV</button>}
      </div>
      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
      {!items && !error && <p className="text-muted text-sm">Loading…</p>}
      {items?.length === 0 && <p className="text-muted text-sm">No private feedback yet.</p>}
      {items?.map((f) => (
        <article key={f.id} className={`rounded-2xl p-4 ${f.is_read ? 'neu-inset' : 'neu-raised'}`}>
          <p className="text-muted text-xs">{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)} · {new Date(f.created_at).toLocaleString('en-IN')}</p>
          <p className="mt-2 text-sm break-words whitespace-pre-wrap">{f.message}</p>
          <div className="mt-3 flex items-center justify-between gap-3 text-xs">
            <span className="text-muted">
              {f.customer_name ?? 'Anonymous'}
              {f.customer_phone && <> · <a className="underline" href={`tel:${f.customer_phone}`}>{f.customer_phone}</a></>}
            </span>
            {f.customer_phone && normalizeWhatsApp(f.customer_phone) && (
              <a className="neu-press rounded-full px-3 py-1.5 font-semibold" target="_blank" rel="noreferrer"
                href={whatsappUrl(normalizeWhatsApp(f.customer_phone)!, 'Hello, thank you for your feedback. We would like to make it right.')}>Reply</a>
            )}
            {!f.is_read && <button type="button" onClick={() => void markRead(f.id)} className="neu-press rounded-full px-3 py-1.5 font-semibold">Mark read</button>}
          </div>
        </article>
      ))}
    </section>
  );
}

export default function Dashboard() {
  const { list, error, reload } = useBusinesses(true);
  const [selected, setSelected] = useState('');

  if (error) return <p role="alert" className="text-red-500">{error}</p>;
  if (!list) return <p className="text-muted">Loading…</p>;
  const business = list.find((b) => b.id === selected) ?? list[0];
  if (!business) return <p className="text-muted">No business is linked to this login yet. Please contact Algo Buddy.</p>;

  return (
    <>
      {list.length > 1 && (
        <select className="field" aria-label="Choose business" value={business.id} onChange={(e) => setSelected(e.target.value)}>
          {list.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      )}
      <p className="text-muted -mt-3 text-sm">{business.name} · {business.is_active ? 'Active' : 'Paused'}</p>
      <ShareCard key={`share-${business.id}`} slug={business.slug} name={business.name} />
      <StatCards businessId={business.id} />
      <TapChart key={`chart-${business.id}`} businessId={business.id} />
      <h2 className="font-bold">Quick Edit</h2>
      <BusinessForm key={business.id} business={business} isAdmin={false} onSaved={reload} />
      <Inbox key={`inbox-${business.id}`} businessId={business.id} />
      <ChangePassword />
    </>
  );
}
