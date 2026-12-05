import { useEffect, useState } from 'react';
import { guests, experts, initials, type Guest } from './people';
import { getMyBio, saveMyBio, isSupabaseConfigured } from './lib/api';
import { EMPTY_BIO, type BioForm } from './lib/types';

type Tab = 'guests' | 'experts' | 'me';

// ── a guest card that expands on tap ──────────────────────────
function GuestCard({ g }: { g: Guest }) {
  const [open, setOpen] = useState(false);
  return (
    <button className={`person${open ? ' open' : ''}`} onClick={() => setOpen(!open)}>
      <div className="person-top">
        <span className="avatar">{initials(g.name)}</span>
        <div className="person-id">
          <div className="person-name">{g.name}</div>
          <div className="person-sub">{g.homeBase}</div>
        </div>
      </div>
      <div className="person-role">{g.does}</div>
      {open && (
        <div className="person-more">
          <div className="kv"><div className="k">Why REWILD</div><div className="v">{g.drew}</div></div>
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
        <label className="field"><span>Name</span><input value={form.name} onChange={set('name')} placeholder="Your name" /></label>
        <label className="field"><span>Home base</span><input value={form.homeBase} onChange={set('homeBase')} placeholder="City, Country" /></label>
        <label className="field"><span>What you do</span><input value={form.does} onChange={set('does')} placeholder="Role / work" /></label>
        <label className="field"><span>What drew you to REWILD</span><textarea value={form.drew} onChange={set('drew')} rows={2} /></label>
        <label className="field"><span>Fun fact</span><input value={form.funFact} onChange={set('funFact')} /></label>
      </div>

      <div className="fieldset private">
        <div className="fs-head">
          <span className="eyebrow">Private · host only</span>
          <span className="lock-pill">🔒 Only Alexandra</span>
        </div>
        <label className="field"><span>Arrival flight</span><input value={form.arrival} onChange={set('arrival')} placeholder="Flight, date, time, airport" /></label>
        <label className="field"><span>Departure flight</span><input value={form.departure} onChange={set('departure')} placeholder="Flight, date, time, airport" /></label>
        <label className="field"><span>Dietary requirements</span><textarea value={form.dietary} onChange={set('dietary')} rows={2} placeholder="Allergies, intolerances, preferences" /></label>
        <label className="field"><span>Medical notes</span><textarea value={form.medical} onChange={set('medical')} rows={2} placeholder="Anything the team should know" /></label>
        <label className="field"><span>Emergency contact</span><input value={form.emergency} onChange={set('emergency')} placeholder="Name, relationship, phone" /></label>
        <label className="field"><span>Travel health + trip insurance</span><textarea value={form.insurance} onChange={set('insurance')} rows={2} placeholder="Insurer, policy #, 24h assistance line" /></label>
      </div>

      <button className="save-btn" onClick={save} disabled={saving}>{saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save my details'}</button>
      <p className="form-foot muted">{isSupabaseConfigured ? 'Saved securely — your private details go only to Alexandra.' : 'Saved on this device for now; connects securely to the host once the backend is live.'}</p>
    </div>
  );
}

// ── the People view ───────────────────────────────────────────
export default function Directory() {
  const [tab, setTab] = useState<Tab>('guests');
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
        <>
          <p className="sample-note">Sample profiles — your guests fill in their own.</p>
          {guests.map((g) => <GuestCard key={g.id} g={g} />)}
        </>
      )}

      {tab === 'experts' && (
        <>
          {experts.map((e) => (
            <div key={e.id} className="person expert">
              <div className="person-top">
                <span className="avatar bronze">{initials(e.name)}</span>
                <div className="person-id">
                  <div className="person-name">{e.name}</div>
                  <div className="person-sub">{e.role}</div>
                </div>
              </div>
              <p className="expert-bio">{e.bio}</p>
              <div className="links">
                {e.website && e.website !== '#' && (
                  <a className="link-btn" href={e.website} target="_blank" rel="noreferrer">Website ↗</a>
                )}
                {e.instagram && (
                  <a className="link-btn" href={`https://instagram.com/${e.instagram}`} target="_blank" rel="noreferrer">Instagram ↗</a>
                )}
              </div>
            </div>
          ))}
        </>
      )}

      {tab === 'me' && <MyBio />}
    </div>
  );
}
