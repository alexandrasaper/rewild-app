import { useState } from 'react';
import {
  packing, packingNotes,
  passportRules, visaPlan, visaTable, visaLinks, visaNote,
  health, healthDisclaimer,
  safety, library, letter,
} from './guide';

export type Page = 'hub' | 'packing' | 'visas' | 'health' | 'safety' | 'library' | 'letter';

function BackBar({ onBack }: { onBack: () => void }) {
  return (
    <button className="backbar" onClick={onBack}>
      <span className="back-arrow">←</span> Field guide
    </button>
  );
}

// ── Packing (checkable, saved per device) ─────────────────────
function Packing() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem('rewild-packing') || '{}'); } catch { return {}; }
  });
  const toggle = (key: string) => {
    const next = { ...checked, [key]: !checked[key] };
    setChecked(next);
    try { localStorage.setItem('rewild-packing', JSON.stringify(next)); } catch { /* ignore */ }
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
  return (
    <>
      <div className="card">
        <p className="eyebrow">Your passport</p>
        {passportRules.map((r, i) => (
          <div className="bullet" key={i}><span className="b-dot">—</span><span>{r}</span></div>
        ))}
      </div>

      {visaPlan.map((c) => (
        <div className="card filled" key={c.title}>
          <h3 className="h-card">{c.title}</h3>
          <p className="ann-body">{c.body}</p>
        </div>
      ))}

      <div className="section-head"><p className="eyebrow">What applies to your passport</p></div>
      {visaTable.map((row) => (
        <div className="card" key={row.passport}>
          <div className="person-name" style={{ fontSize: '19px' }}>{row.passport}</div>
          <div className="kv"><div className="k">Zimbabwe</div><div className="v">{row.zimbabwe}</div></div>
          <div className="kv"><div className="k">Botswana</div><div className="v">{row.botswana}</div></div>
          <div className="kv"><div className="k">South Africa</div><div className="v">{row.southAfrica}</div></div>
        </div>
      ))}

      <div className="card">
        <p className="eyebrow">Official links</p>
        {visaLinks.map((l, i) => (
          <div className="bullet" key={i}><span className="b-dot">—</span><span>{l}</span></div>
        ))}
      </div>

      <div className="notice">{visaNote}</div>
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
function Library() {
  const kinds: Array<'Read' | 'Watch' | 'Listen'> = ['Read', 'Watch', 'Listen'];
  return (
    <>
      <p className="sample-note">All optional — for anyone who wants a deeper look at the places, people, and history before we go.</p>
      {kinds.map((kind) => (
        <div className="card" key={kind}>
          <p className="eyebrow">{kind}</p>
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
      { p: 'letter', icon: '✎', title: 'A letter before we go', sub: 'From Alexandra' },
      { p: 'packing', icon: '✶', title: 'Packing list', sub: 'Checkable, by category' },
      { p: 'visas', icon: '❂', title: 'Visas & borders', sub: 'By passport' },
      { p: 'health', icon: '✚', title: 'Health', sub: 'Malaria, vaccines, safety' },
      { p: 'safety', icon: '☏', title: 'Contacts & emergencies', sub: 'Who to call' },
      { p: 'library', icon: '❧', title: 'Read · Watch · Listen', sub: 'Get in the headspace' },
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
              <span className="ql-i">{c.icon}</span>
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
