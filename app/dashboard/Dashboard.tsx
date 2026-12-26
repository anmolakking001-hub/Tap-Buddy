'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import BusinessForm from '@/components/BusinessForm';
import ChangePassword from '@/components/ChangePassword';
import ShareCard from '@/components/ShareCard';
import Skeleton from '@/components/Skeleton';
import TapChart from '@/components/TapChart';
import StatCards from '@/components/StatCards';
import { useBusinesses } from '@/components/useBusinesses';
import { feedbackCsv } from '@/lib/csv';
import { normalizeWhatsApp, whatsappUrl } from '@/lib/links';
import { supabase } from '@/lib/supabase';
import type { Feedback } from '@/lib/types';

function Inbox({ businessId, onUnread }: { businessId: string; onUnread: (count: number) => void }) {
  const [items, setItems] = useState<Feedback[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data, error: e } = await supabase()
      .from('private_feedback').select('*').eq('business_id', businessId)
      .order('created_at', { ascending: false }).limit(100);
    if (e) return setError(e.message);
    setError('');
    setItems(data as Feedback[]);
    onUnread((data as Feedback[]).filter((f) => !f.is_read).length);
  }, [businessId, onUnread]);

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

  const unread = items?.filter((f) => !f.is_read).length ?? 0;
  const markAll = async () => {
    const { error: e } = await supabase().from('private_feedback').update({ is_read: true }).eq('business_id', businessId).eq('is_read', false);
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
    <section id="inbox" className="flex scroll-mt-6 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-bold">
          Private Feedback
          {unread > 0 && <span className="badge">{unread} new</span>}
        </h2>
        {unread > 1 && <button type="button" onClick={() => void markAll()} className="neu-press rounded-full px-4 py-2 text-xs font-bold">Mark all read</button>}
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
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    document.title = unread > 0 ? `(${unread}) Dashboard · Algo Buddy` : 'Dashboard · Algo Buddy';
  }, [unread]);

  if (error) return <p role="alert" className="text-red-500">{error}</p>;
  if (!list) return <Skeleton />;
  const business = list.find((b) => b.id === selected) ?? list[0];
  if (!business) return <p className="text-muted">No business is linked to this login yet. Please contact Algo Buddy.</p>;

  return (
    <>
      {list.length > 1 && (
        <select className="field" aria-label="Choose business" value={business.id} onChange={(e) => { setUnread(0); setSelected(e.target.value); }}>
          {list.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      )}
      <p className="text-muted -mt-3 text-sm">{business.name} · {business.is_active ? 'Active' : 'Paused'}</p>
      {unread > 0 && (
        <button type="button" onClick={() => document.getElementById('inbox')?.scrollIntoView({ behavior: 'smooth' })}
          className="alert-new neu-press flex items-center gap-3 rounded-2xl p-4 text-left text-sm font-bold">
          <span className="relative">
            <Bell className="text-accent size-6" />
            <span className="badge absolute -top-2 -right-3">{unread}</span>
          </span>
          <span className="ml-2">New private feedback. Tap to read.</span>
        </button>
      )}
      <ShareCard key={`share-${business.id}`} slug={business.slug} name={business.name} />
      <StatCards businessId={business.id} />
      <TapChart key={`chart-${business.id}`} businessId={business.id} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <h2 className="font-bold">Quick Edit</h2>
          <BusinessForm key={business.id} business={business} isAdmin={false} onSaved={reload} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <Inbox key={`inbox-${business.id}`} businessId={business.id} onUnread={setUnread} />
          <ChangePassword />
        </div>
      </div>
    </>
  );
}
