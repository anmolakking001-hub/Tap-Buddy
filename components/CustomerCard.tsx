'use client';

import { useCallback, useEffect, useRef, useState, type ComponentProps, type PointerEvent } from 'react';
import { MotionConfig } from 'framer-motion';
import { BookOpen, CalendarCheck, Gift, MapPin, MessageCircle, Snowflake, Tag, UserPlus, UtensilsCrossed, Wifi, Wrench } from 'lucide-react';
import { Drift, Snow } from './Festive';
import WifiSheet from './WifiSheet';
import { activeSeason, newYear } from '@/lib/season';
import ActionTile from './ActionTile';
import { InstagramIcon } from './InstagramIcon';
import ReviewShield from './ReviewShield';
import Toast from './Toast';
import { trackTapOnce } from '@/lib/client-events';
import { instagramUrl, SITE_URL, whatsappUrl } from '@/lib/links';
import type { MapsLabel, PublicBusiness, Season } from '@/lib/types';

type Tile = Pick<ComponentProps<typeof ActionTile>, 'event' | 'label' | 'hint' | 'tint' | 'icon' | 'href' | 'stay'>;

const THIRD: Record<MapsLabel, { icon: Tile['icon']; hint: string }> = {
  Directions: { icon: MapPin, hint: 'Find us' },
  Menu: { icon: UtensilsCrossed, hint: 'See the menu' },
  'Price list': { icon: Tag, hint: 'Our rates' },
  Services: { icon: Wrench, hint: 'What we do' },
  Catalogue: { icon: BookOpen, hint: 'Browse items' },
  Brochure: { icon: BookOpen, hint: 'Take a look' },
  Booking: { icon: CalendarCheck, hint: 'Book a visit' },
  Offers: { icon: Gift, hint: 'Deals for you' },
  'Wi-Fi': { icon: Wifi, hint: 'Get password' },
};

/** Tile leans toward the finger; a soft light follows it. */
function tilt(e: PointerEvent<HTMLDivElement>) {
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width;
  const y = (e.clientY - box.top) / box.height;
  el.style.transform = `perspective(520px) rotateX(${(0.5 - y) * 12}deg) rotateY(${(x - 0.5) * 12}deg)`;
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
}
const untilt = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.style.transform = ''; };

export default function CustomerCard({ business: b }: { business: PublicBusiness }) {
  const [toast, setToast] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [wifi, setWifi] = useState(false);
  // decided in the browser, so a cached page still drops the theme on time
  const [season, setSeason] = useState<Season>('none');
  useEffect(() => setSeason(activeSeason(b.season, b.season_end)), [b.season, b.season_end]);
  // each visitor can switch the snow off; their phone remembers it
  const [snowOff, setSnowOff] = useState(false);
  useEffect(() => {
    try { setSnowOff(localStorage.getItem('snow') === 'off'); } catch { /* storage blocked */ }
  }, []);
  const toggleSnow = () => {
    setSnowOff(!snowOff);
    try { localStorage.setItem('snow', snowOff ? 'on' : 'off'); } catch { /* storage blocked */ }
  };
  const snowing = season !== 'none' && !snowOff;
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

  const third = THIRD[b.maps_label] ?? THIRD.Directions;
  const isWifi = b.maps_label === 'Wi-Fi';
  const thirdHref = isWifi ? (b.wifi_name ? '#wifi' : null) : b.maps_url;

  // A button appears only when it is switched on and has somewhere to go.
  const tiles = ([
    b.show_whatsapp && b.whatsapp && { event: 'whatsapp', label: 'WhatsApp', hint: 'Chat with us', tint: '#22c55e', icon: MessageCircle, href: whatsappUrl(b.whatsapp, b.whatsapp_message) },
    b.show_instagram && b.instagram && { event: 'instagram', label: 'Instagram', hint: 'See our work', tint: '#ec4899', icon: InstagramIcon, href: instagramUrl(b.instagram) },
    b.show_maps && thirdHref && { event: 'maps', label: b.maps_label, hint: third.hint, tint: '#3b82f6', icon: third.icon, href: thirdHref, stay: isWifi },
    b.show_contact && { event: 'contact_save', label: 'Save Contact', hint: 'One tap', tint: 'var(--accent)', icon: UserPlus, href: `/${b.slug}/contact.vcf` },
  ] as (Tile | false | '' | null)[]).filter((t): t is Tile => Boolean(t));

  return (
    <MotionConfig reducedMotion="user">
      <div data-theme={b.theme} data-accent={b.accent} data-season={season} className="page">
        {snowing && <Snow />}
        <div className="aura" aria-hidden />
        <div className="orbs" aria-hidden><i /><i /></div>
        <main className="card-layout relative mx-auto w-full">
          {season !== 'none' && (
            <button type="button" onClick={toggleSnow} aria-pressed={!snowOff} aria-label="Snow" title={snowOff ? 'Turn snow on' : 'Turn snow off'} className="snow-toggle neu-press">
              <Snowflake className="size-4" aria-hidden />
              {snowOff ? 'Off' : 'On'}
            </button>
          )}
          <header className="area-hero flex flex-col items-center text-center">
            <div className="intro relative">
              <span className="intro-ring" aria-hidden />
              {snowing && (
                <svg className="snow-cap" viewBox="0 0 100 100" aria-hidden>
                  <path transform="translate(0 -1) scale(1 0.56)" d="M8 34C11 14 29 -1 50 -1s39 15 42 35c1 6-7 7-8 1-1-7-7-9-9-3-2 7-10 6-10-2 0-7-6-11-11-8-4 3-2 11-8 12s-6-8-11-9c-6-1-7 6-12 5-6-1-9 0-10 6-1 5-6 4-5-2Z" />
                </svg>
              )}
              <div className="ring-halo grid logo-size place-items-center rounded-full p-[3px]">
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
            <h1 className="name-shine rise mt-3 [animation-delay:750ms] text-[1.75rem] leading-tight font-extrabold tracking-tight break-words">{b.name}</h1>
            {b.tagline && <p className="rise text-muted mt-1 [animation-delay:820ms] line-clamp-1 text-sm">{b.tagline}</p>}
            {season !== 'none' && (
              <p className="greeting rise mt-2 [animation-delay:950ms]">
                {season === 'newyear' ? `✨ Happy New Year ${newYear()} ✨` : '❄ Warm winter wishes ❄'}
              </p>
            )}
          </header>

          <div className="area-shield rise relative [animation-delay:850ms]">
            {snowing && <Drift />}
            <ReviewShield business={b} fireworks={season === 'newyear'} />
          </div>

          {tiles.length > 0 && (
            <nav aria-label="Quick actions" className="area-tiles grid grid-cols-2 gap-4">
              {tiles.map((tile, i) => (
                <div
                  key={tile.event}
                  className={`tile-in ${tiles.length % 2 === 1 && i === tiles.length - 1 ? 'tile-wide col-span-2' : ''}`}
                  style={{ animationDelay: `${950 + i * 80}ms` }}
                  onPointerDown={tilt}
                  onPointerMove={tilt}
                  onPointerLeave={untilt}
                  onPointerUp={untilt}
                  onPointerCancel={untilt}
                >
                  {snowing && <Drift flip={i % 2 === 1} />}
                  <ActionTile slug={b.slug} {...tile} onActivate={tile.event === 'contact_save' ? showToast : tile.stay ? () => setWifi(true) : undefined} />
                </div>
              ))}
            </nav>
          )}

          {b.offer_enabled && b.offer_text && (
            <div className="area-offer rise relative [animation-delay:1250ms]">
              {snowing && <Drift flip />}
              <p className="offer flex items-center gap-3 rounded-2xl p-3 text-sm font-bold">
                <span className="offer-icon grid size-10 shrink-0 place-items-center rounded-xl">
                  <Gift className="size-5" aria-hidden />
                </span>
                <span className="line-clamp-2 min-w-0">{b.offer_text}</span>
              </p>
            </div>
          )}
        </main>

        <footer className="text-muted relative mt-auto pt-10 text-center text-xs">
          <a href={SITE_URL} className="inline-block p-2">
            Powered by <span className="font-bold">Algo Buddy</span>
          </a>
        </footer>

        {wifi && <WifiSheet name={b.wifi_name} password={b.wifi_password} onClose={() => setWifi(false)} />}
        <Toast show={toast} message="Contact Ready to Save ✓" />
      </div>
    </MotionConfig>
  );
}
