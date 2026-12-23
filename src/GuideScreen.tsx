import { useEffect, useState } from 'react';
import {
  packing, packingNotes,
  passportRules, visaTable, visaLinks, visaNote,
  health, healthDisclaimer,
  safety, library, letter,
} from './guide';
import { getPacking, savePacking } from './lib/api';

export type Page = 'hub' | 'packing' | 'visas' | 'health' | 'safety' | 'library' | 'letter';

function BackBar({ onBack }: { onBack: () => void }) {
  return (
    <button className="backbar" onClick={onBack}>
      <span className="back-arrow">←</span> Field guide
    </button>
  );
}

// ── Packing (checkable, saved to the guest's account) ─────────
function Packing() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  useEffect(() => { getPacking().then(setChecked); }, []);
  const toggle = (key: string) => {
    setChecked((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      savePacking(next);
      return next;
    });
  };
  return (
    <>
      {packing.map((cat) => (
        <div className="card" key={cat.title}>
          <p className="eyebrow">{cat.title}</p>
          {cat.items.map((item) => {
            const key = `${cat.title}::${item}`;
            return (
              <label className="check" key={key}>
                <input type="checkbox" checked={!!checked[key]} onChange={() => toggle(key)} />
                <span className={checked[key] ? 'done' : ''}>{item}</span>
              </label>
            );
          })}
        </div>
      ))}
      {packingNotes.map((n) => (
        <div className="card filled" key={n.title}>
          <p className="eyebrow">{n.title}</p>
          <p className="ann-body">{n.body}</p>
        </div>
      ))}
    </>
  );
}

// ── Visas & borders ───────────────────────────────────────────
function Visas() {
  const [sel, setSel] = useState<number | ''>('');
  const row = sel === '' ? null : visaTable[sel];
  return (
    <>
      <div className="card">
        <p className="eyebrow">Your passport</p>
        {passportRules.map((r, i) => (
          <div className="req" key={i}>
            <svg className="req-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
            <span>{r}</span>
          </div>
        ))}
      </div>

      <div className="section-head"><p className="eyebrow">What applies to your passport</p></div>
      <div className="card passport-card">
        <label className="field">
          <span>Select your passport</span>
          <select
            className="passport-select"
            value={sel}
            onChange={(e) => setSel(e.target.value === '' ? '' : Number(e.target.value))}
          >
            <option value="">Choose your passport…</option>
            {visaTable.map((r, i) => (
              <option key={r.passport} value={i}>{r.passport}</option>
            ))}
          </select>
        </label>
        {row ? (
          <>
            <div className="passport-result">
              <div className="kv"><div className="k">Zimbabwe</div><div className="v">{row.zimbabwe}</div></div>
              <div className="kv"><div className="k">Botswana</div><div className="v">{row.botswana}</div></div>
              <div className="kv"><div className="k">South Africa</div><div className="v">{row.southAfrica}</div></div>
            </div>
            <p className="field-hint" style={{ marginTop: '12px' }}>Everyone also files a quick, free online SARS declaration before flying into South Africa — we do it together before we leave Botswana.</p>
          </>
        ) : (
          <p className="muted" style={{ marginTop: '12px' }}>Pick your passport to see what you need for each border.&thinsp;*</p>
        )}
      </div>

      <div className="card">
        <p className="eyebrow">Official links</p>
        {visaLinks.map((l, i) => (
          <div className="bullet" key={i}><span className="b-dot">—</span><span>{l}</span></div>
        ))}
      </div>

      <div className="notice"><span className="note-star">*</span> <strong>Always verify your own requirements.</strong> {visaNote}</div>
    </>
  );
}

// ── Health ────────────────────────────────────────────────────
function Health() {
  return (
    <>
      {health.map((s) => (
        <div className="card" key={s.heading}>
          <p className="eyebrow">{s.heading}</p>
          {s.body && <p className="ann-body">{s.body}</p>}
          {s.items && s.items.map((it, i) => (
            <div className="bullet" key={i}><span className="b-dot">—</span><span>{it}</span></div>
          ))}
        </div>
      ))}
      <div className="notice">{healthDisclaimer}</div>
    </>
  );
}

// ── Safety & contacts ─────────────────────────────────────────
function Safety() {
  return (
    <>
      <div className="card filled">
        <p className="eyebrow">Reach me</p>
        {safety.reach.map((c) => (
          <div className="contact" key={c.label}>
            <span className="c-label">{c.label}</span>
            {c.href ? <a className="c-val c-call" href={c.href}>{c.value}</a> : <span className="c-val">{c.value}</span>}
          </div>
        ))}
      </div>

      <div className="card">
        <p className="eyebrow">In an emergency</p>
        <p className="ann-body" style={{ marginBottom: '10px' }}>{safety.emergencyIntro}</p>
        {safety.emergency.map((e) => (
          <div className="contact" key={e.country}>
            <span className="c-label">{e.country}</span>
            <span className="c-val">{e.numbers}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <p className="eyebrow">Before you fly</p>
        {safety.notes.map((n, i) => (
          <div className="bullet" key={i}><span className="b-dot">—</span><span>{n}</span></div>
        ))}
      </div>
    </>
  );
}

// ── Read · Watch · Listen ─────────────────────────────────────
const KIND_ICON: Record<'Read' | 'Watch' | 'Listen', string> = {
  // open book · play triangle · headphones
  Read: 'M12 6.5C10.5 5.5 8.2 5 6 5s-3.4.4-4 1v13c.6-.6 2-1 4-1s3.8.6 6 1.8c2.2-1.2 4-1.8 6-1.8s3.4.4 4 1V6c-.6-.6-2-1-4-1s-3.8.5-6 1.5ZM12 6.5V20',
  Watch: 'M8 5v14l11-7z',
  Listen: 'M4 13v-1a8 8 0 0 1 16 0v1M6 15H4v3a2 2 0 0 0 2 2h0v-5ZM18 15h2v3a2 2 0 0 1-2 2h0v-5Z',
};

function Library() {
  const kinds: Array<'Read' | 'Watch' | 'Listen'> = ['Read', 'Watch', 'Listen'];
  return (
    <>
      <p className="sample-note">All optional — for anyone who wants a deeper look at the places, people, and history before we go.</p>
      {kinds.map((kind) => (
        <div className="card" key={kind}>
          <div className="lib-kind-head">
            <svg className="lib-kind-ico" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={KIND_ICON[kind]} /></svg>
            <p className="eyebrow" style={{ margin: 0 }}>{kind}</p>
          </div>
          {library.filter((l) => l.kind === kind).map((l, i) => (
            <div className="lib-item2" key={i}>
              <div className="lib-head">
                {l.link ? (
                  <a className="lib-title" href={l.link} target="_blank" rel="noreferrer">{l.title} ↗</a>
                ) : (
                  <span className="lib-title">{l.title}</span>
                )}
              </div>
              <div className="lib-by">{l.by}</div>
              {l.note && <div className="lib-note">{l.note}</div>}
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

// ── Letter ────────────────────────────────────────────────────
function Letter() {
  return (
    <div className="letter">
      {letter.paragraphs.map((p, i) => (
        <p className="letter-p" key={i}>{p}</p>
      ))}
      <div className="letter-sign">{letter.signoff}</div>
      <div className="letter-sub">{letter.signoffSub}</div>
    </div>
  );
}

// ── Guide shell ───────────────────────────────────────────────
export default function Guide({ initial = 'hub' }: { initial?: Page }) {
  const [page, setPage] = useState<Page>(initial);

  if (page === 'hub') {
    const cards: { p: Page; icon: string; title: string; sub: string }[] = [
      { p: 'letter', icon: 'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z M3.5 7.5l8.5 6 8.5-6', title: 'From Alexandra', sub: 'A letter before we go' },
      { p: 'packing', icon: 'M5 8h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2 M9.5 11v5 M14.5 11v5', title: 'Packing list', sub: 'Checkable, by category' },
      { p: 'visas', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.6 2.7 2.6 15.3 0 18 M12 3c-2.6 2.7-2.6 15.3 0 18', title: 'Visas & borders', sub: 'By passport' },
      { p: 'health', icon: 'M12 20s-6.5-4.3-8.5-8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8.5 5c-2 3.7-8.5 8-8.5 8z', title: 'Health', sub: 'Malaria, vaccines, safety' },
      { p: 'safety', icon: 'M7 3l2.2.3a1 1 0 0 1 .8.7l.9 2.8a1 1 0 0 1-.3 1l-1.4 1.2a12 12 0 0 0 5 5l1.2-1.4a1 1 0 0 1 1-.3l2.8.9a1 1 0 0 1 .7.8L22 17a1 1 0 0 1-1 1.1A16 16 0 0 1 5.9 4 1 1 0 0 1 7 3z', title: 'Contacts & emergencies', sub: 'Who to call' },
      { p: 'library', icon: 'M12 6.5C10.4 5.4 8.3 5 6 5c-1.6 0-3 .3-4 .8v13c1-.5 2.4-.8 4-.8 2.3 0 4.4.6 6 1.7 1.6-1.1 3.7-1.7 6-1.7 1.6 0 3 .3 4 .8V5.8c-1-.5-2.4-.8-4-.8-2.3 0-4.4.4-6 1.5z M12 6.5V20', title: 'Read · Watch · Listen', sub: 'Get in the headspace' },
    ];
    return (
      <div className="view">
        <div className="section-head">
          <p className="eyebrow">Everything you need</p>
          <h2>Field guide</h2>
        </div>
        <div className="grid2">
          {cards.map((c) => (
            <button className="qlink" key={c.p} onClick={() => setPage(c.p)}>
              <span className="ql-i"><svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={c.icon} /></svg></span>
              <div className="ql-t">{c.title}</div>
              <div className="ql-s">{c.sub}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const titles: Record<Page, string> = {
    hub: '', packing: 'Packing list', visas: 'Visas & borders', health: 'Health',
    safety: 'Contacts & emergencies', library: 'Read · Watch · Listen', letter: 'A letter before we go',
  };
  return (
    <div className="view">
      <BackBar onBack={() => setPage('hub')} />
      <div className="section-head"><h2>{titles[page]}</h2></div>
      {page === 'packing' && <Packing />}
      {page === 'visas' && <Visas />}
      {page === 'health' && <Health />}
      {page === 'safety' && <Safety />}
      {page === 'library' && <Library />}
      {page === 'letter' && <Letter />}
    </div>
  );
}
