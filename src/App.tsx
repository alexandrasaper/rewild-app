import { useEffect, useMemo, useRef, useState } from 'react';
import { trip, type TripDay } from './trip';
import { announcements, timeAgo } from './announcements';
import { experts, initials, type Expert } from './people';
import { computeRecap } from './recap';
import Directory from './DirectoryScreen';
import Guide, { type Page } from './GuideScreen';
import Updates from './UpdatesScreen';
import Share, { type Template } from './ShareScreen';
import AuthScreen from './AuthScreen';
import { getAnnouncements, checkIsHost, checkIsFounder } from './lib/api';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';
import type { Session } from '@supabase/supabase-js';

// Injected at build time (see vite.config.ts) so the app shows when it last updated.
declare const __BUILD_ID__: string;

type View = 'home' | 'itinerary' | 'directory' | 'guide' | 'updates' | 'share';

// ── date helpers ──────────────────────────────────────────────
const MS_DAY = 86400000;
const atStartOfDay = (iso: string) => new Date(`${iso}T00:00:00+02:00`);

function tripStatus(now: Date) {
  const start = atStartOfDay(trip.startDate);
  const end = atStartOfDay(trip.endDate);
  if (now < start) {
    const days = Math.ceil((start.getTime() - now.getTime()) / MS_DAY);
    return { phase: 'before' as const, days };
  }
  if (now > new Date(end.getTime() + MS_DAY)) {
    return { phase: 'after' as const, days: 0 };
  }
  const dayNo = Math.floor((now.getTime() - start.getTime()) / MS_DAY) + 1;
  return { phase: 'during' as const, dayNo };
}

function currentDayNumber(now: Date) {
  const s = tripStatus(now);
  return s.phase === 'during' ? s.dayNo : 0;
}

// ── icons (inline, so they work offline) ──────────────────────
const Ico = {
  home: 'M3 11.5 12 4l9 7.5M5 10v10h5v-6h4v6h5V10',
  itinerary: 'M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
  directory: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM21 20v-1a4 4 0 0 0-3-3.87M16 4.13A4 4 0 0 1 16 11.9',
  guide: 'M4 5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5ZM13 3v5h5',
  updates: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
  idcard: 'M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v11A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5V6.5ZM9 11a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2ZM6.6 15.4c.25-1.3 1.3-2 2.4-2s2.15.7 2.4 2M14 9.5h3.2M14 12.3h3.2M14 15.1h2.2',
  book: 'M12 6.5C10.5 5.5 8.2 5 6 5s-3.4.4-4 1v13c.6-.6 2-1 4-1s3.8.6 6 1.8c2.2-1.2 4-1.8 6-1.8s3.4.4 4 1V6c-.6-.6-2-1-4-1s-3.8.5-6 1.5ZM12 6.5V20',
};

function NavIcon({ d }: { d: string }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

// ── interactive expedition map ────────────────────────────────
// Stop coordinates as % of the map SVG (viewBox 900×1060), from the
// marker positions baked into expedition-map.svg:
//   Victoria Falls (470.6, 409.5) · Okavango Delta (383.4, 460.8) · Cape Town (276.7, 931.4)
const STOP_XY = [
  { x: 52.29, y: 38.63 },
  { x: 42.6, y: 43.47 },
  { x: 30.74, y: 87.87 },
];

function InteractiveMap({ now, onJump }: { now: Date; onJump: (day: number) => void }) {
  const curr = currentDayNumber(now);
  const activeLeg = trip.legs.findIndex(
    (l) => curr >= Math.min(...l.dayNumbers) && curr <= Math.max(...l.dayNumbers),
  );
  const preTrip = curr <= 0;
  const pulseIdx = preTrip ? 0 : activeLeg;
  const caption = preTrip
    ? 'The adventure begins at Victoria Falls.'
    : activeLeg >= 0
      ? `You're in ${trip.legs[activeLeg].label} · Day ${curr}`
      : 'Journey complete — rewilded';

  return (
    <>
      <div className="imap-cap">{caption}</div>
      <div className="imap">
        <img
          src={`${import.meta.env.BASE_URL}images/expedition-map.svg`}
          alt="Illustrated expedition map of Southern Africa — Victoria Falls, the Okavango Delta, and Cape Town"
        />
        {trip.legs.map((leg, i) => {
          const firstDay = Math.min(...leg.dayNumbers);
          const { x, y } = STOP_XY[i];
          return (
            <button
              key={leg.label}
              className="hotspot"
              style={{ left: `${x}%`, top: `${y}%` }}
              onClick={() => onJump(firstDay)}
              aria-label={`${leg.label} — open itinerary`}
            >
              {i === pulseIdx && <span className="marker active" />}
            </button>
          );
        })}
      </div>
      <div className="route">
        {trip.legs.map((leg) => {
          const max = Math.max(...leg.dayNumbers);
          const min = Math.min(...leg.dayNumbers);
          const active = curr >= min && curr <= max;
          const done = curr > max;
          return (
            <button
              key={leg.label}
              className={`leg${active ? ' active' : ''}${done ? ' done' : ''}`}
              onClick={() => onJump(min)}
            >
              <span className="dot" />
              <span className="place">{leg.label}</span>
              <span className="ctry">{leg.country}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

// ── a single day ──────────────────────────────────────────────
// The guides/experts joining a given day. Tapping one opens their bio.
function DayGuides({ ids, onPerson }: { ids?: string[]; onPerson: (id: string) => void }) {
  if (!ids || ids.length === 0) return null;
  const people = ids
    .map((id) => experts.find((e) => e.id === id))
    .filter((e): e is Expert => Boolean(e));
  if (people.length === 0) return null;
  return (
    <div className="day-guides">
      <div className="day-guides-eye">With you today</div>
      <div className="day-guides-row">
        {people.map((p) => (
          <button key={p.id} className="guide-chip" onClick={() => onPerson(p.id)}>
            <span className="avatar sm bronze">{initials(p.name)}</span>
            <span className="guide-chip-txt">
              <span className="guide-chip-name">{p.name}</span>
              <span className="guide-chip-role">{p.role}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function DayCard({ day, now, preview, accent, onPerson }: { day: TripDay; now: Date; preview: boolean; accent: string; onPerson: (id: string) => void }) {
  const dateLabel = new Date(`${day.date}T12:00:00+02:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const detail = day.detail;
  const revealAt = detail ? new Date(detail.revealAt) : null;
  const unlocked = detail ? preview || now >= revealAt! : false;
  // The list stays summarized. An unlocked day expands in place to its full
  // schedule on tap; a locked day shows only its summary until it unlocks.
  const [open, setOpen] = useState(false);

  const summary = (
    <>
      <div className="day2-top">
        <span className="day2-no" style={{ color: unlocked ? accent : undefined }}>Day {day.dayNumber}</span>
        <span className="day2-date">{dateLabel}</span>
      </div>
      <h3 className="day2-title">{day.title}</h3>
      <p className="day2-over">{day.overview}</p>
      {day.stay && <div className="day2-stay">Overnight · {day.stay}</div>}
    </>
  );

  return (
    <div
      className={`day2 ${unlocked ? 'is-unlocked' : 'is-locked'}`}
      id={`day-${day.dayNumber}`}
      style={unlocked ? { borderLeftColor: accent } : undefined}
    >
      {unlocked && detail ? (
        <button className="day2-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {summary}
          <span className="day2-cta" style={{ color: accent }}>{open ? 'Hide the full day ▴' : 'See the full day ▾'}</span>
        </button>
      ) : (
        <div className="day2-head day2-head-static">
          {summary}
          <span className="day2-lock">Unlocks the evening before</span>
        </div>
      )}

      {unlocked && detail && open && (
        <div className="reveal">
          <ul className="sched">
            {detail.schedule.map((s, i) => (
              <li key={i}>
                <span className="t">{s.time}</span>
                <span className="x">{s.text}</span>
              </li>
            ))}
          </ul>
          {detail.whatToWear && (
            <div className="kv">
              <div className="k">Wear</div>
              <div className="v">{detail.whatToWear}</div>
            </div>
          )}
          {detail.bring && detail.bring.length > 0 && (
            <div className="kv">
              <div className="k">Bring</div>
              <div className="tags">
                {detail.bring.map((b, i) => (
                  <span key={i} className="tag">{b}</span>
                ))}
              </div>
            </div>
          )}
          {detail.note && <p className="note">{detail.note}</p>}
          <DayGuides ids={day.people} onPerson={onPerson} />
        </div>
      )}
    </div>
  );
}

// ── recap card (post-trip home hero) ─────────────────────────
function RecapCard({ openShare }: { openShare: (tpl?: Template) => void }) {
  const r = computeRecap();
  const stats: [string, string][] = [
    [String(r.days), 'Days'],
    [String(r.nights), 'Nights'],
    [String(r.countries), 'Countries'],
    [r.km.toLocaleString(), 'Km'],
  ];
  return (
    <div className="recap">
      <p className="eyebrow">Your REWILD, by the numbers</p>
      <div className="recap-grid">
        {stats.map(([n, l]) => (
          <div className="recap-stat" key={l}>
            <div className="recap-n">{n}</div>
            <div className="recap-l">{l}</div>
          </div>
        ))}
      </div>
      <button className="save-btn" onClick={() => openShare('numbers')}>Create your recap</button>
    </div>
  );
}

// ── today card (during-trip home hero) ───────────────────────
function TodayCard({ now, onJump }: { now: Date; onJump: (day: number) => void }) {
  const curr = currentDayNumber(now);
  const today = trip.days.find((d) => d.dayNumber === curr);
  if (!today) return null;
  const det = today.detail;
  const revealed = det ? now >= new Date(det.revealAt) : false;
  const dateLabel = new Date(`${today.date}T12:00:00+02:00`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return (
    <button className="today" onClick={() => onJump(today.dayNumber)}>
      <div className="today-top">
        <span className="eyebrow" style={{ margin: 0 }}>Today · Day {today.dayNumber}</span>
        <span className="day-date">{dateLabel}</span>
      </div>
      <h3 className="h-card">{today.title}</h3>
      <div className="day-region">{today.region} · {today.country}</div>
      {revealed && det ? (
        <ul className="sched today-sched">
          {det.schedule.slice(0, 3).map((s, i) => (
            <li key={i}>
              <span className="t">{s.time}</span>
              <span className="x">{s.text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted today-locked">Tonight&rsquo;s full plan unlocks this evening.</p>
      )}
      <span className="today-cta">See the full day →</span>
    </button>
  );
}

// Today's schedule — pinned to the top of the Itinerary during the trip.
// Fully automated: it reads the current date against the pre-loaded day list,
// so each morning the new day surfaces here with the rest of the trip below.
function ItineraryToday({ now, onPerson }: { now: Date; onPerson: (id: string) => void }) {
  const curr = currentDayNumber(now);
  const today = trip.days.find((d) => d.dayNumber === curr);
  if (!today) return null;
  const leg = trip.legs.find((l) => l.dayNumbers.includes(today.dayNumber));
  const accent = leg?.accent ?? 'var(--bronze)';
  const det = today.detail;
  const revealed = det ? now >= new Date(det.revealAt) : false;
  const dateLabel = new Date(`${today.date}T12:00:00+02:00`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return (
    <section className="today-block" style={{ borderLeftColor: accent }}>
      <div className="today-top">
        <span className="eyebrow" style={{ margin: 0, color: accent }}>Today’s schedule</span>
        <span className="day-date">{dateLabel}</span>
      </div>
      <h3 className="h-card">Day {today.dayNumber} · {today.title}</h3>
      <div className="day-region">{today.region} · {today.country}</div>
      {revealed && det ? (
        <ul className="sched">
          {det.schedule.map((s, i) => (
            <li key={i}>
              <span className="t">{s.time}</span>
              <span className="x">{s.text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted today-locked">Tonight’s full plan unlocks this evening.</p>
      )}
      <DayGuides ids={today.people} onPerson={onPerson} />
      <button
        className="today-jump"
        onClick={() => document.getElementById(`day-${today.dayNumber}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
      >
        See today in the full itinerary →
      </button>
    </section>
  );
}

// ── views ─────────────────────────────────────────────────────
// Rolling-ticker number (departure-board style): each digit is a column of
// 0–9 that slides to the right digit; CSS transition makes it roll.
function Odometer({ value, start }: { value: number; start: number }) {
  const [v, setV] = useState(start);
  useEffect(() => {
    const id = requestAnimationFrame(() => setV(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  const target = String(value);
  const cur = String(v).padStart(target.length, '0').slice(-target.length);
  return (
    <div className="odo" role="text" aria-label={`${value}`}>
      {target.split('').map((_, i) => {
        const d = Number(cur[i]) || 0;
        return (
          <span className="odo-col" key={i}>
            <span className="odo-strip" style={{ transform: `translateY(-${d}em)` }}>
              {Array.from({ length: 10 }, (_, n) => (
                <span className="odo-n" key={n}>{n}</span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
}

function Home({ now, go, onJump, openShare, openGuide, onRefresh, hasUnread, isFounder }: { now: Date; go: (v: View) => void; onJump: (day: number) => void; openShare: (tpl?: Template) => void; openGuide: (page?: Page) => void; onRefresh: () => void; hasUnread: boolean; isFounder: boolean }) {
  const status = tripStatus(now);
  const startMs = new Date(`${trip.startDate}T12:00:00`).getTime();
  // 100-day countdown: the bar fills across the final 100 days before departure,
  // so at ~94 days out the "you are here" dot sits near the very start.
  const windowMs = 100 * 86400000;
  const horizonPct = Math.max(2, Math.min(99, ((now.getTime() - (startMs - windowMs)) / windowMs) * 100));

  const beforeDays = status.phase === 'before' ? status.days : null;
  // Rolling ticker: the digits roll from the last count this device saw to the
  // current one. Only roll when the day actually changed and the digit count
  // matches (so columns line up); otherwise just show the current number.
  const [rollStart] = useState(() => {
    if (beforeDays == null) return 0;
    const prev = Number(localStorage.getItem('rw-countdown-days') || '0');
    return prev > beforeDays && String(prev).length === String(beforeDays).length ? prev : beforeDays;
  });
  useEffect(() => {
    if (beforeDays != null) localStorage.setItem('rw-countdown-days', String(beforeDays));
  }, [beforeDays]);

  return (
    <div className="view">
      <div className="masthead">
        <img src={`${import.meta.env.BASE_URL}images/emblems/emblem-banner-ink.png`} alt="REWILD emblem — bee-eater, cheetah, bee, protea and elephant" />
      </div>
      {isFounder && (
        <div className="founder-badge">
          <span className="founder-mark">✦</span>
          <span className="founder-text">
            <span className="founder-t">Founding Circle</span>
            <span className="founder-s">One of the first ten to say yes</span>
          </span>
        </div>
      )}
      <div className="hero">
        {status.phase === 'before' && (
          <>
            <p className="count-eyebrow">The countdown</p>
            <Odometer value={status.days} start={rollStart} />
            <p className="count-sub">{status.days === 1 ? 'day to go' : 'days to go'}</p>
            <div className="horizon">
              <div className="horizon-track">
                <div className="horizon-fill" style={{ width: `${horizonPct}%` }} />
                <div className="horizon-dot" style={{ left: `${horizonPct}%` }} />
                <span className="horizon-now" style={{ left: `${horizonPct}%` }}>you are here</span>
              </div>
              <div className="horizon-ends"><span /><span>26 Mar · departure</span></div>
            </div>
          </>
        )}
        {status.phase === 'during' && (
          <>
            <div className="count-num">{status.dayNo}</div>
            <div className="count-label">Day {status.dayNo} of {trip.days.length}</div>
          </>
        )}
        {status.phase === 'after' && (
          <>
            <div className="count-num" style={{ fontSize: '44px' }}>Rewilded.</div>
            <div className="count-label">Until next time</div>
          </>
        )}
        {hasUnread ? (
          <button className="hero-nudge live" onClick={() => go('updates')}>A new update is waiting →</button>
        ) : (
          <button className="hero-nudge live" onClick={() => go('directory')}>Finish setting up your bio →</button>
        )}
      </div>

      {status.phase === 'during' && <TodayCard now={now} onJump={onJump} />}
      {status.phase === 'after' && <RecapCard openShare={openShare} />}

      {announcements[0] && (
        <button className="ann-latest" onClick={() => go('updates')}>
          <div className="ann-latest-top">
            <span className="eyebrow" style={{ margin: 0 }}>Latest update</span>
            <span className="ann-time">{timeAgo(announcements[0].postedAt)}</span>
          </div>
          <div className="ann-latest-title">{announcements[0].title}</div>
          <div className="ann-latest-body">{announcements[0].body}</div>
        </button>
      )}

      <div className="card filled">
        <p className="eyebrow">The route</p>
        <InteractiveMap now={now} onJump={onJump} />
      </div>

      <p className="eyebrow section-head" style={{ marginBottom: '12px' }}>Before we go</p>
      <div className="grid2">
        <button className="qlink" onClick={() => go('itinerary')}>
          <span className="ql-i"><NavIcon d={Ico.itinerary} /></span>
          <div className="ql-t">Itinerary</div>
          <div className="ql-s">Day by day</div>
        </button>
        <button className="qlink" onClick={() => go('directory')}>
          <span className="ql-i"><NavIcon d={Ico.directory} /></span>
          <div className="ql-t">Who's coming</div>
          <div className="ql-s">Bios & your details</div>
        </button>
        <button className="qlink" onClick={() => openGuide('hub')}>
          <span className="ql-i"><NavIcon d={Ico.book} /></span>
          <div className="ql-t">Field guide</div>
          <div className="ql-s">Packing, visas, safety</div>
        </button>
        <button className="qlink" onClick={() => go('directory')}>
          <span className="ql-i"><NavIcon d={Ico.idcard} /></span>
          <div className="ql-t">My bio</div>
          <div className="ql-s">Add your details</div>
        </button>
      </div>

      <button className="feature" onClick={() => openShare('going')}>
        <span className="feature-ig">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <span className="feature-eye">Shareables</span>
        <span className="feature-t">Create an Instagram story</span>
        <span className="feature-s">Ready-made REWILD cards (customize by adding your own photos) for your story.</span>
        <span className="feature-cta">Open the studio →</span>
      </button>

      <button className="safety-link" onClick={() => openGuide('safety')}>
        <svg className="sl-ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="M12 8v5M9.5 10.5h5" />
        </svg>
        <span className="sl-text">
          <span className="sl-t">Safety &amp; essentials</span>
          <span className="sl-s">Contacts, emergency numbers, insurance</span>
        </span>
        <span className="sl-arrow">→</span>
      </button>

      <button className="build" onClick={onRefresh}>Updated {__BUILD_ID__} · tap to refresh</button>
    </div>
  );
}

function Itinerary({ now, preview, setPreview, jumpTo, onConsumed, onPerson }: { now: Date; preview: boolean; setPreview: (b: boolean) => void; jumpTo: number | null; onConsumed: () => void; onPerson: (id: string) => void }) {
  useEffect(() => {
    if (jumpTo != null) {
      const legIndex = trip.legs.findIndex((l) => l.dayNumbers.includes(jumpTo));
      const id = legIndex >= 0 ? `leg-${legIndex}` : `day-${jumpTo}`;
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      onConsumed();
    }
  }, [jumpTo, onConsumed]);
  return (
    <div className="view">
      <div className="section-head">
        <p className="eyebrow">Ten nights · three countries</p>
        <h2>Itinerary</h2>
      </div>

      {tripStatus(now).phase === 'during' && <ItineraryToday now={now} onPerson={onPerson} />}

      <div className="preview-bar">
        <div>
          <div className="pb-t">Host preview</div>
          <div className="pb-d">See locked days as guests will once they unlock. Guests don't see this.</div>
        </div>
        <button className={`toggle${preview ? ' on' : ''}`} onClick={() => setPreview(!preview)}>
          {preview ? 'On' : 'Off'}
        </button>
      </div>

      <p className="unlock-note">Each day’s full hour-by-hour unlocks the evening before — so check back the night before.</p>

      {trip.legs.map((leg, i) => (
        <section className="chapter-group" id={`leg-${i}`} key={leg.label}>
          <div className="chapter" style={{ background: leg.tint }}>
            <div className="chapter-accent" style={{ background: leg.accent }} />
            <p className="chapter-eyebrow" style={{ color: leg.accent }}>Chapter {leg.chapter} · {leg.country}</p>
            <h2 className="chapter-title">{leg.label}</h2>
            <div className="chapter-dates">{leg.dateLabel} · {leg.nights} nights</div>
            <p className="chapter-hook">{leg.hook}</p>
          </div>
          {trip.days.filter((d) => leg.dayNumbers.includes(d.dayNumber)).map((d) => (
            <DayCard key={d.dayNumber} day={d} now={now} preview={preview} accent={leg.accent} onPerson={onPerson} />
          ))}
        </section>
      ))}
    </div>
  );
}

// ── app shell ─────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState<View>('home');
  const [preview, setPreview] = useState(false);
  const [jumpTo, setJumpTo] = useState<number | null>(null);
  const [backTo, setBackTo] = useState<View | null>(null);

  // Unread dot on the Updates bell: show it when the newest posted update is
  // newer than the last time this device opened the Updates screen.
  const [latestUpdateAt, setLatestUpdateAt] = useState(0);
  const [seenUpdateAt, setSeenUpdateAt] = useState(() => Number(localStorage.getItem('rw-updates-seen') || 0));
  useEffect(() => {
    getAnnouncements().then((items) => {
      const now = Date.now();
      const latest = items.reduce(
        (m, a) => { const t = new Date(a.postedAt).getTime(); return t <= now && t > m ? t : m; },
        0,
      );
      setLatestUpdateAt(latest);
    });
  }, []);
  const hasUnreadUpdates = latestUpdateAt > seenUpdateAt;
  useEffect(() => {
    if (view === 'updates' && latestUpdateAt > seenUpdateAt) {
      localStorage.setItem('rw-updates-seen', String(latestUpdateAt));
      setSeenUpdateAt(latestUpdateAt);
    }
  }, [view, latestUpdateAt, seenUpdateAt]);
  // Host preview: visit "?day=N" to see the app as it looks on trip day N.
  const now = useMemo(() => {
    const sim = new URLSearchParams(window.location.search).get('day');
    if (sim === 'done') {
      const e = new Date(`${trip.endDate}T10:00:00+02:00`);
      return new Date(e.getTime() + 3 * 86400000);
    }
    if (sim) {
      const n = Math.max(1, Math.min(trip.days.length, parseInt(sim, 10) || 1));
      return new Date(`${trip.days[n - 1].date}T10:00:00+02:00`);
    }
    return new Date();
  }, []);

  const onJump = (day: number) => {
    setBackTo(view);
    setView('itinerary');
    setJumpTo(day);
  };
  const openView = (target: View) => {
    setBackTo(view);
    setView(target);
  };
  // Open a specific guide/expert's bio in People.
  const [personFocus, setPersonFocus] = useState<string | null>(null);
  const openPerson = (id: string) => {
    setBackTo(view);
    setPersonFocus(id);
    setView('directory');
  };

  // Auth: when Supabase is configured, guests sign in with a magic link.
  // `authReady` gates the first render so we don't flash the app before we know.
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [isHost, setIsHost] = useState(false);
  const [isFounder, setIsFounder] = useState(false);
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      checkIsHost().then(setIsHost);
      checkIsFounder().then(setIsFounder);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
      if (data.session) { checkIsHost().then(setIsHost); checkIsFounder().then(setIsFounder); }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setAuthReady(true);
      if (s) { checkIsHost().then(setIsHost); checkIsFounder().then(setIsFounder); }
      else { setIsHost(false); setIsFounder(false); }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const [shareInitial, setShareInitial] = useState<Template>('going');
  const openShare = (tpl: Template = 'going') => {
    setBackTo(view);
    setShareInitial(tpl);
    setView('share');
  };

  const [guideInitial, setGuideInitial] = useState<Page>('hub');
  const openGuide = (page: Page = 'hub') => {
    setBackTo(view);
    setGuideInitial(page);
    setView('guide');
  };

  // Pull-to-refresh (standalone apps have none natively) + tap-to-refresh.
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const pullRef = useRef(0);
  const startY = useRef<number | null>(null);
  const swipeX = useRef<number | null>(null);
  const swipeY = useRef<number | null>(null);
  const THRESHOLD = 70;

  const doRefresh = async () => {
    setRefreshing(true);
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) await reg.update();
    } catch { /* ignore */ }
    window.location.reload();
  };

  const onTouchStart = (e: React.TouchEvent) => {
    startY.current = window.scrollY <= 0 && !refreshing ? e.touches[0].clientY : null;
    swipeX.current = e.touches[0].clientX;
    swipeY.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (startY.current == null) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 0 && window.scrollY <= 0) {
      const p = Math.min(dy * 0.5, 90);
      pullRef.current = p;
      setPull(p);
    }
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    // Swipe right → go back to the previous screen (like iOS edge-swipe).
    if (swipeX.current != null) {
      const t = e.changedTouches[0];
      const dx = t.clientX - swipeX.current;
      const dy = Math.abs(t.clientY - (swipeY.current ?? t.clientY));
      if (dx > 80 && dx > dy * 1.8 && backTo) {
        setView(backTo);
        setBackTo(null);
      }
    }
    swipeX.current = null;
    swipeY.current = null;

    if (startY.current != null && pullRef.current > THRESHOLD) doRefresh();
    else setPull(0);
    pullRef.current = 0;
    startY.current = null;
  };

  const navItems: { v: View; label: string; d: string }[] = [
    { v: 'home', label: 'Home', d: Ico.home },
    { v: 'itinerary', label: 'Days', d: Ico.itinerary },
    { v: 'directory', label: 'People', d: Ico.directory },
    { v: 'guide', label: 'Guide', d: Ico.guide },
    { v: 'updates', label: 'Updates', d: Ico.updates },
  ];

  // Gate the app behind sign-in once a backend is connected.
  if (isSupabaseConfigured && !authReady) return <div className="app auth-loading" />;
  if (isSupabaseConfigured && !session) return <AuthScreen />;

  return (
    <div className="app" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <div className="ptr" style={{ height: refreshing ? 44 : pull }}>
        <span>{refreshing ? 'Refreshing…' : pull > THRESHOLD ? 'Release to refresh' : 'Pull down to refresh'}</span>
      </div>
      <header className="topbar">
        {backTo && (
          <button className="backbtn" onClick={() => { setView(backTo); setBackTo(null); }} aria-label="Back">
            <span className="bchev">‹</span> Back
          </button>
        )}
        <img className="logo" src={`${import.meta.env.BASE_URL}images/rewild-logo-dark.png`} alt="REWILD" />
        <div className="sub">Southern Africa · March 2027</div>
      </header>

      {view === 'home' && <Home now={now} go={openView} onJump={onJump} openShare={openShare} openGuide={openGuide} onRefresh={doRefresh} hasUnread={hasUnreadUpdates} isFounder={isFounder} />}
      {view === 'itinerary' && (
        <Itinerary now={now} preview={preview} setPreview={setPreview} jumpTo={jumpTo} onConsumed={() => setJumpTo(null)} onPerson={openPerson} />
      )}
      {view === 'directory' && <Directory focus={personFocus} onFocusConsumed={() => setPersonFocus(null)} />}
      {view === 'guide' && <Guide initial={guideInitial} />}
      {view === 'updates' && <Updates isHost={isHost} />}
      {view === 'share' && <Share now={now} initial={shareInitial} />}

      <nav className="nav">
        {navItems.map((n) => (
          <button key={n.v} className={view === n.v ? 'on' : ''} onClick={() => { if (n.v === 'guide') setGuideInitial('hub'); setBackTo(null); setView(n.v); }}>
            <span className="nav-ico">
              <NavIcon d={n.d} />
              {n.v === 'updates' && hasUnreadUpdates && <span className="nav-dot" aria-label="New updates" />}
            </span>
            <span className="lab">{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
