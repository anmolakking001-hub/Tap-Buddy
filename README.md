# Algo Buddy — NFC Smart Business Hub

One Next.js app, unlimited businesses at `algobuddystudio.in/<slug>`.

## Folder structure
```
app/
  layout.tsx, globals.css        fonts, themes, neumorphic utilities, animations
  page.tsx, not-found.tsx, error.tsx
  [slug]/page.tsx                customer card (server-rendered, cached 30 s)
  [slug]/contact.vcf/route.ts    Save Contact download
  admin/                         Super Admin panel
  dashboard/                     business owner dashboard
components/                      CustomerCard, ReviewShield, ActionTile, forms, stats, QR
lib/                             types, links, vCard, Supabase, event tracking
supabase/schema.sql              tables, RLS policies, functions
```

## Setup
1. **Supabase**: create a project. SQL Editor > paste `supabase/schema.sql` > Run.
2. **Turn off public sign-ups**: Authentication > Sign In / Providers > disable "Allow new users to sign up".
3. **Your admin login**: Authentication > Users > Add user (tick auto-confirm). Then run:
   ```sql
   insert into public.app_admins (user_id)
     select id from auth.users where email = 'you@example.com';
   ```
4. **Env vars**: copy `.env.example` to `.env.local` and fill in the project URL and anon/publishable key
   (Project Settings > API). Put the service_role/secret key only in `SUPABASE_SERVICE_ROLE_KEY`.
5. **Run** (Node 20.9+):
   ```bash
   npm install
   npm run dev          # http://localhost:3000/admin
   npm run typecheck
   npm run build
   ```

## Deploy
**Vercel**: push to GitHub > Import project > add the four env vars > Deploy > Settings > Domains >
add `algobuddystudio.in` and set the DNS records Vercel shows. Note: the free Hobby plan is for
non-commercial use only, so a paid client service needs Pro.

**Netlify** (`netlify.toml` already holds the public settings):
1. Put the contents of this folder in a private GitHub repository (`package.json` at the top level).
2. Netlify > Add new project > Import an existing project > GitHub > pick the repository > Deploy.
3. Site configuration > Environment variables: add `SUPABASE_SERVICE_ROLE_KEY`, then redeploy.
4. Domain management > add `algobuddystudio.in` and set the DNS records Netlify shows.

`NEXT_PUBLIC_*` values are baked in at build time: redeploy after changing them.

## Daily use
- New client: `/admin` > Add > fill > Save. Then copy the URL and write it to the NFC tag (e.g. with NFC Tools).
- Owner access: `/admin` > edit a business > Owner login > email + password.
- Owners can edit logo, links, tagline and offer, see stats and feedback, and change their password.
  Name, slug, theme, pause and delete are admin-only.
- Only logins listed in `app_admins` can use `/admin`; the database enforces this.
- Edits and pause/activate reach the public page within about 30 seconds.

## Test on real phones before selling
- [ ] iPhone Safari: Save Contact opens/downloads the contact and it imports
- [ ] Android Chrome: same, plus vibration on tap
- [ ] WhatsApp, Instagram and Maps open correctly
- [ ] 5 stars opens Google; 2 stars shows the private form and it appears in `/dashboard`
- [ ] Both themes

## Good to know
- **Google review policy**: Google's Maps content policy prohibits discouraging negative reviews or
  selectively soliciting positive ones. So the private form also shows a small "Post a public review"
  link by default. Turning it off (per business, admin only) risks review removal or profile restrictions.
- iPhones do not support web vibration; everything else works.
- "Clicks" counts taps on buttons, not reviews actually posted or contacts actually saved.
- Tracking and feedback are public endpoints. Feedback is limited to 20 per business per 10 minutes;
  analytics can be inflated by someone determined. Add a CAPTCHA or edge rate limit if that happens.

## Festive theme
`/admin` or `/dashboard` > edit > **Festive theme**: New Year or Winter, with a last day (default 10 January).
The card checks the date in India time and drops the theme by itself after that day.
