'use client';

import { AnimatePresence, motion } from 'framer-motion';

export default function Toast({ show, message }: { show: boolean; message: string }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] z-50 flex justify-center px-4">
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="glass rounded-full px-5 py-3 text-sm font-semibold"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
