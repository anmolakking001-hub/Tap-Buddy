import { instagramUrl, SITE_URL } from './links';
import type { PublicBusiness } from './types';

const escape = (value: string): string =>
  value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

/** vCard 3.0 is the version both iOS and Android import reliably. */
export function buildVCard(b: PublicBusiness): string {
  const phone = b.phone ?? (b.whatsapp ? `+${b.whatsapp}` : null);
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${escape(b.name)};;;`,
    `FN:${escape(b.name)}`,
    `ORG:${escape(b.name)}`,
    phone && `TEL;TYPE=CELL:${phone}`,
    `URL:${SITE_URL}/${b.slug}`,
    b.show_instagram && b.instagram && `URL:${instagramUrl(b.instagram)}`,
    b.show_maps && b.maps_label !== 'Wi-Fi' && b.maps_url && `URL:${b.maps_url}`,
    b.tagline && `NOTE:${escape(b.tagline)}`,
    'END:VCARD',
  ];
  return lines.filter(Boolean).join('\r\n') + '\r\n';
}
