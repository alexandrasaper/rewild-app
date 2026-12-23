# REWILD App — Source of Truth

_Single source of truth for the REWILD companion app. Keep this current: update it and commit on every change to the app (see [AGENTS.md](../AGENTS.md))._

**Last updated:** 2026-12-16

---

## What it is

A guest-facing companion app for **REWILD** — Alexandra Saper's women-only expedition through Southern Africa, **March 26 – April 5, 2027** (11 days / 10 nights), across **Zimbabwe (Victoria Falls) → Botswana (the Okavango Delta) → South Africa (Cape Town)**, ~24–30 women, by application.

It's the *front-of-house* layer for guests — before and during the trip. (Distinct from the internal trip-ops admin tool, which is a separate project.)

- **Live:** https://alexandrasaper.github.io/rewild-app/
- **Repo:** https://github.com/alexandrasaper/rewild-app
- **Install:** it's an installable PWA — open the link, then "Add to Home Screen" (behaves like a native app, works offline).

---

## Features

- **Home** — context-aware: pre-trip countdown → "Today at a glance" during the trip → post-trip "Rewilded" recap (by-the-numbers). Shows latest update, the route map, quick links, a Safety shortcut, and the Shareables studio. Footer shows an "Updated [date]" build stamp (tap to refresh) and the app supports **pull-to-refresh**.
- **Itinerary** — the real day-by-day plan. Each day's overview is always visible; the detailed hour-by-hour **unlocks the evening before** (clock-gated against the phone's own clock, so it works offline). Host preview via `?day=N` / `?day=done`.
- **Interactive map** — the illustrated REWILD expedition map with a live "you are here" marker that advances by trip day; each stop is tappable → jumps to that leg of the itinerary.
- **People** — guest directory (placeholder until Supabase), guides & experts (with website + Instagram), and a **My bio** form with a public section (shared) + a private, host-only section (arrival/departure flights, dietary, medical, emergency contact, insurance).
- **Field Guide** — A letter from Alexandra, Packing list (checkable), Visas & borders (per-passport table), Health (malaria/yellow fever/vaccines/fitness/bush safety/first aid), Contacts & emergencies (tappable), Read · Watch · Listen (books, films, short reads, talks, Spotify).
- **Updates** — announcements feed + a host composer (host mode via `?host=1`).
- **Shareables studio** — branded Instagram-story graphics generated on-device: Classic, On-your-photo, Statement, Recap. Downloads a 1080×1920 PNG.

---

## Tech setup

- **Stack:** React 19 + TypeScript + Vite 8. Installable **PWA** (manifest + service worker). No framework beyond React; tiny in-app view switching (no router).
- **Brand:** bone & bronze palette, Cormorant Garamond + Inter. Tokens live in `src/index.css`. Logo and illustrated map are the real assets from rewild.thewayfaress.com (`public/images/`).
- **Base path:** built for a GitHub Pages sub-path — `vite.config.ts` sets `base: '/rewild-app/'`; all asset/SW/manifest paths use `import.meta.env.BASE_URL`.
- **Data layer:** `src/lib/api.ts` with two adapters — a local fallback (localStorage, works with no backend) and a **Supabase** adapter (used when `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are set in `.env`). Schema + row-level security in `supabase/schema.sql`; setup steps in `SETUP.md`.
- **Content** lives in editable data files: `src/trip.ts` (itinerary), `src/guide.ts` (packing/visas/health/safety/library/letter), `src/people.ts`, `src/announcements.ts`.
- **Service worker** (`public/sw.js`): network-first for the page (always fresh online), cache only as an offline fallback; auto-updates and the app reloads itself when a new version is live.

---

## How to run

```bash
npm install
npm run dev
```
Opens on http://localhost:5173/ (dev base is `/`).

**Build:**
```bash
npm run build
```
Outputs to `dist/`.

**Deploy** (GitHub Pages, served from the `gh-pages` branch):
```bash
npm run build
touch dist/.nojekyll
cd dist && git add -A && git commit -m "Deploy" && git push origin gh-pages
```
- `dist/` has its own git repo whose `origin` is this repo's `gh-pages` branch — that's intentional (keeps built output off `main`).
- Pushing to GitHub triggers Claude Code's safety prompt; it needs Alexandra's approval. Use a normal (fast-forward) push, not `--force`.
- **Always verify after deploy:** the live site should serve the new build within ~30s; confirm the "Updated [date]" stamp at the bottom of Home.

---

## Decisions log

_Newest first. Each entry: the decision, then **Why**._

### 2026-12-23 — Big screen-by-screen UX pass + no-login demo deploy

Worked through the app screen by screen with Alexandra. All of this is content/UI in the data + component files; the Supabase backend is unchanged except for new tables/functions in `supabase/schema.sql` (see below).

- **Home:** countdown is now a **100-day** window (dot starts at the left); "You're all caught up" → a persistent **"Finish setting up your bio →"** nudge; the three route stops are now **tappable button chips**; **"Before we go"** moved directly under the map and **"Safety & essentials"** dropped to the bottom; the shareables card is now **"Create an Instagram story"** with an IG icon. The map's "you are here" already auto-advances by date (Vic Falls → day 4 Delta → day 8 Cape Town) — confirmed, no change needed.
- **Founding Circle:** first-ten guests see a **badge on Home**, keyed to their email via `is_founder()` + a `founder` flag on `allowed_emails`. Dev preview: `?founder=1`.
- **Itinerary:** three **distinct destination colors** (Vic Falls blue, Delta green, Cape Town terracotta); **all venue/restaurant/lodge names scrubbed to descriptions** (per Alexandra: keep it vague until booked — add names back later); "Langa" → "Langa Township"; a date-driven **"Today's schedule"** pins to the top during the trip; day cards are now **collapsed summaries that expand on tap**, only once unlocked (locked days muted with "Unlocks the evening before"); each day/today can show **guides with you today** (chips → their bio). Vic Falls dining: removed Lookout Café; Zimbabwean-cuisine lunch **pulled** pending cost negotiation (see Pricing page note).
- **People:** Guides & experts is now a **compact photo grid** (avatar + name + short role; tap → bio). Alexandra's bio rewritten (content creator + curator/host of group trips incl. REWILD; 77 countries; Cape Town). My-bio photo "+" centered; placeholder → "world-record mountain biker".
- **Guide:** **packing list saves to the guest's account** (`packing_lists` table + device cache); **letter** replaced with the briefing-packet text (app-adapted) and signed in **Homemade Apple** (the packet's signature font, self-hosted in `public/fonts/`); **WhatsApp +1 602-615-5106** added to Contacts; **Visas** has a passport **dropdown** (gold, in a white card) that compiles one passport's rules, "Your passport" is now **checkmark bullets**, a universal SARS-declaration note, and a bold **"Always verify your own requirements."** disclaimer tied to a `*`; **Read·Watch·Listen** section icons; added **Naledi** and **The Ivory Game** (Netflix) to Watch.
- **Shareables:** "tag the journey" → "tag @thewayfaress". Studio still makes type-only cards — **photo customization is promised on the Home card but not built yet** (open decision: build it or soften the copy).

**Schema additions (in `supabase/schema.sql`, not yet run):** `packing_lists` table; `allowed_emails.founder` column + `is_founder()` function. Run these when Supabase is reconnected, and mark which emails are founders. Guest emails/founder flags are **never committed**.

**No-login demo deploy:** deployed with `.env` set aside, so the build runs **unconfigured** — seed data, **no sign-in** — for a shareable friend demo at the live URL. This temporarily replaces the gated app; rebuild **with `.env`** to restore the real Supabase-backed, login-gated app.

### 2026-12-22 — Locked sign-ups to invited guests + made Alexandra a host

Closed the last two open items before the app can be shared.

- **Host:** inserted Alexandra's account (`alexandra@thewayfaress.com` — the email she signs into the app with, *not* the `alexandratsaper@` Google login) into `public.hosts`. She can now post updates and read everyone's private details.
- **Allowlist (lockdown):** added `public.allowed_emails` + a `before insert` trigger on `auth.users` (`enforce_email_allowlist`) that rejects any sign-up whose email isn't on the list — see `supabase/schema.sql`. Sign-ups stay open globally; the trigger is the gate, so invited guests still self-serve (enter email → code) and everyone else is turned away. **Why:** passwordless self-signup means without this, anyone with the URL could create a guest account and see the directory. The guest emails were loaded from the **REWILD Travelers** Notion table (24 committed travelers as of today) + Alexandra = 25 allowed; **the emails are guest data and are NOT committed** (only the table/trigger structure is). Adding a guest later = one row in `allowed_emails`.
- **Friendlier rejection:** `AuthScreen` maps Supabase's generic "Database error saving new user" (what the trigger surfaces) to "This email isn't on the guest list…".

### 2026-12-22 — Switched sign-in from magic link to a 6-digit email code (+ custom SMTP)

Replaced the magic-**link** flow with a passwordless **6-digit OTP code** (`src/AuthScreen.tsx`: two steps — enter email → `signInWithOtp`, then enter code → `verifyOtp({ type: 'email' })`). **Why:** a magic link opens the phone's browser, which is a *separate* session from an installed home-screen PWA — so after clicking the link the installed app still showed the sign-in screen and could never log in. A typed code keeps the whole flow inside the app. Session still persists, so guests sign in once and stay signed in.

- **Custom SMTP (required, not optional):** enabled custom SMTP in Supabase → Auth → Emails, sending through **Google Workspace** (smtp.gmail.com:465, auth user `alexandratsaper@thewayfaress.com` via a Gmail **app password**), sender shown as **REWILD &lt;rewild@thewayfaress.com&gt;** (rewild@ is an alias of the account). Needed for two reasons: (1) Supabase's built-in email is test-only (~a few/hour, spam-prone) and won't reach 30 guests; (2) editing the email templates to include the code is gated behind custom SMTP. The app password lives only in Supabase's encrypted SMTP config — **never in the repo**.
- **Templates:** both **"Magic link or OTP"** and **"Confirm sign up"** now send `{{ .Token }}` (the 6-digit code), subject "Your REWILD sign-in code". Confirm-sign-up is edited too because a first-time guest is a brand-new user and may receive that email on their very first code.
- **Still open:** same as below — (b) make Alexandra a host after her first login, and (a) lock sign-ups to invited guests before sharing widely.

### 2026-12-22 — Supabase backend + magic-link auth (the real data layer)

Connected the app to **Supabase** (project "REWILD App", ref `vqeorpgmtxehwdyhxgws`). This is the "do it right" data layer we always wanted — chosen over Tally because the app's own features (live Who's-coming directory, push-to-everyone updates, shared photos, private-to-host details) are database+auth features Tally can't provide.

- **Auth:** passwordless **magic-link** sign-in (`src/AuthScreen.tsx`). The whole app is gated behind login when Supabase is configured (`App` checks session; `authReady` avoids a flash). Session persists; sign-out lives at the bottom of My bio.
- **Schema + RLS:** ran `supabase/schema.sql` — tables `hosts`, `announcements`, `profiles_public`, `profiles_private`, plus `is_host()`. Security rules: private details readable only by owner + host; public bios readable by any signed-in guest; announcements readable by all signed-in, writable only by hosts. **This resolves the §1 BLOCKER** — the Updates composer is now gated on real host auth (`checkIsHost()` → `is_host()` RPC), not `?host=1`.
- **Wiring:** `src/lib/api.ts` reads/writes bios (public + private, incl. `phone` and `photo`), announcements, and the live directory (`getPublicProfiles`). Directory shows real guests (empty state until they fill in); photos stored as data URLs in `profiles_public.photo` for now (Storage later if needed).
- **Config:** keys in gitignored `.env` (publishable key — safe in the client because RLS protects data; the secret key never ships). Supabase Auth → Site URL = the live app; redirect URLs allow the live site and localhost.

**Still open before sharing widely:** (a) lock sign-ups to invited guests (disable open sign-up + invite the ~30 emails) — until then anyone with the URL could create a guest account and see the directory; (b) make Alexandra a **host** (insert her `user_id` into `public.hosts` after her first login); (c) the Dec 17 shareables are still built-but-not-finalized.

### 2026-12-17 — Shareables rebuilt as type-driven story cards (WIP, not deployed)

**Status:** built in the repo, **committed but NOT deployed live**. Alexandra is **not 100% settled** on the set — this is a working draft to hand off (she may continue in another Claude surface, "Duet").

**Purpose (agreed).** Shareables are a top-of-funnel jab for a premium $12K, by-application trip. Two jobs: (1) give the ~30 guests something *effortless* and identity-affirming to post (social proof), and (2) carry a findable path so a stranger can reach Alexandra. Every card prints **@thewayfaress** and **rewild.thewayfaress.com**. Rules learned the hard way (see [[feedback-shareables-principles]]): effortless only — **no** fill-in/"why I said yes" prompts, **no** hashtags, **no** invented stats, facts exact (30 women / 3 countries / 10 nights — [[reference-rewild-public-facts]]).

**The six cards (in `src/ShareScreen.tsx`), approved directions + exact copy:**
1. **going** — "I'M GOING TO / Southern Africa / REWILD · 26 March – 5 April 2027 / Victoria Falls · the Okavango Delta · Cape Town".
2. **invitation** — the ink emblem engraving + "An all-women expedition" (serif italic) + "Southern Africa · March 2027".
3. **journey** — the expedition as a 7-line typographic list: Fly into Victoria Falls / Cross into Botswana by land / A bush plane to Maun / Drive into the Okavango Delta / Helicopter over the floodplains / Mokoro to an island / Fly south to Cape Town.
4. **route** — clean Strava-style vertical line: Victoria Falls (Zimbabwe · 3 nights) → the Okavango Delta (Botswana · 4 nights) → Cape Town (South Africa · 3 nights); footnote "~2,250 km · 1,400 miles — by air, road & water".
5. **numbers** — big serif figures: 3 countries · 10 nights · ~2,250 km / 1,400 miles · 30 women.
6. **countdown** — "THE COUNTDOWN / {N} days to go / 26 March – 5 April 2027" (N computed from `trip.startDate`).

**How it's built.** Cards are real **HTML/CSS** (Cormorant + Inter), rendered in-app with a live scaled preview, and exported to a **1080×1920 PNG** via the `html-to-image` dependency (added). The `Template` type values are now `going|invitation|journey|route|numbers|countdown` (old `bone/photo/statement/recap` removed; `App.openShare` call sites updated). Fonts are **self-hosted** in `public/fonts/` (+ `<link>` in `index.html` to `/fonts/fonts.css`, which Vite rebases) so the PNG export can embed them (Google Fonts' cross-origin CSS can't be read by html-to-image) — this also makes the PWA's type work offline.

**Rejected, and why (don't repeat):** a busy infographic **map** with transport icons dumped on the website's own map SVG (looked like a screenshot, cluttered); a vertical **transport timeline** (unbalanced — Vic Falls/Cape Town looked empty vs Botswana); crude hand-drawn **SVG/canvas icons** (Claude can't make polished graphics — stick to type, layout, data, and *simple* geometry like a line/dots; illustration goes to a designer/ChatGPT); a one-line **"hook"/quote** card ("The Smoke That Thunders" style) — reads as AI being dramatic/cheesy.

**Open questions / to finish:** (a) confirm or replace the **~2,250 km / 1,400 mi** distance — it's Claude's great-circle estimate of Vic Falls→Kasane drive, Kasane→Maun flight, into the Delta, island hop, back to Maun, flight to Cape Town; (b) "**4 ecosystems**" was considered but only `numbers` currently omits it — decide how to frame/whether to use; (c) **balance the `invitation` card** (slightly top-heavy); (d) decide the final set and **deploy**; (e) **during-trip** shareables (daily "Day N" card, post-trip recap/testimonials) are a **separate plan**, not built.

### 2026-12-16 — Updates unread dot + swipe-back + Field-guide card alignment
Added an **unread red dot on the Updates bell** in the bottom nav: shown when the newest posted update (`announcements`/`getAnnouncements`, capped to `postedAt <= now`) is newer than the last time this device opened Updates. The last-seen timestamp is stored in `localStorage` (`rw-updates-seen`) and set when the Updates screen is viewed, so the dot clears on view and stays cleared across sessions. (When real push + Supabase land, the same signal can drive a push notification.)

Added **swipe-right to go back** (iOS edge-swipe feel) on top of the top-left Back button: a rightward swipe (dx > 80px, mostly horizontal) pops to `backTo`, the same previous-screen state the Back button uses. Handled in the app's existing touch handlers (`onTouchStart/End` in `App`), alongside pull-to-refresh. **Must be tested on a real touch device** — the desktop preview dispatches mouse, not touch, so the gesture can't be exercised in the preview.

Fixed the Field-guide hub card alignment: because each card is a `<button>` (which vertically centers its content) inside an equal-height grid, cards with longer titles pushed their icons to a different height than their row-mate. Fix = make `.qlink` a **top-aligned flex column** (`align-items: flex-start`) so every icon anchors to the top of its card and lines up across the row — no reserved-height hack (an earlier `min-height` attempt left messy gaps and was reverted). Also flipped the "letter" card per Alexandra: heading "From Alexandra", subheading "A letter before we go".

### 2026-12-16 — Back button, thicker chapter spine, softer colors, Guide icons
Added a persistent **Back** control at the top-left of the header: it appears whenever you drill in (e.g. Home → tap a map stop → itinerary) and returns you to the previous screen; bottom-nav taps clear it. Made the itinerary day-card color spine **3× thicker** (3px → 9px). Reverted the chapter colors to the **softer, earthier set** (Victoria Falls `#A6714E`, the Okavango Delta `#5E7A6B`, Cape Town `#5B7891`) from the bolder Option B. Replaced the Field-guide hub glyphs (✎✶❂✚☏❧) with clean line icons (letter = envelope, packing = suitcase, visas = globe, health = heart, contacts = phone, library = open book). Tightened the emblem→countdown gap to match the spacing between other blocks. **Why:** there was no easy way back from a drill-in except scrolling to the bottom nav; the thin spine read as a hairline; the Option B green/blue felt too saturated against the bone palette; the guide glyphs weren't legible or on-brand. Reworked the countdown block (Alexandra compared two options live and picked B): the **horizon line**. The days figure is set in the Cormorant serif with an italic "days to go" (replacing the Inter number she disliked), above a thin bronze progress line that fills toward departure, with a "you are here" dot that slides right as the days tick down and "26 Mar · departure" at the far end. It gives a sense of the journey closing in, not just a static number. The fill is computed against a **one-year runway** (`startMs - 365 days`) — tunable (`horizonPct` in `Home`). The alternative we built and discarded was an "editorial dateline" (serif figure + the trip dates beneath).

Also fixed the real emblem→countdown gap: the banner PNG had **~110px of transparent padding baked into it** (44px top, 66px bottom); CSS margins couldn't touch it. Re-exported the emblem cropped to its actual content bbox so the art meets the file edge. Regenerate with: build white-on-transparent + ink tint, then crop to the alpha bbox (`-alpha extract -threshold 3% -format %@`) before the final resize.

### 2026-12-16 — Emblem redone as an ink engraving + home/itinerary polish
Recolored the emblem — knocked out the black, made it transparent, tinted it ink — so it reads as an engraving on the bone background; used the WIDE emblem as a slim masthead banner at the top of Home (small, not a full-height block). Removed the repetitive per-day "unlocks the evening before" boxes → one small note at the top of the itinerary. Fixed the itinerary jump to land at the top of each country block (sticky-header offset). Replaced unclear home quick-link glyphs (◷◎❧✦) with clear line icons (Itinerary = calendar, Who's coming = group, Field guide = book, My bio = ID card). Route caption → "The adventure begins at Victoria Falls." **Why:** earlier emblem block buried the content and the black mismatched; the unlock boxes were redundant; the scroll overshot; the glyph icons weren't intuitive. Emblem assets are pulled from Notion via the connector's `get-file-content`, then recolored with ImageMagick (`emblem-banner-ink.png`).

### 2026-12-16 — Emblem crest on Home + Option B chapter colors
Added Alexandra's main engraved emblem (bee-eater, bee, protea, elephant, cheetah) as a dark crest cover at the top of Home; applied higher-contrast Option B country colors (Victoria Falls bronze `#A6714E`, Okavango Delta leaf-green `#6F8F52`, Cape Town deep blue `#3F6690`). **Why:** make the app feel crafted and on-brand with her real art, and keep the three countries clearly distinct. Emblem meanings: elephant = conservation, cheetah = courage, bee = community, protea = resilience, bee-eater = intuition. Emblem files in `public/images/emblems/` (main + staged per-country sub-emblems), from Alexandra's originals.

### 2026-12-16 — Itinerary redesigned into per-country chapters with color coding
Days are grouped under colored chapter headers — Victoria Falls (bronze), the Okavango Delta (green), Cape Town (blue) — each with its real one-line hook and dates/nights; day cards are lighter with a per-country color spine. **Why:** the old single stack was dense and hard to scan; Alexandra wanted clear country separation and a calm, distinctive feel. Chapter hooks and colors come from her design packet.

### 2026-12-16 — Real host login is a BLOCKER before Supabase goes live
The announcements composer currently appears for anyone who adds `?host=1` to the URL. Before Supabase is connected, it must sit behind Alexandra's real login so only she can post announcements to everyone. **Why:** once announcements write to the shared database, a URL flag is not access control. Database-side RLS already restricts writes to accounts in the `hosts` table; the app must match that with real authentication, not a URL switch.

### 2026-12-16 — Repo stays public (free GitHub Pages needs a public repo)
Tried making the repo private on request; it took the live site offline, because free GitHub only serves Pages from a public repo. Reverted to public to keep the app live at the same URL. **Why:** the repo holds no secrets or guest data (enforced by `.gitignore`), and the live website is public regardless; guest data is protected by the login layer, not repo visibility. To go private later without breaking the app: upgrade to GitHub Pro (private repo + same-URL Pages), or move hosting (new URL).

### 2026-12-16 — This repo is the single source of truth; keep it documented
`context/rewild-app.md` + `AGENTS.md` added. **Why:** multiple AI agents (incl. Alexandra's Grok bots) work in this repo and need one authoritative, current reference. Update this file and commit on every app change.

### 2026-12-05 — Fix stale installs: network-first SW + pull-to-refresh + build stamp
Service worker rewritten to network-first (page fetched with HTTP cache bypassed); app auto-reloads on new version; added pull-to-refresh and a tappable "Updated [date]" stamp. **Why:** the original cache-first worker left installed phones stuck on old versions.

### 2026-12-05 — Load real content from Alexandra's trip packet
Packing, visas, health, contacts/emergency numbers, Read·Watch·Listen, and the welcome letter pulled from her designed packet; real host bio from the site. **Why:** replace placeholders with her reviewed, authoritative content.

### 2026-12-05 — Deploy as an installable PWA on GitHub Pages at `/rewild-app/`
Not an App Store app. **Why:** one build for iPhone + Android, no store review, instant updates (critical for night-before itinerary + announcements), free hosting. Sub-path base handled via `BASE_URL`.

### 2026-12-05 — Nightly itineraries pre-loaded + clock-gated
Every day is bundled; detail reveals the evening before via the device clock, works offline. **Why:** guests will be off-grid in the Delta; can't rely on nightly wifi/push.

### 2026-12-05 — Bios = public section + host-only private intake
Private fields (flights, dietary, medical, emergency contact, insurance) are visible only to the host and feed the ops workflow. **Why:** merge "help guests connect" with "gather what the host needs," while protecting sensitive data via row-level security once Supabase is live.

### 2026-12-05 — Guest data stays out of the repo and the public bundle
Applicant list lives in Tally; real guest profiles will be self-filled behind Supabase auth. **Why:** the site is public; personal data must never be published or committed.

### 2026-12-05 — Always "The Okavango Delta," never "The Okavango"
Brand/voice standard, applied throughout app copy and assets. **Why:** Alexandra's firm naming rule.

---

## What's left to do

- 🚩 **BLOCKER — Real host login (do this before Supabase goes live).** The announcements composer currently appears for anyone who adds `?host=1` to the URL. Before Supabase is connected, gate it behind Alexandra's real login so **only she can post announcements to everyone**. The database already enforces host-only writes (RLS `is_host()` + a `hosts` table), but the app itself must require real auth, not a URL flag. **Do not connect Supabase until this is in place.**
- **Connect Supabase** — _(blocked by the host-login item above)._ create the project, run `supabase/schema.sql`, add `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` to a local `.env` (gitignored). Turns bios + announcements live and shared. (See `SETUP.md`.)
- **Guides & experts** — real bios + website/Instagram (only Alexandra has these).
- **Guest directory** — self-fill behind login once Supabase is connected; use the Tally list only to confirm the roster, never commit it.
- **Restrict guest sign-in** to invited women only (guest side; the host-login blocker above covers the host side).
- **Per-country emblems on itinerary chapters** + an emblem "meanings" moment (the five creatures = five values); staged sub-emblems are in `public/images/emblems/`.
- **Storybook / page-flip section** — bring her vintage flip-book spreads + engraving art into the app as a signature feature.
- **Shareables studio — creative redesign** using the emblems + engraving art so everything is one system. Current templates work but design and substance need rework.
- **Push notifications** for announcements.
- **Private repo (optional, later)** — only works alongside the live app on GitHub Pro (private repo + same URL) or by moving hosts (new URL, needs a sign-in). Currently public; no secrets/PII are committed. Optional custom domain later (e.g. app.rewild.thewayfaress.com).
- **Guest photo album, in-app posting, DMs** — later / nice-to-have.
