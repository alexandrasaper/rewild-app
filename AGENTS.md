# AGENTS.md — rules for any AI working in this repo

This repo is the **REWILD companion app** for Alexandra Saper (The Wayfaress). These are Alexandra's rules. They apply to **any** AI or agent that works here — Claude, Grok, or anything else. Follow them exactly.

## 0. Read this first
- **`context/rewild-app.md` is the single source of truth.** Read it before doing anything: what the app is, its features, decisions, tech setup, how to run and deploy, and what's left.
- **Every time you change the app, update `context/rewild-app.md` and commit it in the same change** — add a dated entry to its Decisions log (newest at top) when you make a decision.

## 1. Privacy & secrets — never commit
- **Never commit** passwords, API keys, tokens, `.env` files, or **guest personal data** (names, emails, flights, dietary, medical, emergency contacts, insurance, passports).
- Secrets live only in a local `.env` (gitignored). `.env.example` holds placeholders only.
- **Guest data never goes in the repo or the built site.** It lives behind login (Supabase, with row-level security) or in Tally. The live site is public — treat everything committed or deployed as world-readable.
- 🚩 **BLOCKER: do not connect Supabase or take the app live until the announcements composer (`?host=1`) is behind Alexandra's real login.** A URL flag is not access control; once announcements write to the shared database, anyone could post to all guests. Require real host authentication first. See `context/rewild-app.md`.
- This repo is **public** (free GitHub Pages requires it to keep the app live). That is safe only because **no secrets or guest data are ever committed** — keep it that way. Do **not** change repo visibility to private without first resolving hosting (GitHub Pro, or a new host), or you will take the live app offline. See `context/rewild-app.md`.

## 2. Brand & voice
- Always write **"The Okavango Delta"** in full — **never** "The Okavango."
- Voice: editorial, warm, grounded, a little wry. **Not** cheesy, salesy, or over-spiritualized.
- Match the REWILD brand: bone & bronze palette, Cormorant Garamond headings + Inter body. Use the real logo and map assets in `public/images/`.

## 3. Content integrity (some of this is safety-critical)
- **Dietary, allergy, medical, and emergency information: always complete and verbatim — never summarized or dropped.** Lives can depend on it.
- Visas, vaccines, and health info are **orientation only** — always point to the official source; never present as guarantees.
- **Don't invent facts** (dates, prices, numbers, names). If something is unknown, mark it clearly as a placeholder.

## 4. How to work
- **Verify before you claim something is done.** After a build or deploy, actually check it: the live site should serve the new build and show the current "Updated [date]" stamp at the bottom of Home. Report honestly if a step failed or was skipped.
- **Confirm before outward or irreversible actions** (deploys, pushes, publishing, changing settings, deleting). Approval for one action doesn't extend to the next.
- **Never send messages or email, or post anything publicly, on Alexandra's behalf** without her explicit OK. "Draft" means draft, not send.
- Deploy per `context/rewild-app.md` (GitHub Pages from `gh-pages`, normal push not `--force`), then verify live.
- Keep commits small and clear; never commit the forbidden items in §1.

## 5. Tech quick reference
- React 19 + TypeScript + Vite; installable PWA. `npm install` → `npm run dev` (localhost:5173).
- Content is in editable data files: `src/trip.ts`, `src/guide.ts`, `src/people.ts`, `src/announcements.ts`.
- Full details, run/deploy steps, and open tasks: **`context/rewild-app.md`**.
