'use client';

import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { MotionConfig } from 'framer-motion';
import { Gift, MapPin, MessageCircle, UserPlus, BookOpen } from 'lucide-react';
import ActionTile from './ActionTile';
import { InstagramIcon } from './InstagramIcon';
import ReviewShield from './ReviewShield';
import Toast from './Toast';
import { trackTapOnce } from '@/lib/client-events';
import { instagramUrl, SITE_URL, whatsappUrl } from '@/lib/links';
import type { PublicBusiness } from '@/lib/types';

type Tile = Pick<ComponentProps<typeof ActionTile>, 'event' | 'label' | 'hint' | 'tint' | 'icon' | 'href'>;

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

  // A button appears only when it is switched on and has somewhere to go.
  const tiles = ([
    b.show_whatsapp && b.whatsapp && { event: 'whatsapp', label: 'WhatsApp', hint: 'Chat with us', tint: '#22c55e', icon: MessageCircle, href: whatsappUrl(b.whatsapp, b.whatsapp_message) },
    b.show_instagram && b.instagram && { event: 'instagram', label: 'Instagram', hint: 'See our work', tint: '#ec4899', icon: InstagramIcon, href: instagramUrl(b.instagram) },
    b.show_maps && b.maps_url && { event: 'maps', label: b.maps_label, hint: b.maps_label === 'Directions' ? 'Find us' : 'Take a look', tint: '#3b82f6', icon: MapsIcon, href: b.maps_url },
    b.show_contact && { event: 'contact_save', label: 'Save Contact', hint: 'One tap', tint: 'var(--accent)', icon: UserPlus, href: `/${b.slug}/contact.vcf` },
  ] as (Tile | false | '' | null)[]).filter((t): t is Tile => Boolean(t));

  return (
    <MotionConfig reducedMotion="user">
      <div data-theme={b.theme} data-accent={b.accent} className="page">
        <div className="aura" aria-hidden />
        <main className="card-layout relative mx-auto w-full">
          <header className="area-hero flex flex-col items-center text-center">
            <div className="relative">
              <div className="logo-pop ring-halo grid logo-size place-items-center rounded-full p-[3px]">
                <div className="neu-inset grid size-full place-items-center overflow-hidden rounded-full border-4 border-(--base)">
                  {b.logo_url && !logoFailed ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      ref={logoRef}
                      src={b.logo_url}
                      alt={`${b.name} logo`}
                      decoding="async"
                      fetchPriority="high"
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
            <h1 className="rise mt-3 [animation-delay:90ms] text-[1.75rem] leading-tight font-extrabold tracking-tight break-words">{b.name}</h1>
            {b.tagline && <p className="rise text-muted mt-1 [animation-delay:150ms] line-clamp-1 text-sm">{b.tagline}</p>}
          </header>

          <div className="area-shield rise [animation-delay:200ms]">
            <ReviewShield business={b} />
          </div>

          {tiles.length > 0 && (
            <nav aria-label="Quick actions" className="area-tiles grid grid-cols-2 gap-4">
              {tiles.map((tile, i) => (
                <div
                  key={tile.event}
                  className={`tile-in ${tiles.length % 2 === 1 && i === tiles.length - 1 ? 'tile-wide col-span-2' : ''}`}
                  style={{ animationDelay: `${300 + i * 80}ms` }}
                >
                  <ActionTile slug={b.slug} {...tile} onActivate={tile.event === 'contact_save' ? showToast : undefined} />
                </div>
              ))}
            </nav>
          )}

          {b.offer_enabled && b.offer_text && (
            <p className="area-offer offer rise flex items-center gap-3 rounded-2xl p-3 text-sm font-bold [animation-delay:620ms]">
              <span className="offer-icon grid size-10 shrink-0 place-items-center rounded-xl">
                <Gift className="size-5" aria-hidden />
              </span>
              <span className="line-clamp-2 min-w-0">{b.offer_text}</span>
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
