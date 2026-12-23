import { useEffect, useState } from 'react';
import { guests, experts, initials, type Guest } from './people';
import { getMyBio, saveMyBio, getPublicProfiles, isSupabaseConfigured } from './lib/api';
import { supabase } from './lib/supabaseClient';

type Person = Guest & { photo?: string };
import { EMPTY_BIO, type BioForm } from './lib/types';

type Tab = 'guests' | 'experts' | 'me';

// ── a guest card that expands on tap ──────────────────────────
function GuestCard({ g }: { g: Person }) {
  const [open, setOpen] = useState(false);
  return (
    <button className={`person${open ? ' open' : ''}`} onClick={() => setOpen(!open)}>
      <div className="person-top">
        {g.photo ? <img className="avatar-img" src={g.photo} alt="" /> : <span className="avatar">{initials(g.name)}</span>}
        <div className="person-id">
          <div className="person-name">{g.name}</div>
          <div className="person-sub">{g.homeBase}</div>
        </div>
      </div>
      <div className="person-role">{g.does}</div>
      {open && (
        <div className="person-more">
          <div className="kv"><div className="k">Most excited for</div><div className="v">{g.drew}</div></div>
          <div className="kv"><div className="k">Fun fact</div><div className="v">{g.funFact}</div></div>
        </div>
      )}
    </button>
  );
}

// ── the private intake / bio form ─────────────────────────────
function MyBio() {
  const [form, setForm] = useState<BioForm>(EMPTY_BIO);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => { getMyBio().then(setForm); }, []);

  const set = (k: keyof BioForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [k]: e.target.value });
    setSaved(false);
  };
  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const max = 480;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d')?.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      setForm((prev) => ({ ...prev, photo: c.toDataURL('image/jpeg', 0.82) }));
      setSaved(false);
    };
    img.src = url;
  };
  const save = async () => {
    setSaving(true);
    await saveMyBio(form);
    setSaving(false);
    setSaved(true);
  };

  return (
    <div className="form">
      <p className="form-intro">
        Fill this once and you're set. The top part is shared with the group. The bottom part is
        <strong> private — only Alexandra sees it</strong>, and it's how she handles your logistics.
      </p>

      <div className="fieldset">
        <div className="fs-head"><span className="eyebrow">Shared with the group</span></div>
        <div className="field">
          <span>Photo</span>
          <div className="photo-row">
            {form.photo
              ? <img className="photo-preview" src={form.photo} alt="Your photo" />
              : <span className="avatar lg">{initials(form.name) || '+'}</span>}
            <label className="photo-btn">
              {form.photo ? 'Change photo' : 'Add a photo'}
              <input type="file" accept="image/*" onChange={onPhoto} hidden />
            </label>
          </div>
        </div>
        <label className="field"><span>Name</span><input value={form.name} onChange={set('name')} placeholder="Your name" /></label>
        <label className="field"><span>Home base</span><input value={form.homeBase} onChange={set('homeBase')} placeholder="City, Country" /></label>
        <label className="field"><span>You, in a few words</span><input value={form.does} onChange={set('does')} placeholder="mother · digital artist · world-record mountain biker" /></label>
        <label className="field"><span>What you're most excited for</span><textarea value={form.drew} onChange={set('drew')} rows={2} placeholder="Seeing the Falls up close · elephants in the Delta · Cape Town sunsets" /></label>
        <label className="field"><span>Fun fact</span><input value={form.funFact} onChange={set('funFact')} /></label>
      </div>

      <div className="fieldset private">
        <div className="fs-head">
          <span className="eyebrow">Private · host only</span>
          <span className="lock-pill">🔒 Only Alexandra</span>
        </div>
        <label className="field"><span>Phone number</span><input type="tel" value={form.phone} onChange={set('phone')} placeholder="Include country code, e.g. +1 555 123 4567" /></label>
        <label className="field"><span>Arrival flight</span><input value={form.arrival} onChange={set('arrival')} placeholder="Flight, date, time, airport" /></label>
        <label className="field"><span>Departure flight</span><input value={form.departure} onChange={set('departure')} placeholder="Flight, date, time, airport" /></label>
        <label className="field"><span>Allergies & intolerances</span><textarea value={form.dietary} onChange={set('dietary')} rows={2} placeholder="e.g. nut allergy, lactose intolerant, coeliac" /></label>
        <label className="field"><span>Medical notes</span><textarea value={form.medical} onChange={set('medical')} rows={2} placeholder="Anything the team should know" /></label>
        <label className="field"><span>Emergency contact</span><input value={form.emergency} onChange={set('emergency')} placeholder="Name, relationship, phone" /></label>
        <p className="field-hint">Travel health insurance and trip insurance are two different things. If yours is a single policy, just add it to both.</p>
        <label className="field"><span>Travel health insurance</span><textarea value={form.healthInsurance} onChange={set('healthInsurance')} rows={2} placeholder="Medical cover abroad — insurer, policy #, 24h assistance line" /></label>
        <label className="field"><span>Trip insurance</span><textarea value={form.tripInsurance} onChange={set('tripInsurance')} rows={2} placeholder="Cancellation, delays, lost baggage — insurer, policy #" /></label>
      </div>

      <button className="save-btn" onClick={save} disabled={saving}>{saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save my details'}</button>
      <p className="form-foot muted">{isSupabaseConfigured ? 'Saved securely — your private details go only to Alexandra.' : 'Saved on this device for now; connects securely to the host once the backend is live.'}</p>
      {isSupabaseConfigured && (
        <button className="signout-link" onClick={() => supabase?.auth.signOut()}>Sign out</button>
      )}
    </div>
  );
}

// ── guides & experts: a compact photo grid; tap a face to read the bio ──
function GuidesGrid({ focus, onFocusConsumed }: { focus?: string | null; onFocusConsumed?: () => void }) {
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    if (!focus) return;
    setSel(focus);
    const id = requestAnimationFrame(() => {
      document.getElementById('guide-bio')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onFocusConsumed?.();
    });
    return () => cancelAnimationFrame(id);
  }, [focus, onFocusConsumed]);
  const selected = experts.find((e) => e.id === sel) ?? null;
  return (
    <>
      <div className="guide-grid">
        {experts.map((e) => (
          <button
            key={e.id}
            className={`guide-tile${sel === e.id ? ' on' : ''}`}
            onClick={() => setSel(sel === e.id ? null : e.id)}
          >
            {e.photo
              ? <img className="guide-ava" src={e.photo} alt="" />
              : <span className="guide-ava is-initials">{initials(e.name)}</span>}
            <span className="guide-name">{e.name}</span>
            <span className="guide-short">{e.short ?? e.role}</span>
          </button>
        ))}
      </div>
      {selected && (
        <div className="guide-bio" id="guide-bio">
          <p className="expert-role">{selected.role}</p>
          <p className="expert-bio">{selected.bio}</p>
          <div className="links">
            {selected.website && selected.website !== '#' && (
              <a className="link-btn" href={selected.website} target="_blank" rel="noreferrer">Website ↗</a>
            )}
            {selected.instagram && selected.instagram !== 'placeholder_handle' && (
              <a className="link-btn" href={`https://instagram.com/${selected.instagram}`} target="_blank" rel="noreferrer">Instagram ↗</a>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// ── the People view ───────────────────────────────────────────
export default function Directory({ focus, onFocusConsumed }: { focus?: string | null; onFocusConsumed?: () => void } = {}) {
  const [tab, setTab] = useState<Tab>(focus ? 'experts' : 'guests');
  const [live, setLive] = useState<Person[] | undefined>(undefined);
  // When opened from a day's guide, land on the Guides tab (the grid selects them).
  useEffect(() => {
    if (focus) setTab('experts');
  }, [focus]);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    getPublicProfiles().then((rows) => {
      setLive(
        (rows ?? []).map((r) => ({
          id: r.id, name: r.name, homeBase: r.homeBase, does: r.does, drew: r.drew, funFact: r.funFact, photo: r.photo,
        })),
      );
    });
  }, []);
  return (
    <div className="view">
      <div className="section-head">
        <p className="eyebrow">The circle</p>
        <h2>People</h2>
      </div>

      <div className="subtabs">
        <button className={tab === 'guests' ? 'on' : ''} onClick={() => setTab('guests')}>Who's coming</button>
        <button className={tab === 'experts' ? 'on' : ''} onClick={() => setTab('experts')}>Guides & experts</button>
        <button className={tab === 'me' ? 'on' : ''} onClick={() => setTab('me')}>My bio</button>
      </div>

      {tab === 'guests' && (
        isSupabaseConfigured ? (
          live === undefined ? (
            <p className="muted">Loading…</p>
          ) : live.length > 0 ? (
            live.map((g) => <GuestCard key={g.id} g={g} />)
          ) : (
            <p className="sample-note">Everyone's bios will appear here as they fill them in.</p>
          )
        ) : (
          <>
            <p className="sample-note">Sample profiles — your guests fill in their own.</p>
            {guests.map((g) => <GuestCard key={g.id} g={g} />)}
          </>
        )
      )}

      {tab === 'experts' && <GuidesGrid focus={focus} onFocusConsumed={onFocusConsumed} />}

      {tab === 'me' && <MyBio />}
    </div>
  );
}
