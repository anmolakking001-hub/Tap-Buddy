/** Tiny REST call to a Postgres function. Keeps the customer page free of the Supabase SDK. */
export async function rpc<T>(
  fn: string,
  args: Record<string, unknown>,
  init: RequestInit & { next?: { revalidate: number } } = {},
): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Missing Supabase environment variables.');

  const headers: Record<string, string> = { apikey: key, 'Content-Type': 'application/json' };
  // Legacy anon keys are JWTs and also go in Authorization; new "sb_publishable_" keys must not.
  if (!key.startsWith('sb_')) headers.Authorization = `Bearer ${key}`;

  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    ...init,
    method: 'POST',
    headers,
    body: JSON.stringify(args),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Request failed (${res.status}): ${text}`);
  return (text ? JSON.parse(text) : null) as T;
}
