export type Theme = 'dark' | 'light';
export type Accent = 'sky' | 'amber';
export const BUTTON_TYPES = ['Directions', 'Menu', 'Price list', 'Services', 'Catalogue', 'Brochure', 'Booking', 'Offers', 'Wi-Fi'] as const;
export type MapsLabel = (typeof BUTTON_TYPES)[number];
export type Season = 'none' | 'winter' | 'newyear';
export type EventType = 'tap' | 'google_review' | 'whatsapp' | 'instagram' | 'maps' | 'contact_save';

/** What a visitor is allowed to see. */
export interface PublicBusiness {
  slug: string;
  name: string;
  tagline: string;
  logo_url: string | null;
  theme: Theme;
  accent: Accent;
  google_review_url: string | null;
  whatsapp: string | null;
  whatsapp_message: string;
  phone: string | null;
  instagram: string | null;
  maps_url: string | null;
  maps_label: MapsLabel;
  offer_text: string;
  offer_enabled: boolean;
  show_public_review_link: boolean;
  show_whatsapp: boolean;
  show_instagram: boolean;
  show_maps: boolean;
  show_contact: boolean;
  season: Season;
  season_end: string | null;
  wifi_name: string;
  wifi_password: string;
  is_active: true;
}

export type PausedBusiness = Pick<PublicBusiness, 'slug' | 'name' | 'theme' | 'accent'> & { is_active: false };

/** Full row, for admin and owner. */
export interface Business extends Omit<PublicBusiness, 'is_active'> {
  id: string;
  owner_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Feedback {
  id: string;
  business_id: string;
  rating: number;
  message: string;
  customer_name: string | null;
  customer_phone: string | null;
  is_read: boolean;
  created_at: string;
}
