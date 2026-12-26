'use client';

import { useCallback, useState } from 'react';
import { Copy, ExternalLink, QrCode, Share2 } from 'lucide-react';
import QrModal from './QrModal';
import { SITE_URL } from '@/lib/links';

export default function ShareCard({ slug, name }: { slug: string; name: string }) {
  const url = `${SITE_URL}/${slug}`;
  const [qr, setQr] = useState(false);
  const [note, setNote] = useState('');
  const close = useCallback(() => setQr(false), []);
  const button = 'neu-press flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setNote('Link copied ✓');
    } catch {
      setNote('Press and hold the link to copy it.');
    }
  };
  const share = async () => {
    if (!navigator.share) return copy();
    await navigator.share({ title: name, url }).catch(() => {});
  };

  return (
    <section className="neu-raised flex flex-col gap-3 rounded-3xl p-5">
      <h2 className="font-bold">Your card</h2>
      <p className="text-muted text-sm break-all select-all">{url}</p>
      <div className="flex flex-wrap gap-3">
        <a className={button} href={`/${slug}`} target="_blank" rel="noreferrer"><ExternalLink className="text-accent size-4" />Preview</a>
        <button type="button" className={button} onClick={() => void copy()}><Copy className="text-accent size-4" />Copy</button>
        <button type="button" className={button} onClick={() => void share()}><Share2 className="text-accent size-4" />Share</button>
        <button type="button" className={button} onClick={() => setQr(true)}><QrCode className="text-accent size-4" />QR</button>
      </div>
      {note && <p role="status" className="text-muted text-xs">{note}</p>}
      {qr && <QrModal url={url} filename={slug} onClose={close} />}
    </section>
  );
}
