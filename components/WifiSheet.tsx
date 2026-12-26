'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Wifi } from 'lucide-react';

export default function WifiSheet({ name, password, onClose }: { name: string; password: string; onClose: () => void }) {
  const [note, setNote] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setNote('Password copied ✓');
    } catch {
      setNote('Press and hold the password to copy it.');
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Wi-Fi details" onClick={onClose} className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center">
      <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        onClick={(e) => e.stopPropagation()} className="neu-raised flex w-full max-w-sm flex-col items-center gap-3 rounded-3xl p-6 text-center">
        <Wifi className="text-accent size-8" />
        <p className="text-muted text-xs font-semibold">Network</p>
        <p className="-mt-2 text-lg font-bold break-all select-all">{name}</p>
        {password ? (
          <>
            <p className="text-muted text-xs font-semibold">Password</p>
            <p className="neu-inset w-full rounded-2xl p-3 font-mono text-lg break-all select-all">{password}</p>
            <button type="button" onClick={() => void copy()} className="neu-press flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-bold">
              <Copy className="text-accent size-4" /> Copy password
            </button>
          </>
        ) : <p className="text-muted text-sm">No password needed.</p>}
        {note && <p role="status" className="text-muted text-xs">{note}</p>}
        <button type="button" onClick={onClose} className="text-muted p-2 text-sm underline">Close</button>
      </motion.div>
    </div>
  );
}
