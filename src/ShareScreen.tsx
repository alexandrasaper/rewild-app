import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { trip } from './trip';

// ── brand tokens ──────────────────────────────────────────────
const BASE = import.meta.env.BASE_URL;
const BONE = '#f7f3ec';
const INK = '#1a1814';
const MUTED = '#6b655b';
const BRONZE_D = '#8a6239';
const RULE = '#d9d1c2';
const SERIF = "'Cormorant Garamond', Georgia, serif";
const SANS = "'Inter', -apple-system, sans-serif";

const HANDLE = '@thewayfaress';
const SITE = 'rewild.thewayfaress.com';
const DATELINE = '26 MARCH – 5 APRIL 2027';
const PLACES = 'VICTORIA FALLS · THE OKAVANGO DELTA · CAPE TOWN';

const JOURNEY = [
  'Fly into Victoria Falls.',
  'Cross into Botswana by land.',
  'A bush plane to Maun.',
  'Drive into the Okavango Delta.',
  'Helicopter over the floodplains.',
  'Mokoro to an island.',
  'Fly south to Cape Town.',
];

const STATS = [
  { n: '3', l: 'countries' },
  { n: '10', l: 'nights' },
  { n: '~2,250', l: 'km · 1,400 miles' },
  { n: '30', l: 'women' },
];

const STOPS = [
  { place: 'Victoria Falls', meta: 'Zimbabwe · 3 nights' },
  { place: 'The Okavango Delta', meta: 'Botswana · 4 nights' },
  { place: 'Cape Town', meta: 'South Africa · 3 nights' },
];

export type Template = 'going' | 'invitation' | 'journey' | 'numbers' | 'countdown' | 'route';

const PICKER: { t: Template; label: string }[] = [
  { t: 'going', label: "I'm going" },
  { t: 'invitation', label: 'Invitation' },
  { t: 'journey', label: 'The journey' },
  { t: 'route', label: 'The route' },
  { t: 'numbers', label: 'By the numbers' },
  { t: 'countdown', label: 'Countdown' },
];

const CARD: CSSProperties = {
  width: 1080,
  height: 1920,
  background: BONE,
  color: INK,
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  fontFamily: SANS,
  overflow: 'hidden',
};

function Footer() {
  return (
    <div style={{ position: 'absolute', bottom: 92, left: 0, right: 0, textAlign: 'center', fontSize: 31, letterSpacing: '0.14em', color: BRONZE_D }}>
      {HANDLE}&nbsp;&nbsp;·&nbsp;&nbsp;{SITE}
    </div>
  );
}

function Eyebrow({ children, mb = 34 }: { children: ReactNode; mb?: number }) {
  return <div style={{ fontSize: 38, letterSpacing: '0.34em', color: MUTED, marginBottom: mb }}>{children}</div>;
}

function Logo({ top = 160 }: { top?: number }) {
  return <img src={`${BASE}images/rewild-logo-dark.png`} alt="REWILD" style={{ width: 360, marginTop: top }} />;
}

function daysUntil(now: Date) {
  const start = new Date(`${trip.startDate}T00:00:00+02:00`).getTime();
  return Math.max(0, Math.ceil((start - now.getTime()) / 86400000));
}

function renderTemplate(t: Template, now: Date) {
  const center: CSSProperties = { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '0 96px', width: '100%', boxSizing: 'border-box' };
  const rule = <div style={{ width: 86, height: 1, background: RULE, margin: '44px 0' }} />;

  if (t === 'going') {
    return (
      <>
        <Logo />
        <div style={center}>
          <Eyebrow>I'M GOING TO</Eyebrow>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 196, lineHeight: 0.96 }}>Southern<br />Africa</div>
          {rule}
          <div style={{ fontSize: 33, letterSpacing: '0.22em', color: BRONZE_D }}>REWILD · {DATELINE}</div>
        </div>
        <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontSize: 26, letterSpacing: '0.2em', color: MUTED }}>{PLACES}</div>
        <Footer />
      </>
    );
  }

  if (t === 'invitation') {
    return (
      <>
        <img src={`${BASE}images/emblems/emblem-banner-ink.png`} alt="" style={{ width: 820, marginTop: 300 }} />
        <div style={{ ...center, flex: 'none', marginTop: 40 }}>
          <div style={{ fontFamily: SERIF, fontWeight: 500, fontStyle: 'italic', fontSize: 104, lineHeight: 1.1 }}>An all-women expedition</div>
          {rule}
          <div style={{ fontSize: 34, letterSpacing: '0.24em', color: BRONZE_D }}>SOUTHERN AFRICA · MARCH 2027</div>
        </div>
        <Footer />
      </>
    );
  }

  if (t === 'journey') {
    return (
      <>
        <div style={{ marginTop: 190 }}><Eyebrow mb={0}>THE JOURNEY</Eyebrow></div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 110px' }}>
          {JOURNEY.map((line, i) => (
            <div key={i} style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 70, lineHeight: 1.0, color: INK, padding: '26px 0', borderBottom: i < JOURNEY.length - 1 ? `1px solid ${RULE}` : 'none' }}>{line}</div>
          ))}
        </div>
        <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontSize: 30, letterSpacing: '0.2em', color: BRONZE_D }}>REWILD · SOUTHERN AFRICA 2027</div>
        <Footer />
      </>
    );
  }

  if (t === 'route') {
    return (
      <>
        <div style={{ marginTop: 190 }}><Eyebrow mb={0}>THE ROUTE</Eyebrow></div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 180 }}>
          {STOPS.map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: 46, alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', background: BRONZE_D, marginTop: 20 }} />
                {i < STOPS.length - 1 && <div style={{ width: 2, height: 150, background: RULE }} />}
              </div>
              <div>
                <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 86, lineHeight: 1.05 }}>{s.place}</div>
                <div style={{ fontSize: 30, letterSpacing: '0.08em', color: MUTED, marginTop: 6 }}>{s.meta}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontSize: 30, letterSpacing: '0.16em', color: BRONZE_D }}>~2,250 KM · 1,400 MILES — BY AIR, ROAD & WATER</div>
        <Footer />
      </>
    );
  }

  if (t === 'numbers') {
    return (
      <>
        <div style={{ marginTop: 190 }}><Eyebrow mb={0}>BY THE NUMBERS</Eyebrow></div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '30px 0' }}>
              <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 150, lineHeight: 0.9, color: BRONZE_D }}>{s.n}</div>
              <div style={{ fontSize: 32, letterSpacing: '0.2em', color: MUTED, marginTop: 10, textTransform: 'uppercase' }}>{s.l}</div>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontSize: 30, letterSpacing: '0.2em', color: BRONZE_D }}>REWILD · SOUTHERN AFRICA 2027</div>
        <Footer />
      </>
    );
  }

  // countdown
  const days = daysUntil(now);
  return (
    <>
      <Logo />
      <div style={center}>
        <Eyebrow>THE COUNTDOWN</Eyebrow>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 28 }}>
          <span style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 320, lineHeight: 0.85, color: BRONZE_D }}>{days}</span>
          <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: 86, color: INK }}>{days === 1 ? 'day to go' : 'days to go'}</span>
        </div>
        {rule}
        <div style={{ fontSize: 34, letterSpacing: '0.22em', color: BRONZE_D }}>{DATELINE}</div>
      </div>
      <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontSize: 26, letterSpacing: '0.2em', color: MUTED }}>{PLACES}</div>
      <Footer />
    </>
  );
}

export default function Share({ now, initial = 'going' }: { now: Date; initial?: Template }) {
  const [tpl, setTpl] = useState<Template>(initial);
  const [scale, setScale] = useState(0.3);
  const [busy, setBusy] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / 1080);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const download = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const url = await toPng(cardRef.current, { width: 1080, height: 1920, pixelRatio: 1, cacheBust: true, backgroundColor: BONE });
      const a = document.createElement('a');
      a.download = `rewild-${tpl}.png`;
      a.href = url;
      a.click();
    } catch {
      /* ignore */
    }
    setBusy(false);
  };

  return (
    <div className="view">
      <div className="section-head">
        <p className="eyebrow">For your stories</p>
        <h2>Shareables</h2>
      </div>

      <div className="seg seg-wrap">
        {PICKER.map((p) => (
          <button key={p.t} className={`seg-btn${tpl === p.t ? ' on' : ''}`} onClick={() => setTpl(p.t)}>{p.label}</button>
        ))}
      </div>

      <div className="sc-stage" ref={stageRef} style={{ height: 1920 * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 1080, height: 1920 }}>
          <div ref={cardRef} style={CARD}>{renderTemplate(tpl, now)}</div>
        </div>
      </div>

      <button className="save-btn" onClick={download} disabled={busy}>{busy ? 'Preparing…' : 'Download for your story'}</button>
      <p className="form-foot muted">Saves a story-sized image (1080×1920) to your phone — post it and tag the journey.</p>
    </div>
  );
}
