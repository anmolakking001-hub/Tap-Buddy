'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Business } from '@/lib/types';

/** ownerOnly filters to the signed-in user's rows (RLS already blocks everyone else's). */
export function useBusinesses(ownerOnly: boolean) {
  const [list, setList] = useState<Business[] | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    let query = supabase().from('businesses').select('*').order('name');
    if (ownerOnly) {
      const { data } = await supabase().auth.getSession();
      query = query.eq('owner_id', data.session?.user.id ?? '00000000-0000-0000-0000-000000000000');
    }
    const { data, error: queryError } = await query;
    if (queryError) return setError(queryError.message);
    setError('');
    setList(data as Business[]);
  }, [ownerOnly]);

  useEffect(() => { void reload(); }, [reload]);

  return { list, error, reload };
}
