'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Gift, MapPin, MessageCircle, UserPlus, BookOpen } from 'lucide-react';
import ActionTile from './ActionTile';
import { InstagramIcon } from './InstagramIcon';
import ReviewShield from './ReviewShield';
import Toast from './Toast';
import { trackTapOnce } from '@/lib/client-events';
import { instagramUrl, SITE_URL, whatsappUrl } from '@/lib/links';
import type { PublicBusiness } from '@/lib/types';

export default function CustomerCard({ business: b }: { business: PublicBusiness }) {
  const [toast, setToast] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const logoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    trackTapOnce(b.slug);
    // the image may have failed before React attached onError
    const img = logoRef.current;
    if (img && img.complete && img.naturalWidth === 0) setLogoFailed(true);
    return () => clearTimeout(toastTimer.current);
  }, [b.slug]);

  const showToast = useCallback(() => {
    setToast(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(false), 3000);
  }, []);

  const MapsIcon = b.maps_label === 'Directions' ? MapPin : BookOpen;

  return (
    <MotionConfig reducedMotion="user">
      <div data-theme={b.theme} data-accent={b.accent} className="page">
        <div className="aura" aria-hidden />
        <main className="relative mx-auto flex w-full max-w-sm flex-col gap-6">
          <header className="rise flex flex-col items-center text-center">
            <div className="relative">
              <div className="ring-halo grid size-28 place-items-center rounded-full p-[3px]">
                <div className="neu-inset grid size-full place-items-center overflow-hidden rounded-full border-4 border-(--base)">
                  {b.logo_url && !logoFailed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      ref={logoRef}
                      src={b.logo_url}
                      alt={`${b.name} logo`}
                      width={96}
                      height={96}
                      className="size-full object-cover"
                      onError={() => setLogoFailed(true)}
                    />
                  ) : (
                    <span className="text-3xl font-extrabold">{b.name.charAt(0).toUpperCase()}</span>
                  )}
                </div>
              </div>
              <span className="live-dot" aria-label="Open for you" role="img" />
            </div>
            <h1 className="mt-4 text-[1.75rem] leading-tight font-extrabold tracking-tight break-words">{b.name}</h1>
            {b.tagline && <p className="text-muted mt-1 line-clamp-1 text-sm">{b.tagline}</p>}
          </header>

          <div className="rise [animation-delay:80ms]">
            <ReviewShield business={b} />
          </div>

          <nav aria-label="Quick actions" className="rise grid grid-cols-2 gap-5 [animation-delay:160ms]">
            <ActionTile
              slug={b.slug}
              event="whatsapp"
              tint="#22c55e"
              hint="Chat with us"
              label="WhatsApp"
              icon={MessageCircle}
              href={b.whatsapp ? whatsappUrl(b.whatsapp, b.whatsapp_message) : null}
            />
            <ActionTile
              slug={b.slug}
              event="instagram"
              tint="#ec4899"
              hint="See our work"
              label="Instagram"
              icon={InstagramIcon}
              href={b.instagram ? instagramUrl(b.instagram) : null}
            />
            <ActionTile slug={b.slug} event="maps" tint="#3b82f6" hint={b.maps_label === 'Directions' ? 'Find us' : 'Take a look'} label={b.maps_label} icon={MapsIcon} href={b.maps_url} />
            <ActionTile
              slug={b.slug}
              event="contact_save"
              tint="var(--accent)"
              hint="One tap"
              label="Save Contact"
              icon={UserPlus}
              href={`/${b.slug}/contact.vcf`}
              onActivate={showToast}
            />
          </nav>

          {b.offer_enabled && b.offer_text && (
            <p className="offer rise flex items-center gap-3 rounded-2xl p-3 text-sm font-bold [animation-delay:240ms]">
              <span className="offer-icon grid size-10 shrink-0 place-items-center rounded-xl">
                <Gift className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 truncate">{b.offer_text}</span>
            </p>
          )}
        </main>

        <footer className="text-muted relative mt-auto pt-10 text-center text-xs">
          <a href={SITE_URL} className="inline-block p-2">
            Powered by <span className="font-bold">Algo Buddy</span>
          </a>
        </footer>

        <Toast show={toast} message="Contact Ready to Save ✓" />
      </div>
    </MotionConfig>
  );
}
