'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrModal({ url, filename, onClose }: { url: string; filename: string; onClose: () => void }) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, { width: 1024, margin: 4 }).then((data) => { if (!cancelled) setSrc(data); });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { cancelled = true; window.removeEventListener('keydown', onKey); };
  }, [url, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label="QR code" onClick={onClose} className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-6">
      <div onClick={(e) => e.stopPropagation()} className="neu-raised flex w-full max-w-xs flex-col items-center gap-4 rounded-3xl p-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} alt={`QR code for ${url}`} className="aspect-square w-full rounded-xl" /> : <p>Generating…</p>}
        <p className="text-muted text-xs break-all">{url}</p>
        <div className="flex gap-3">
          {src && <a href={src} download={`${filename}-qr.png`} className="neu-press rounded-2xl px-4 py-2 text-sm font-semibold">Download PNG</a>}
          <button type="button" onClick={onClose} autoFocus className="neu-press rounded-2xl px-4 py-2 text-sm font-semibold">Close</button>
        </div>
      </div>
    </div>
  );
}
