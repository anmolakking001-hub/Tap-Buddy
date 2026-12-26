'use client';

import { useState, type CSSProperties, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Send, Star } from 'lucide-react';
import { Fireworks } from './Festive';
import AutoHeight from './AutoHeight';
import { useRedirect } from './useRedirect';
import { haptic, track } from '@/lib/client-events';
import { rpc } from '@/lib/rpc';
import { whatsappUrl } from '@/lib/links';
import type { PublicBusiness } from '@/lib/types';

type Step = 'rate' | 'happy' | 'form' | 'sent';

const morph = {
  initial: { opacity: 0, y: 12, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -8, filter: 'blur(6px)', transition: { duration: 0.14 } },
  transition: { type: 'spring', stiffness: 320, damping: 28 },
} as const;

/** A check mark that draws itself. */
const Tick = () => (
  <svg viewBox="0 0 24 24" className="tick text-accent glow size-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20 6 9 17l-5-5" pathLength="1" />
  </svg>
);

const FACES = ['', '😞', '😕', '😐', '🙂', '🤩'];

export default function ReviewShield({ business: b, fireworks = false }: { business: PublicBusiness; fireworks?: boolean }) {
  const [step, setStep] = useState<Step>('rate');
  const [rating, setRating] = useState(0);
  const [preview, setPreview] = useState(0);
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { go, reset } = useRedirect();

  const openGoogle = () => {
    if (!b.google_review_url) return;
    haptic();
    track(b.slug, 'google_review');
    go(b.google_review_url, fireworks ? 1400 : 900); // long enough to read "Thank you"
  };

  const choose = (value: number) => {
    setRating(value);
    if (value >= 4) {
      setStep('happy');
      openGoogle();
    } else {
      haptic();
      setStep('form');
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (message.trim().length < 3) {
      setError('Please tell us a little more.');
      return;
    }
    haptic();
    setBusy(true);
    setError('');
    try {
      await rpc('submit_feedback', {
        p_slug: b.slug,
        p_rating: rating,
        p_message: message,
        p_name: name,
        p_phone: phone,
      });
      setStep('sent');
    } catch {
      setError('Could not send. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const publicLink = b.show_public_review_link && b.google_review_url && (
    <a
      href={b.google_review_url}
      onClick={() => track(b.slug, 'google_review')}
      className="text-muted block py-2 text-center text-xs underline underline-offset-4"
    >
      Post a public review on Google
    </a>
  );

  return (
    <section className="shimmer neu-raised rounded-3xl p-5" aria-labelledby="shield-title">
      <AutoHeight>
        <AnimatePresence mode="wait" initial={false}>
          {step === 'rate' && (
            <motion.div key="rate" {...morph} className="text-center">
              <h2 id="shield-title" className="text-xl font-extrabold tracking-tight">How was your experience?</h2>
              <div className="mt-5 flex justify-between gap-1.5" role="group" aria-label="Rate from 1 to 5 stars">
                {[1, 2, 3, 4, 5].map((value) => (
                  <motion.button
                    style={{ animationDelay: `${950 + value * 70}ms` }}
                    key={value}
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => { setPreview(0); choose(value); }}
                    onPointerEnter={() => setPreview(value)}
                    onPointerDown={() => setPreview(value)}
                    onPointerLeave={() => setPreview(0)}
                    onPointerCancel={() => setPreview(0)}
                    aria-label={`${value} star${value > 1 ? 's' : ''}`}
                    className="star-in neu-press grid aspect-square w-full max-w-14 place-items-center rounded-2xl"
                  >
                    <Star style={{ animationDelay: `${2.4 + value * 0.12}s` }} className={`star size-7 ${value <= preview ? 'star-on' : 'star-wave'}`} />
                  </motion.button>
                ))}
              </div>
              <p className="text-muted mt-4 flex h-6 items-center justify-center gap-2 text-xs font-semibold" aria-hidden>
                {preview > 0 && <span key={preview} className="face">{FACES[preview]}</span>}
                {['Tap a star to rate', 'Very poor', 'Poor', 'Okay', 'Good', 'Loved it!'][preview]}
              </p>
            </motion.div>
          )}

          {step === 'happy' && (
            <motion.div key="happy" {...morph} className="flex flex-col items-center gap-3 py-2 text-center" role="status">
              <span className="relative grid place-items-center">
                {/* outside the card, which would otherwise clip it */}
                {fireworks && createPortal(<Fireworks />, document.body)}
                <span className="burst" aria-hidden>
                  {Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--a': `${i * 36}deg` } as CSSProperties} />)}
                </span>
                <span className="success neu-inset grid size-16 place-items-center rounded-full">
                  <Tick />
                </span>
              </span>
              <h2 id="shield-title" className="text-lg font-bold">Thank you!</h2>
              {b.google_review_url ? (
                <button type="button" onClick={openGoogle} className="text-muted p-2 text-sm underline underline-offset-4">
                  Open Google Reviews
                </button>
              ) : (
                <p className="text-muted text-sm">We are glad you had a good time.</p>
              )}
              <button type="button" onClick={() => { reset(); setStep('rate'); }} className="text-muted p-1 text-xs">
                Change rating
              </button>
            </motion.div>
          )}

          {step === 'form' && (
            <motion.form key="form" {...morph} onSubmit={submit} className="flex flex-col gap-3" noValidate>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setStep('rate')} aria-label="Back" className="neu-press grid size-10 shrink-0 place-items-center rounded-full">
                  <ArrowLeft className="size-4" />
                </button>
                <h2 id="shield-title" className="font-bold">What went wrong?</h2>
              </div>
              <textarea
                className="field min-h-24 resize-none"
                placeholder="Only the business sees this"
                aria-label="Your feedback"
                maxLength={1000}
                value={message}
                onChange={(e) => { setMessage(e.target.value); setError(''); }}
              />
              <input className="field" placeholder="Name (optional)" aria-label="Name" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
              <input className="field" placeholder="Phone (optional)" aria-label="Phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} />
              {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
              <button type="submit" disabled={busy} className="neu-press flex h-12 items-center justify-center gap-2 rounded-2xl font-semibold disabled:opacity-60">
                <Send className="text-accent size-4" />
                {busy ? 'Sending…' : 'Send privately'}
              </button>
              {publicLink}
            </motion.form>
          )}

          {step === 'sent' && (
            <motion.div key="sent" {...morph} className="flex flex-col items-center gap-3 py-2 text-center" role="status">
              <span className="neu-inset grid size-16 place-items-center rounded-full">
                <Tick />
              </span>
              <h2 id="shield-title" className="text-lg font-bold">Sent to the owner</h2>
              {b.show_whatsapp && b.whatsapp && (
                <a
                  href={whatsappUrl(b.whatsapp, `Feedback for ${b.name} (${rating}/5): ${message.trim()}`)}
                  onClick={() => track(b.slug, 'whatsapp')}
                  className="neu-press rounded-2xl px-5 py-3 text-sm font-semibold"
                >
                  Also send on WhatsApp
                </a>
              )}
              {publicLink}
            </motion.div>
          )}
        </AnimatePresence>
      </AutoHeight>
    </section>
  );
}
