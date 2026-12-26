'use client';

import { useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import LogoUpload from './LogoUpload';
import { defaultSeasonEnd } from '@/lib/season';
import { BUTTON_TYPES } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { normalizeInstagram, normalizePhone, normalizeUrl, normalizeWhatsApp, RESERVED_SLUGS, slugify } from '@/lib/links';
import type { Business } from '@/lib/types';

interface Props {
  business: Business | null; // null = new (admin only)
  isAdmin: boolean;
  onSaved: () => void;
}

function initial(b: Business | null) {
  return {
    name: b?.name ?? '',
    slug: b?.slug ?? '',
    tagline: b?.tagline ?? '',
    logo_url: b?.logo_url ?? '',
    theme: b?.theme ?? 'dark',
    accent: b?.accent ?? 'sky',
    google_review_url: b?.google_review_url ?? '',
    whatsapp: b?.whatsapp ?? '',
    whatsapp_message: b?.whatsapp_message ?? 'Hi! I found you through your Algo Buddy card.',
    phone: b?.phone ?? '',
    instagram: b?.instagram ?? '',
    maps_url: b?.maps_url ?? '',
    maps_label: b?.maps_label ?? 'Directions',
    offer_text: b?.offer_text ?? '',
    offer_enabled: b?.offer_enabled ?? false,
    show_public_review_link: b?.show_public_review_link ?? true,
    show_whatsapp: b?.show_whatsapp ?? true,
    show_instagram: b?.show_instagram ?? true,
    show_maps: b?.show_maps ?? true,
    show_contact: b?.show_contact ?? true,
    season: b?.season ?? 'none',
    season_end: b?.season_end ?? defaultSeasonEnd(),
    wifi_name: b?.wifi_name ?? '',
    wifi_password: b?.wifi_password ?? '',
  };
}
type Values = ReturnType<typeof initial>;
type TextKey = { [K in keyof Values]: Values[K] extends string ? K : never }[keyof Values];

const FRIENDLY: Record<string, string> = {
  businesses_slug_key: 'That URL slug is already taken.',
  businesses_slug_check: 'Slug can use a-z, 0-9 and single hyphens, and cannot be a reserved word.',
  businesses_whatsapp_check: 'Check the WhatsApp number (include country code).',
  businesses_phone_check: 'Check the phone number.',
  businesses_instagram_check: 'Check the Instagram username.',
};
const friendly = (message: string) =>
  Object.entries(FRIENDLY).find(([key]) => message.includes(key))?.[1] ?? message;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-muted px-1 text-xs font-semibold">{label}</span>
      {children}
    </label>
  );
}

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-2 text-sm font-semibold">
      {label}
      <input type="checkbox" role="switch" className="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export default function BusinessForm({ business, isAdmin, onSaved }: Props) {
  const [v, setV] = useState<Values>(() => initial(business));
  const [slugTouched, setSlugTouched] = useState(business !== null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setV((old) => ({ ...old, [key]: value }));
    setStatus(null);
  };

  const input = (key: TextKey, label: string, extra: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field label={label}>
      <input className="field" value={v[key]} onChange={(e) => set(key, e.target.value as Values[typeof key])} {...extra} />
    </Field>
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const slug = slugify(v.slug);
    if (isAdmin && (!v.name.trim() || !slug || RESERVED_SLUGS.includes(slug))) {
      return setStatus({ ok: false, text: 'Enter a business name and a valid, non-reserved slug.' });
    }

    // Fields an owner may change; admins get the rest too.
    const editable = {
      tagline: v.tagline.trim(),
      google_review_url: normalizeUrl(v.google_review_url),
      whatsapp: normalizeWhatsApp(v.whatsapp),
      whatsapp_message: v.whatsapp_message.trim(),
      phone: normalizePhone(v.phone),
      instagram: normalizeInstagram(v.instagram),
      maps_url: normalizeUrl(v.maps_url),
      maps_label: v.maps_label,
      offer_text: v.offer_text.trim(),
      offer_enabled: v.offer_enabled,
      show_whatsapp: v.show_whatsapp,
      show_instagram: v.show_instagram,
      show_maps: v.show_maps,
      show_contact: v.show_contact,
      season: v.season,
      season_end: v.season === 'none' ? null : v.season_end || defaultSeasonEnd(),
      wifi_name: v.wifi_name.trim(),
      wifi_password: v.wifi_password,
    };
    const payload = isAdmin
      ? { ...editable, name: v.name.trim(), slug, logo_url: normalizeUrl(v.logo_url), theme: v.theme, accent: v.accent, show_public_review_link: v.show_public_review_link }
      : editable;

    setBusy(true);
    setStatus(null);
    try {
      const table = supabase().from('businesses');
      const id = business?.id ?? createdId;
      const { data, error } = id
        ? await table.update(payload).eq('id', id).select('id').single()
        : await table.insert(payload).select('id').single();
      if (error) throw error;
      if (!id) setCreatedId(data.id as string);

      setStatus({ ok: true, text: 'Saved ✓ Live within 30 seconds.' });
      onSaved();
    } catch (err) {
      setStatus({ ok: false, text: friendly((err as { message?: string }).message ?? 'Could not save') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="neu-raised grid gap-4 rounded-3xl p-5 sm:grid-cols-2">
      {isAdmin && (
        <>
          <Field label="Business name">
            <input className="field" required maxLength={80} value={v.name}
              onChange={(e) => {
                const name = e.target.value;
                setV((old) => ({ ...old, name, slug: slugTouched ? old.slug : slugify(name) }));
                setStatus(null);
              }} />
          </Field>
          <Field label="URL slug (changing it breaks written NFC cards)">
            <input className="field" required maxLength={60} autoCapitalize="none" autoCorrect="off" value={v.slug}
              onChange={(e) => { setSlugTouched(true); set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')); }} />
          </Field>
        </>
      )}
      {business ? (
        <LogoUpload businessId={business.id} onUploaded={(url) => { set('logo_url', url); onSaved(); }} />
      ) : (
        <p className="text-muted self-end text-xs">Save first, then tap edit to upload a logo.</p>
      )}
      {input('tagline', 'Tagline', { maxLength: 100 })}
      {input('google_review_url', 'Google review link', { inputMode: 'url', autoCapitalize: 'none' })}
      {input('whatsapp', 'WhatsApp (10-digit Indian, or with country code)', { inputMode: 'tel' })}
      {input('whatsapp_message', 'WhatsApp pre-typed message', { maxLength: 300 })}
      {input('phone', 'Phone for Save Contact (optional)', { inputMode: 'tel' })}
      {input('instagram', 'Instagram username or link', { autoCapitalize: 'none' })}
      <Field label="Third button">
        <select className="field" value={v.maps_label} onChange={(e) => set('maps_label', e.target.value as Values['maps_label'])}>
          {BUTTON_TYPES.map((type) => <option key={type}>{type}</option>)}
        </select>
      </Field>
      {v.maps_label === 'Wi-Fi' ? (
        <>
          {input('wifi_name', 'Wi-Fi name (anyone with the card link can see it)', { maxLength: 40, autoCapitalize: 'none' })}
          {input('wifi_password', 'Wi-Fi password', { maxLength: 63, autoCapitalize: 'none', autoComplete: 'off' })}
        </>
      ) : (
        input('maps_url', `${v.maps_label} link`, { inputMode: 'url', autoCapitalize: 'none' })
      )}
      <Field label="Festive theme">
        <select className="field" value={v.season} onChange={(e) => set('season', e.target.value as Values['season'])}>
          <option value="none">None</option><option value="newyear">New Year</option><option value="winter">Winter</option>
        </select>
      </Field>
      {v.season !== 'none' && input('season_end', 'Last day (removes itself after this)', { type: 'date', required: true })}
      {input('offer_text', 'Offer strip text', { maxLength: 90, placeholder: 'Flat 10% off on your next visit' })}
      <Switch label="Show offer strip" on={v.offer_enabled} onChange={(on) => set('offer_enabled', on)} />
      <fieldset className="neu-inset flex flex-col gap-1 rounded-2xl p-4 sm:col-span-2">
        <legend className="sr-only">Buttons on the card</legend>
        <p className="text-muted text-xs font-semibold">Buttons on the card. Switched-off or empty buttons are hidden.</p>
        <div className="grid gap-x-6 sm:grid-cols-2">
          <Switch label="WhatsApp" on={v.show_whatsapp} onChange={(on) => set('show_whatsapp', on)} />
          <Switch label="Instagram" on={v.show_instagram} onChange={(on) => set('show_instagram', on)} />
          <Switch label="Third button" on={v.show_maps} onChange={(on) => set('show_maps', on)} />
          <Switch label="Save Contact" on={v.show_contact} onChange={(on) => set('show_contact', on)} />
        </div>
      </fieldset>
      {isAdmin && (
        <>
          <Field label="Theme">
            <select className="field" value={v.theme} onChange={(e) => set('theme', e.target.value as Values['theme'])}>
              <option value="dark">Dark Luxury</option><option value="light">Soft Light</option>
            </select>
          </Field>
          <Field label="Accent">
            <select className="field" value={v.accent} onChange={(e) => set('accent', e.target.value as Values['accent'])}>
              <option value="sky">Sky blue</option><option value="amber">Amber</option>
            </select>
          </Field>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" className="size-5 accent-(--accent)" checked={v.show_public_review_link} onChange={(e) => set('show_public_review_link', e.target.checked)} />
            Offer Google link to unhappy customers too (recommended)
          </label>
        </>
      )}
      <div className="flex flex-col gap-2 sm:col-span-2">
        {status && <p role="status" className={`text-sm ${status.ok ? 'text-green-500' : 'text-red-500'}`}>{status.text}</p>}
        <button disabled={busy} className="neu-press h-12 rounded-2xl font-bold disabled:opacity-60">
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}
