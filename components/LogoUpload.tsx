'use client';

import { useState, type ChangeEvent } from 'react';
import { ImageUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';

/** Shrinks phone photos to a 512px square before uploading. */
async function square(file: File): Promise<Blob> {
  const src = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(512, side);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Cannot process this image.');
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Cannot process this image.'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(src);
  }
}

export default function LogoUpload({ businessId, onUploaded }: { businessId: string; onUploaded: (url: string) => void }) {
  const [note, setNote] = useState('');

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setNote('Uploading…');
    try {
      const bucket = supabase().storage.from('logos');
      const path = `${businessId}/${Date.now()}.png`;
      const { error } = await bucket.upload(path, await square(file), { contentType: 'image/png' });
      if (error) throw error;
      const url = bucket.getPublicUrl(path).data.publicUrl;
      const { error: saveError } = await supabase().from('businesses').update({ logo_url: url }).eq('id', businessId).select('id').single();
      if (saveError) throw saveError;
      onUploaded(url);
      setNote('Logo updated ✓');
    } catch (err) {
      setNote((err as { message?: string }).message ?? 'Upload failed');
    } finally {
      input.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="neu-press flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-bold">
        <ImageUp className="text-accent size-4" /> Upload logo
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => void pick(e)} />
      </label>
      {note && <p role="status" className="text-muted px-1 text-xs">{note}</p>}
    </div>
  );
}
