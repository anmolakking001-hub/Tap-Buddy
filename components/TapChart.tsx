'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function TapChart({ businessId }: { businessId: string }) {
  const [days, setDays] = useState<{ day: string; total: number }[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data } = await supabase().rpc('get_daily_taps', { p_business_id: businessId, p_days: 14 });
      if (!cancelled && data) setDays((data as { day: string; total: number }[]).map((d) => ({ day: d.day, total: Number(d.total) })));
    })();
    return () => { cancelled = true; };
  }, [businessId]);

  const max = Math.max(1, ...days.map((d) => d.total));
  const label = (day: string) => new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <section className="neu-raised rounded-3xl p-5">
      <h2 className="font-bold">Taps, last 14 days</h2>
      <div className="mt-4 flex h-32 items-end gap-1.5">
        {days.map((d) => (
          <div key={d.day} title={`${label(d.day)}: ${d.total}`} aria-label={`${label(d.day)}: ${d.total} taps`} role="img"
            className="flex-1 rounded-t-md bg-(--accent)" style={{ height: `${Math.max(3, (d.total / max) * 100)}%`, opacity: d.total ? 1 : 0.25 }} />
        ))}
      </div>
      {days.length > 0 && (
        <div className="text-muted mt-2 flex justify-between text-xs">
          <span>{label(days[0]!.day)}</span><span>Best day: {Math.max(...days.map((d) => d.total))}</span><span>{label(days[days.length - 1]!.day)}</span>
        </div>
      )}
    </section>
  );
}
