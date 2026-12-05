import { useState } from 'react';
import { packing, countries, visaNote, safety, library } from './guide';

export type Page = 'hub' | 'packing' | 'visas' | 'safety' | 'library';

// Turn a contact value into a tel: number if it actually contains digits.
function telHref(value: string): string | null {
  const cleaned = value.replace(/[^\d+]/g, '');
  return cleaned.replace(/\D/g, '').length >= 6 ? cleaned : null;
}

function BackBar({ onBack, title }: { onBack: () => void; title: string }) {
  return (
    <button className="backbar" onClick={onBack}>
      <span className="back-arrow">←</span> {title}
    </button>
  );
}

// ── packing (checkable, saved per device) ─────────────────────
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
    </>
  );
}

function Visas() {
  return (
    <>
      <div className="notice">{visaNote}</div>
      {countries.map((c) => (
        <div className="card" key={c.country}>
          <h3 className="h-card">{c.country}</h3>
          <div className="kv"><div className="k">Visa</div><div className="v">{c.visa}</div></div>
          <div className="kv"><div className="k">Health</div><div className="v">{c.health}</div></div>
          <div className="info-row">
            <div><div className="k">Currency</div><div className="v">{c.currency}</div></div>
            <div><div className="k">Plug</div><div className="v">{c.plug}</div></div>
          </div>
        </div>
      ))}
    </>
  );
}

function Safety() {
  return (
    <>
      <p className="sample-note">Save these in your phone before you travel — in the Delta there's little signal.</p>
      <div className="card filled">
        <p className="eyebrow">Your people</p>
        {safety.hostContacts.map((c) => {
          const tel = telHref(c.value);
          return (
            <div className="contact" key={c.label}>
              <span className="c-label">{c.label}</span>
              {tel ? (
                <a className="c-val c-call" href={`tel:${tel}`}>{c.value}</a>
              ) : (
                <span className="c-val">{c.value}</span>
              )}
            </div>
          );
        })}
      </div>
      <div className="card">
        <p className="eyebrow">Emergency numbers</p>
        {safety.emergency.map((e) => (
          <div className="contact" key={e.country}>
            <span className="c-label">{e.country}</span>
            <span className="c-val">{e.numbers}</span>
          </div>
        ))}
      </div>
      <div className="notice">{safety.insuranceNote}</div>
    </>
  );
}

function Library() {
  const kinds: Array<'Read' | 'Watch' | 'Listen'> = ['Read', 'Watch', 'Listen'];
  return (
    <>
      {kinds.map((kind) => (
        <div className="card" key={kind}>
          <p className="eyebrow">{kind}</p>
          {library.filter((l) => l.kind === kind).map((l) => (
            <a className="lib-item" key={l.title} href={l.link} target="_blank" rel="noreferrer">
              <div>
                <div className="lib-title">{l.title}</div>
                <div className="lib-by">{l.by}</div>
              </div>
              <span className="lib-arrow">↗</span>
            </a>
          ))}
        </div>
      ))}
    </>
  );
}

export default function Guide({ initial = 'hub' }: { initial?: Page }) {
  const [page, setPage] = useState<Page>(initial);

  if (page === 'hub') {
    const cards: { p: Page; icon: string; title: string; sub: string }[] = [
      { p: 'packing', icon: '✶', title: 'Packing list', sub: 'Checkable, by category' },
      { p: 'visas', icon: '❂', title: 'Visas & vaccines', sub: 'By country' },
      { p: 'safety', icon: '✚', title: 'Safety & essentials', sub: 'Contacts & numbers' },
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
    hub: '', packing: 'Packing list', visas: 'Visas & vaccines', safety: 'Safety & essentials', library: 'Read · Watch · Listen',
  };
  return (
    <div className="view">
      <BackBar onBack={() => setPage('hub')} title="Field guide" />
      <div className="section-head"><h2>{titles[page]}</h2></div>
      {page === 'packing' && <Packing />}
      {page === 'visas' && <Visas />}
      {page === 'safety' && <Safety />}
      {page === 'library' && <Library />}
    </div>
  );
}
