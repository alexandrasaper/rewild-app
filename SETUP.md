# REWILD app — backend setup

The app already runs on a local fallback. To make bios and announcements real
and shared across everyone's phones, connect a free Supabase backend. ~15 min,
mostly clicking. The only thing I need back from you is the two keys in step 4.

## What you'll do
1. **Create a free Supabase project**
   - Go to https://supabase.com → sign up (GitHub or email) → **New project**.
   - Name it `rewild`, pick a region near you, set a database password (save it).
   - Wait ~2 min for it to finish setting up.

2. **Create the database**
   - Left sidebar → **SQL Editor** → **New query**.
   - Open `supabase/schema.sql` from this project, paste the whole thing in, click **Run**.
   - You should see "Success." (That also set up all the privacy rules.)

3. **Turn on email login**
   - Left sidebar → **Authentication → Providers** → make sure **Email** is on.
   - Under **Authentication → Providers → Email**, enable **"magic link"** (passwordless).
   - (For ~30 people the built-in email works to start; we can add a nicer sender later.)

4. **Copy your two keys → send them to me (or paste into `.env`)**
   - Left sidebar → **Project Settings → API**.
   - Copy the **Project URL** and the **anon public** key.
   - Either send me both, or copy `.env.example` to `.env` here and paste them in:
     ```
     VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
     VITE_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
     ```
   - The anon key is safe to put in the app — the privacy rules from step 2 are what
     actually protect the data, not the key.

5. **Restart the app** — it now reads/writes real data instead of the local fallback.

6. **Make yourself a host** (so you can post updates and see everyone's private details)
   - Sign in to the app once with your email (so your account exists).
   - In Supabase → **Table Editor → hosts → Insert row**, paste your user id
     (find it under **Authentication → Users**). Done — you're the host.

## Still to come after this
- Inviting the 24–30 guests (restricting sign-in to invited emails).
- A proper host login (instead of the `?host=1` preview switch).
- Push notifications when you post an update.
- Deploying to a real web address (Vercel/Netlify) so guests can add it to their phones.
