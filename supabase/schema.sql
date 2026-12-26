-- Algo Buddy NFC Business Hub
-- Run the whole file in Supabase: SQL Editor > New query > Run. Safe to re-run.

-- ───────────── Tables ─────────────
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 60
           and slug not in ('admin','dashboard','api')),
  name text not null check (length(btrim(name)) between 1 and 80),
  tagline text not null default '' check (length(tagline) <= 100),
  logo_url text check (logo_url ~ '^https://'),
  theme text not null default 'dark' check (theme in ('dark','light')),
  accent text not null default 'sky' check (accent in ('sky','amber')),
  google_review_url text check (google_review_url ~ '^https://'),
  whatsapp text check (whatsapp ~ '^[1-9][0-9]{7,14}$'),
  whatsapp_message text not null default 'Hi! I found you through your Algo Buddy card.'
    check (length(whatsapp_message) <= 300),
  phone text check (phone ~ '^\+?[0-9]{7,15}$'),
  instagram text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  maps_url text check (maps_url ~ '^https://'),
  maps_label text not null default 'Directions' check (maps_label in ('Directions','Menu','Brochure')),
  offer_text text not null default '' check (length(offer_text) <= 90),
  offer_enabled boolean not null default false,
  show_public_review_link boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  business_id uuid not null references public.businesses(id) on delete cascade,
  event_type text not null check (event_type in
    ('tap','google_review','whatsapp','instagram','maps','contact_save')),
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_biz_time
  on public.analytics_events (business_id, created_at desc);

create table if not exists public.private_feedback (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  rating smallint not null check (rating between 1 and 3),
  message text not null check (length(btrim(message)) between 3 and 1000),
  customer_name text check (length(customer_name) <= 60),
  customer_phone text check (length(customer_phone) <= 20),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists private_feedback_biz_time
  on public.private_feedback (business_id, created_at desc);
create index if not exists businesses_owner on public.businesses (owner_id);

-- Switches for the four card buttons (safe to re-run on an existing database).
alter table public.businesses
  add column if not exists show_whatsapp boolean not null default true,
  add column if not exists show_instagram boolean not null default true,
  add column if not exists show_maps boolean not null default true,
  add column if not exists show_contact boolean not null default true;

-- Seasonal theme, Wi-Fi button and more button types.
alter table public.businesses
  add column if not exists season text not null default 'none' check (season in ('none','winter','newyear')),
  add column if not exists season_end date,
  add column if not exists wifi_name text not null default '' check (length(wifi_name) <= 40),
  add column if not exists wifi_password text not null default '' check (length(wifi_password) <= 63);
alter table public.businesses drop constraint if exists businesses_maps_label_check;
alter table public.businesses add constraint businesses_maps_label_check
  check (maps_label in ('Directions','Menu','Brochure','Price list','Catalogue','Services','Booking','Offers','Wi-Fi'));

-- ───────────── Helpers and triggers ─────────────
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.app_admins a where a.user_id = auth.uid());
$$;

-- Owners may edit logo, links, tagline and offer. Everything else is admin-only.
create or replace function public.guard_business_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if auth.uid() is not null and not public.is_admin() then
    if (new.id, new.owner_id, new.slug, new.name, new.theme, new.accent,
        new.show_public_review_link, new.is_active, new.created_at)
       is distinct from
       (old.id, old.owner_id, old.slug, old.name, old.theme, old.accent,
        old.show_public_review_link, old.is_active, old.created_at) then
      raise exception 'Only an admin can change that field';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists guard_business_update on public.businesses;
create trigger guard_business_update before update on public.businesses
  for each row execute function public.guard_business_update();

-- ───────────── Row-Level Security ─────────────
alter table public.app_admins       enable row level security;
alter table public.businesses       enable row level security;
alter table public.analytics_events enable row level security;
alter table public.private_feedback enable row level security;

revoke all on public.app_admins, public.businesses, public.analytics_events, public.private_feedback
  from anon, authenticated;
grant select on public.app_admins to authenticated;
grant select, insert, update, delete on public.businesses to authenticated;
grant select on public.analytics_events to authenticated;
grant select on public.private_feedback to authenticated;
grant update (is_read) on public.private_feedback to authenticated;

drop policy if exists admins_self on public.app_admins;
create policy admins_self on public.app_admins for select to authenticated
  using (user_id = auth.uid());

drop policy if exists biz_select on public.businesses;
create policy biz_select on public.businesses for select to authenticated
  using (public.is_admin() or owner_id = auth.uid());

drop policy if exists biz_insert on public.businesses;
create policy biz_insert on public.businesses for insert to authenticated
  with check (public.is_admin());

drop policy if exists biz_update on public.businesses;
create policy biz_update on public.businesses for update to authenticated
  using (public.is_admin() or owner_id = auth.uid())
  with check (public.is_admin() or owner_id = auth.uid());

drop policy if exists biz_delete on public.businesses;
create policy biz_delete on public.businesses for delete to authenticated
  using (public.is_admin());

drop policy if exists events_select on public.analytics_events;
create policy events_select on public.analytics_events for select to authenticated
  using (public.is_admin() or exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

drop policy if exists feedback_select on public.private_feedback;
create policy feedback_select on public.private_feedback for select to authenticated
  using (public.is_admin() or exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

drop policy if exists feedback_update on public.private_feedback;
create policy feedback_update on public.private_feedback for update to authenticated
  using (public.is_admin() or exists (
    select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

-- ───────────── Public API (visitors never touch tables directly) ─────────────
create or replace function public.get_business(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when b.is_active then
    (to_jsonb(b) - 'id' - 'owner_id' - 'created_at' - 'updated_at')
      || case when b.show_maps and b.maps_label = 'Wi-Fi' then '{}'::jsonb
              else jsonb_build_object('wifi_name', '', 'wifi_password', '') end
  else
    jsonb_build_object('slug', b.slug, 'name', b.name, 'theme', b.theme,
                       'accent', b.accent, 'is_active', false)
  end
  from public.businesses b where b.slug = p_slug;
$$;

create or replace function public.track_event(p_slug text, p_type text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from public.businesses where slug = p_slug and is_active;
  if v_id is null then return; end if;
  insert into public.analytics_events (business_id, event_type) values (v_id, p_type);
end $$;

create or replace function public.submit_feedback(
  p_slug text, p_rating int, p_message text,
  p_name text default null, p_phone text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from public.businesses where slug = p_slug and is_active;
  if v_id is null then raise exception 'Business not found'; end if;
  -- basic flood protection: 20 messages per business per 10 minutes
  if (select count(*) from public.private_feedback
      where business_id = v_id and created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Too many messages, please try again later';
  end if;
  insert into public.private_feedback (business_id, rating, message, customer_name, customer_phone)
  values (v_id, p_rating, btrim(p_message), nullif(btrim(p_name), ''), nullif(btrim(p_phone), ''));
end $$;

-- ───────────── Dashboard API (RLS applies: owners only see their own) ─────────────
create or replace function public.get_stats(p_business_id uuid default null, p_days int default null)
returns table (event_type text, total bigint)
language sql stable security invoker set search_path = '' as $$
  select e.event_type, count(*)
  from public.analytics_events e
  where (p_business_id is null or e.business_id = p_business_id)
    and (p_days is null or e.created_at > now() - make_interval(days => p_days))
  group by e.event_type;
$$;

create or replace function public.assign_owner(p_business_id uuid, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_user uuid;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  if nullif(btrim(p_email), '') is not null then
    select id into v_user from auth.users where lower(email) = lower(btrim(p_email));
    if v_user is null then
      raise exception 'No login exists for that email. Create it in Supabase > Authentication > Users first.';
    end if;
  end if;
  update public.businesses set owner_id = v_user where id = p_business_id;
end $$;

-- Taps per day (Indian time), including days with none.
create or replace function public.get_daily_taps(p_business_id uuid, p_days int default 14)
returns table (day date, total bigint)
language sql stable security invoker set search_path = '' as $$
  select d::date, count(e.id)
  from generate_series(
    (now() at time zone 'Asia/Kolkata')::date - (least(greatest(p_days, 1), 90) - 1),
    (now() at time zone 'Asia/Kolkata')::date, interval '1 day') d
  left join public.analytics_events e
    on e.business_id = p_business_id and e.event_type = 'tap'
   and (e.created_at at time zone 'Asia/Kolkata')::date = d::date
  group by d order by d;
$$;
revoke execute on function public.get_daily_taps(uuid,int) from public, anon;
grant execute on function public.get_daily_taps(uuid,int) to authenticated;

revoke execute on function
  public.get_business(text), public.track_event(text,text),
  public.submit_feedback(text,int,text,text,text), public.get_stats(uuid,int),
  public.assign_owner(uuid,text), public.is_admin()
  from public, anon, authenticated;
grant execute on function
  public.get_business(text), public.track_event(text,text),
  public.submit_feedback(text,int,text,text,text) to anon, authenticated;
grant execute on function
  public.get_stats(uuid,int), public.assign_owner(uuid,text), public.is_admin() to authenticated;

-- ───────────── Logo uploads (Supabase Storage) ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 2097152, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Files live at logos/<business id>/<file>. Admin, or that business's owner, may upload.
drop policy if exists logo_upload on storage.objects;
create policy logo_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'logos' and (public.is_admin() or exists (
    select 1 from public.businesses b
    where b.id::text = (storage.foldername(objects.name))[1] and b.owner_id = auth.uid())));

-- ───────────── After creating your own login, make it the Super Admin ─────────────
-- insert into public.app_admins (user_id)
--   select id from auth.users where email = 'you@example.com';
