import { createClient } from '@supabase/supabase-js';

// Server only. The service role key must never start with NEXT_PUBLIC_.
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceKey) return fail('Server is missing SUPABASE_SERVICE_ROLE_KEY.', 500);

  const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!token) return fail('Please sign in again.', 401);

  const options = { auth: { persistSession: false, autoRefreshToken: false } };
  // Acts as the caller, so the database itself decides whether they are an admin.
  const caller = createClient(url, anonKey, { ...options, global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: isAdmin, error: adminError } = await caller.rpc('is_admin');
  if (adminError || isAdmin !== true) return fail('Admins only.', 403);

  const body = (await req.json().catch(() => null)) as { businessId?: unknown; email?: unknown; password?: unknown } | null;
  const businessId = typeof body?.businessId === 'string' ? body.businessId : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!businessId || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Enter a valid email.', 400);
  if (password.length < 8) return fail('Password must be at least 8 characters.', 400);

  const service = createClient(url, serviceKey, options);
  const { error: createError } = await service.auth.admin.createUser({ email, password, email_confirm: true });
  const existed = createError?.code === 'email_exists';
  if (createError && !existed) return fail(createError.message, 400);

  const { error: linkError } = await caller.rpc('assign_owner', { p_business_id: businessId, p_email: email });
  if (linkError) return fail(linkError.message, 400);

  if (existed) {
    const { data: row } = await service.from('businesses').select('owner_id').eq('id', businessId).single();
    const ownerId = row?.owner_id as string | undefined;
    if (!ownerId) return fail('Could not find that login.', 400);
    const { data: adminRow, error: lookupError } = await service
      .from('app_admins').select('user_id').eq('user_id', ownerId).maybeSingle();
    if (lookupError) return fail(lookupError.message, 500);
    // never let this form change an admin's password
    if (adminRow) return Response.json({ message: 'Linked. Admin password left unchanged.' });
    const { error } = await service.auth.admin.updateUserById(ownerId, { password });
    if (error) return fail(error.message, 400);
  }
  return Response.json({ message: existed ? 'Owner linked and password reset ✓' : 'Owner login created ✓' });
}
