export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://algobuddystudio.in').replace(/\/+$/, '');

export const RESERVED_SLUGS = ['admin', 'dashboard', 'api'];

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '');

export const whatsappUrl = (number: string, message: string): string =>
  `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

export const instagramUrl = (handle: string): string => `https://www.instagram.com/${handle}/`;

/** Accepts "98765 43210", "+91-98765-43210" etc. 10-digit numbers are assumed to be Indian. */
export function normalizeWhatsApp(input: string): string | null {
  let digits = input.replace(/\D/g, '').replace(/^0+/, '');
  if (digits.length === 10) digits = `91${digits}`;
  return digits || null;
}

export function normalizePhone(input: string): string | null {
  const trimmed = input.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return null;
  return trimmed.startsWith('+') ? `+${digits}` : digits;
}

/** Accepts "@name", "name" or a full profile URL. */
export function normalizeInstagram(input: string): string | null {
  const value = input
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0];
  return value || null;
}

export function normalizeUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  if (/^https:\/\//i.test(value)) return `https://${value.slice(8)}`;
  if (/^http:\/\//i.test(value)) return `https://${value.slice(7)}`;
  return `https://${value}`;
}
