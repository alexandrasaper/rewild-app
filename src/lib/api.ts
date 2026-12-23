// ─────────────────────────────────────────────────────────────────────────
// Data API. One set of functions the UI calls; two adapters underneath:
//   • Supabase (shared, live) when VITE_SUPABASE_* env vars are set
//   • Local fallback (per-device, localStorage) otherwise — so the app runs
//     and demos today without any backend.
// ─────────────────────────────────────────────────────────────────────────
import { supabase, isSupabaseConfigured } from './supabaseClient';
import { announcements as seedAnnouncements, type Announcement } from '../announcements';
import { EMPTY_BIO, type BioForm } from './types';

export { isSupabaseConfigured };

const LS_ANN = 'rewild-ann-local';
const LS_BIO = 'rewild-bio';

// ── Announcements ─────────────────────────────────────────────
type AnnRow = { id: string; title: string; body: string; kind: Announcement['kind']; posted_at: string };
const rowToAnnouncement = (r: AnnRow): Announcement => ({
  id: r.id, title: r.title, body: r.body, kind: r.kind, postedAt: r.posted_at,
});

function readLocalAnn(): Announcement[] {
  try { return JSON.parse(localStorage.getItem(LS_ANN) || '[]'); } catch { return []; }
}

export async function getAnnouncements(): Promise<Announcement[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('posted_at', { ascending: false });
    if (!error && data) return (data as AnnRow[]).map(rowToAnnouncement);
  }
  // Local: seed placeholders + anything the host added on this device, newest first.
  return [...readLocalAnn(), ...seedAnnouncements].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
}

export async function addAnnouncement(input: { title: string; body: string; kind: Announcement['kind'] }): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('announcements').insert({ title: input.title, body: input.body, kind: input.kind });
    return;
  }
  const local = readLocalAnn();
  local.unshift({
    id: `local-${Date.now()}`,
    title: input.title,
    body: input.body,
    kind: input.kind,
    postedAt: new Date().toISOString(),
  });
  try { localStorage.setItem(LS_ANN, JSON.stringify(local)); } catch { /* ignore */ }
}

// ── Packing list (checkboxes saved to the guest's account) ────
const LS_PACKING = 'rewild-packing';

export async function getPacking(): Promise<Record<string, boolean>> {
  if (isSupabaseConfigured && supabase) {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (user) {
      const { data } = await supabase.from('packing_lists').select('items').eq('user_id', user.id).maybeSingle();
      if (data?.items) return data.items as Record<string, boolean>;
      return {};
    }
  }
  try { return JSON.parse(localStorage.getItem(LS_PACKING) || '{}'); } catch { return {}; }
}

export async function savePacking(items: Record<string, boolean>): Promise<void> {
  // Write the device cache immediately (instant + offline), then sync the account.
  try { localStorage.setItem(LS_PACKING, JSON.stringify(items)); } catch { /* ignore */ }
  if (isSupabaseConfigured && supabase) {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (user) await supabase.from('packing_lists').upsert({ user_id: user.id, items });
  }
}

// ── My bio ────────────────────────────────────────────────────
export async function getMyBio(): Promise<BioForm> {
  if (isSupabaseConfigured && supabase) {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (user) {
      const [pub, priv] = await Promise.all([
        supabase.from('profiles_public').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('profiles_private').select('*').eq('id', user.id).maybeSingle(),
      ]);
      const p = pub.data as Record<string, string> | null;
      const q = priv.data as Record<string, string> | null;
      return {
        ...EMPTY_BIO,
        name: p?.full_name ?? '', homeBase: p?.home_base ?? '', does: p?.does ?? '',
        drew: p?.drew ?? '', funFact: p?.fun_fact ?? '', photo: p?.photo ?? '',
        phone: q?.phone ?? '', arrival: q?.arrival ?? '', departure: q?.departure ?? '', dietary: q?.dietary ?? '',
        medical: q?.medical ?? '', emergency: q?.emergency ?? '',
        healthInsurance: q?.health_insurance ?? '', tripInsurance: q?.trip_insurance ?? '',
      };
    }
  }
  try {
    const raw = localStorage.getItem(LS_BIO);
    if (raw) return { ...EMPTY_BIO, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return EMPTY_BIO;
}

export async function saveMyBio(bio: BioForm): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (user) {
      await supabase.from('profiles_public').upsert({
        id: user.id, full_name: bio.name, home_base: bio.homeBase, does: bio.does, drew: bio.drew, fun_fact: bio.funFact, photo: bio.photo,
      });
      await supabase.from('profiles_private').upsert({
        id: user.id, phone: bio.phone, arrival: bio.arrival, departure: bio.departure, dietary: bio.dietary,
        medical: bio.medical, emergency: bio.emergency,
        health_insurance: bio.healthInsurance, trip_insurance: bio.tripInsurance,
      });
      return;
    }
  }
  try { localStorage.setItem(LS_BIO, JSON.stringify(bio)); } catch { /* ignore */ }
}

// ── Directory (public profiles, live) ─────────────────────────
export type PublicProfile = {
  id: string; name: string; homeBase: string; does: string; drew: string; funFact: string; photo: string;
};

// Returns the group's public profiles from Supabase, or null when there's no
// backend / nothing saved yet (caller falls back to seed data).
export async function getPublicProfiles(): Promise<PublicProfile[] | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles_public')
      .select('*')
      .order('full_name', { ascending: true });
    if (!error && data) {
      return (data as Record<string, string>[])
        .map((r) => ({
          id: r.id, name: r.full_name ?? '', homeBase: r.home_base ?? '',
          does: r.does ?? '', drew: r.drew ?? '', funFact: r.fun_fact ?? '', photo: r.photo ?? '',
        }))
        .filter((p) => p.name.trim().length > 0);
    }
  }
  return null;
}

// ── Auth / host ───────────────────────────────────────────────
export async function checkIsHost(): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.rpc('is_host');
    return data === true;
  }
  return new URLSearchParams(window.location.search).get('host') === '1';
}

// Founding Circle — the first ten bookings, flagged by email in allowed_emails.
export async function checkIsFounder(): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.rpc('is_founder');
    return data === true;
  }
  return new URLSearchParams(window.location.search).get('founder') === '1';
}
