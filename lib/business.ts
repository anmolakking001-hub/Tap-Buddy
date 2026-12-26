import { cache } from 'react';
import { rpc } from './rpc';
import type { PausedBusiness, PublicBusiness } from './types';

export const getBusiness = cache(async (slug: string) => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  return rpc<PublicBusiness | PausedBusiness | null>(
    'get_business',
    { p_slug: slug },
    { next: { revalidate: 30 } },
  );
});
