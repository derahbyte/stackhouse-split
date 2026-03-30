# ToolFlow

ToolFlow is a responsive personal workspace platform for launching tools, tracking focus time, and reviewing usage analytics across laptop and phone web. The current codebase uses Next.js, Tailwind CSS, Recharts, Supabase, and a Chrome extension for active-tab tracking.

## Default seeded tools

ToolFlow now ships with these seed categories and tools:

- AI: ChatGPT, Claude, Cursor, Relume
- Design: Canva, Framer, Adobe Firefly
- Development: WordPress, Elementor, WPCode, GitHub
- Business: GoHighLevel, Make.com
- Finance: QuickBooks, Stripe
- Communication: Gmail, WhatsApp, Slack, Google Calendar
- Other: Jasper, Surfer SEO, Notion

## What is complete

- Responsive dashboard with searchable tool cards
- Categories, favorites, add, edit, and delete flows
- One-click tool launch
- Analytics charts for:
  - daily usage per tool
  - weekly trend
  - most used tools
  - category breakdown
  - top tools today
  - total focused time
- Settings page with:
  - tracking toggle
  - idle timeout
  - export format
  - privacy mode
  - extension sync token generation
- Supabase magic-link auth scaffold
- Supabase-backed sync for tools, settings, and usage analytics when signed in
- Local fallback mode when Supabase is not configured
- PWA manifest and service worker registration for add-to-home-screen support
- Chrome extension with:
  - active-tab-only tracking
  - idle pause handling
  - domain matching against saved tools
  - daily usage storage
  - sync to the ToolFlow backend

## What still needs manual setup by you

- Create a Supabase project
- Run the SQL migration
- Add real environment variables in `.env.local`
- Enable email auth in Supabase if you want magic links
- Load the unpacked Chrome extension in Chrome

## Final folder structure

```text
ToolFlow/
  app/
    analytics/
      page.tsx
    api/
      extension/
        domains/
          route.ts
        sync/
          route.ts
        token/
          route.ts
      tools/
        seed/
          route.ts
      usage/
        export/
          route.ts
    auth/
      callback/
        route.ts
      page.tsx
    globals.css
    layout.tsx
    page.tsx
    settings/
      page.tsx
  components/
    charts/
      analytics-view.tsx
      chart-card.tsx
    dashboard/
      dashboard-view.tsx
      icon-badge.tsx
      stat-card.tsx
      tool-card.tsx
    forms/
      tool-form.tsx
    layout/
      page-header.tsx
      shell.tsx
    providers/
      app-data-provider.tsx
    pwa/
      pwa-register.tsx
    settings/
      settings-view.tsx
    ui/
      button.tsx
      card.tsx
      input.tsx
      select.tsx
      textarea.tsx
  data/
    demo.ts
  extension/
    icons/
      icon-16.png
      icon-32.png
      icon-48.png
      icon-128.png
    manifest.json
    src/
      background.js
      options.html
      popup.html
      popup.js
      styles.css
  lib/
    supabase/
      admin.ts
      client.ts
      server.ts
    validation/
      schemas.ts
    storage.ts
    utils.ts
  public/
    icons/
      icon-192.png
      icon-512.png
    favicon.svg
    manifest.webmanifest
    sw.js
  supabase/
    migrations/
      20260326_init.sql
  types/
    index.ts
  .env.example
  eslint.config.mjs
  next.config.ts
  package.json
  postcss.config.js
  SECURITY_REVIEW.md
  TEST_CHECKLIST.md
  tsconfig.json
```

## Environment variables

Copy `.env.example` to `.env.local`:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Notes:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are safe public browser values.
- `SUPABASE_SERVICE_ROLE_KEY` must stay server-side only.
- The Chrome extension never uses the service-role key.

## Exact commands to run locally

```bash
cd C:\Users\derah\OneDrive\Documents\Playground\ToolFlow
npm.cmd install
copy .env.example .env.local
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

If port `3000` is busy, Next.js will choose another local port automatically. Update the extension popup app URL to match.

## Supabase setup

1. Create a new Supabase project
2. Open the SQL editor
3. Run [20260326_init.sql](C:/Users/derah/OneDrive/Documents/Playground/ToolFlow/supabase/migrations/20260326_init.sql)
4. Enable Email auth in `Authentication > Providers`
5. Add your local callback URL:
   `http://localhost:3000/auth/callback`
6. Add your production callback URL after deployment:
   `https://your-domain.com/auth/callback`

## How laptop and phone sync works

- Signed-out users run in local mode with browser storage
- Signed-in users sync tools, settings, and usage with Supabase
- Phone web can use the same signed-in account and see synced analytics
- The Chrome extension writes daily usage totals back to Supabase, and the web app reads those totals

## How to test the laptop version

1. Start the app with `npm.cmd run dev`
2. Open `http://localhost:3000` or the port shown by Next.js
3. Verify dashboard behavior:
   - search works
   - category filters work
   - add/edit/delete/favorite works
   - tools open correctly
4. Open Analytics and confirm charts render
5. Open Settings and change:
   - tracking
   - idle timeout
   - export format
   - privacy mode
6. Sign in with a Supabase magic link
7. Refresh the app and confirm your signed-in session persists

## How to test the phone web version

1. Make sure your laptop and phone are on the same network
2. Start the app with `npm.cmd run dev`
3. Open the network URL shown by Next.js on your phone browser
4. Sign in with the same Supabase account used on laptop
5. Confirm:
   - dashboard layout is easy to tap
   - analytics charts are visible and scroll cleanly
   - the same tools/settings appear on both devices
6. Add ToolFlow to the home screen from your phone browser
7. Reopen from the home screen and confirm it launches as an installed web app

## How to load the Chrome extension

1. Open Chrome
2. Go to `chrome://extensions`
3. Turn on Developer mode
4. Click `Load unpacked`
5. Select:
   `C:\Users\derah\OneDrive\Documents\Playground\ToolFlow\extension`
6. Open the ToolFlow app and sign in
7. Open Settings
8. Click `Generate sync token`
9. Open the extension popup
10. Enter:
   - your ToolFlow app URL
   - the sync token
11. Keep tracking enabled

## How to test the Chrome extension sync flow

1. Save a few tools in ToolFlow with correct domains
2. Generate a sync token in Settings
3. Configure the extension popup
4. Visit one of your saved tool domains in Chrome
5. Keep that tab active for at least a minute
6. Switch away from the browser or go idle to confirm tracking pauses
7. Wait for the extension sync cycle or reopen the app and refresh
8. Check Analytics to confirm the usage appears for the matching tool

## Deployment steps

### Vercel

1. Push the project to Git
2. Import the repository into Vercel
3. Add the same environment variables from `.env.local`
4. Set `NEXT_PUBLIC_APP_URL` to your production URL
5. Deploy

### After deployment

1. Add the production callback URL in Supabase auth settings
2. Sign in on the deployed app
3. Generate a fresh extension sync token
4. Update the extension popup app URL to the deployed domain
5. Verify analytics sync in production

## Release-readiness notes

- `npm.cmd run lint` passes
- `npm.cmd run build` passes
- `npm.cmd run typecheck` passes through the production build flow
- No hardcoded secrets are stored in the repo
- URL and settings validation use Zod
- The app supports local fallback if Supabase is not configured

## Remaining limitations

- Chrome extensions do not run on mobile browsers, so phone usage is shown through synced analytics rather than automatic phone tracking
- Cross-device sync depends on a real Supabase project and a signed-in user session
- The extension tracks saved tool domains, not arbitrary page-by-page intent
