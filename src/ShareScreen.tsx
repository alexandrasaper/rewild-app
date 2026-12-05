import { useEffect, useRef, useState } from 'react';
import { trip } from './trip';
import { computeRecap } from './recap';

// Story canvas size (Instagram 9:16)
const W = 1080;
const H = 1920;

// Brand tokens
const BONE = '#F7F3EC';
const INK = '#1A1814';
const INK2 = '#2C2822';
const MUTED = '#6B655B';
const BRONZE = '#A67B4E';
const BRONZE_D = '#8A6239';
const RULE = '#D9D1C2';

const SHARE_TAGLINE = 'A journey across wild places, and back to self.';
const ROUTE_LINE = 'ZIMBABWE · BOTSWANA · SOUTH AFRICA';

const MS_DAY = 86400000;
const startOf = (iso: string) => new Date(`${iso}T00:00:00+02:00`);

type Status =
  | { phase: 'before'; days: number }
  | { phase: 'during'; dayNo: number; region: string; leg: number }
  | { phase: 'after' };

function getStatus(now: Date): Status {
  const s = startOf(trip.startDate);
  const e = startOf(trip.endDate);
  if (now < s) return { phase: 'before', days: Math.ceil((s.getTime() - now.getTime()) / MS_DAY) };
  if (now > new Date(e.getTime() + MS_DAY)) return { phase: 'after' };
  const dayNo = Math.floor((now.getTime() - s.getTime()) / MS_DAY) + 1;
  const day = trip.days.find((d) => d.dayNumber === dayNo);
  const leg = trip.legs.findIndex((l) => dayNo >= Math.min(...l.dayNumbers) && dayNo <= Math.max(...l.dayNumbers));
  return { phase: 'during', dayNo, region: day?.region ?? '', leg };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapCentered(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  const lines: string[] = [];
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return lines.length;
}

// ── template painters ─────────────────────────────────────────
function paintBone(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, now: Date) {
  ctx.fillStyle = BONE;
  ctx.fillRect(0, 0, W, H);

  // logo
  const lw = 540;
  const lh = lw * (640 / 3424);
  ctx.drawImage(logo, (W - lw) / 2, 250, lw, lh);

  // hairline
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 120, 250 + lh + 70);
  ctx.lineTo(W / 2 + 120, 250 + lh + 70);
  ctx.stroke();

  const s = getStatus(now);
  ctx.textAlign = 'center';

  if (s.phase === 'before') {
    ctx.fillStyle = BRONZE_D;
    ctx.font = '300 400px Inter';
    ctx.fillText(String(s.days), W / 2, 1060);
    ctx.fillStyle = MUTED;
    ctx.font = '500 42px Inter';
    ctx.letterSpacing = '10px';
    ctx.fillText('DAYS TO SOUTHERN AFRICA', W / 2, 1180);
    ctx.letterSpacing = '0px';
  } else if (s.phase === 'during') {
    ctx.fillStyle = BRONZE_D;
    ctx.font = '300 400px Inter';
    ctx.fillText(String(s.dayNo), W / 2, 1040);
    ctx.fillStyle = MUTED;
    ctx.font = '500 40px Inter';
    ctx.letterSpacing = '8px';
    ctx.fillText(`DAY ${s.dayNo} · ${s.region.toUpperCase()}`, W / 2, 1150);
    ctx.fillStyle = BRONZE;
    ctx.font = '500 32px Inter';
    ctx.fillText(`COUNTRY ${s.leg + 1} OF 3`, W / 2, 1215);
    ctx.letterSpacing = '0px';
  } else {
    ctx.fillStyle = BRONZE_D;
    ctx.font = '500 200px "Cormorant Garamond"';
    ctx.fillText('Rewilded', W / 2, 1060);
  }

  // tagline
  ctx.fillStyle = INK2;
  ctx.font = 'italic 400 60px "Cormorant Garamond"';
  wrapCentered(ctx, SHARE_TAGLINE, W / 2, 1420, 820, 80);

  // route
  ctx.fillStyle = BRONZE;
  ctx.font = '500 34px Inter';
  ctx.letterSpacing = '6px';
  ctx.fillText(ROUTE_LINE, W / 2, H - 200);
  ctx.letterSpacing = '0px';
}

function paintStatement(ctx: CanvasRenderingContext2D, logoWhite: HTMLImageElement, _now: Date) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, H);
  // bronze glow
  const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 900);
  g.addColorStop(0, 'rgba(166,123,78,0.22)');
  g.addColorStop(1, 'rgba(166,123,78,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const lw = 560;
  const lh = lw * (640 / 3424);
  ctx.drawImage(logoWhite, (W - lw) / 2, 440, lw, lh);

  ctx.textAlign = 'center';
  ctx.fillStyle = BONE;
  ctx.font = 'italic 400 92px "Cormorant Garamond"';
  wrapCentered(ctx, SHARE_TAGLINE, W / 2, 1020, 840, 120);

  ctx.fillStyle = '#E5D5B6';
  ctx.font = '500 34px Inter';
  ctx.letterSpacing = '8px';
  ctx.fillText('REWILD · SOUTHERN AFRICA · MARCH 2027', W / 2, H - 220);
  ctx.letterSpacing = '0px';
}

function paintPhoto(ctx: CanvasRenderingContext2D, logoWhite: HTMLImageElement, now: Date, photo: HTMLImageElement | null) {
  if (photo) {
    const scale = Math.max(W / photo.width, H / photo.height);
    const dw = photo.width * scale;
    const dh = photo.height * scale;
    ctx.drawImage(photo, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#8A6239');
    g.addColorStop(1, '#2C2822');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(247,243,236,0.75)';
    ctx.textAlign = 'center';
    ctx.font = '500 40px Inter';
    ctx.fillText('Add your photo →', W / 2, H / 2);
  }

  // top scrim
  const top = ctx.createLinearGradient(0, 0, 0, 360);
  top.addColorStop(0, 'rgba(0,0,0,0.5)');
  top.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, 360);
  // bottom scrim
  const bot = ctx.createLinearGradient(0, H * 0.45, 0, H);
  bot.addColorStop(0, 'rgba(0,0,0,0)');
  bot.addColorStop(1, 'rgba(0,0,0,0.8)');
  ctx.fillStyle = bot;
  ctx.fillRect(0, H * 0.45, W, H * 0.55);

  // top brand tag
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '500 30px Inter';
  ctx.letterSpacing = '5px';
  ctx.fillText('REWILD · SOUTHERN AFRICA 2027', W - 90, 130);
  ctx.letterSpacing = '0px';

  // bottom-left content
  const s = getStatus(now);
  ctx.textAlign = 'left';
  ctx.fillStyle = BONE;
  if (s.phase === 'before') {
    ctx.font = '300 220px Inter';
    ctx.fillText(String(s.days), 86, H - 300);
    ctx.font = '500 44px Inter';
    ctx.letterSpacing = '6px';
    ctx.fillText('DAYS TO GO', 96, H - 230);
    ctx.letterSpacing = '0px';
  } else if (s.phase === 'during') {
    ctx.font = '300 160px Inter';
    ctx.fillText(`DAY ${s.dayNo}`, 86, H - 320);
    ctx.font = '500 48px Inter';
    ctx.letterSpacing = '4px';
    ctx.fillText(s.region.toUpperCase(), 96, H - 250);
    ctx.letterSpacing = '0px';
  } else {
    ctx.font = 'italic 400 120px "Cormorant Garamond"';
    ctx.fillText('Rewilded', 86, H - 280);
  }

  // white logo bottom
  const lw = 360;
  const lh = lw * (640 / 3424);
  ctx.drawImage(logoWhite, 90, H - 180, lw, lh);
}

function paintRecap(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, _now: Date) {
  ctx.fillStyle = BONE;
  ctx.fillRect(0, 0, W, H);
  const r = computeRecap();

  const lw = 520;
  const lh = lw * (640 / 3424);
  ctx.drawImage(logo, (W - lw) / 2, 360, lw, lh);

  ctx.textAlign = 'center';
  ctx.fillStyle = BRONZE;
  ctx.font = '500 32px Inter';
  ctx.letterSpacing = '8px';
  ctx.fillText('SOUTHERN AFRICA · 2027', W / 2, 360 + lh + 86);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = INK;
  ctx.font = '500 112px "Cormorant Garamond"';
  ctx.fillText('Your REWILD', W / 2, 360 + lh + 210);

  const stats: [string, string][] = [
    [String(r.days), 'DAYS'],
    [String(r.nights), 'NIGHTS'],
    [String(r.countries), 'COUNTRIES'],
    [r.km.toLocaleString(), 'KM TRAVELLED'],
  ];
  const colX = [W * 0.29, W * 0.71];
  const rowY = [1000, 1340];
  stats.forEach((s, i) => {
    const x = colX[i % 2];
    const y = rowY[Math.floor(i / 2)];
    ctx.fillStyle = BRONZE_D;
    ctx.font = '300 120px Inter';
    ctx.fillText(s[0], x, y);
    ctx.fillStyle = MUTED;
    ctx.font = '500 30px Inter';
    ctx.letterSpacing = '4px';
    ctx.fillText(s[1], x, y + 54);
    ctx.letterSpacing = '0px';
  });

  ctx.fillStyle = INK2;
  ctx.font = 'italic 400 54px "Cormorant Garamond"';
  wrapCentered(ctx, SHARE_TAGLINE, W / 2, 1540, 820, 70);

  ctx.fillStyle = BRONZE;
  ctx.font = '500 32px Inter';
  ctx.letterSpacing = '6px';
  ctx.fillText(ROUTE_LINE, W / 2, H - 150);
  ctx.letterSpacing = '0px';
}

export type Template = 'bone' | 'photo' | 'statement' | 'recap';

export default function Share({ now, initial = 'bone' }: { now: Date; initial?: Template }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [template, setTemplate] = useState<Template>(initial);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setReady(false);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      try {
        await Promise.all([
          document.fonts.load('300 200px Inter'),
          document.fonts.load('500 44px Inter'),
          document.fonts.load('400 90px "Cormorant Garamond"'),
          document.fonts.load('500 200px "Cormorant Garamond"'),
        ]);
      } catch { /* fonts optional */ }
      const base = import.meta.env.BASE_URL;
      const [logoDark, logoWhite] = await Promise.all([
        loadImage(`${base}images/rewild-logo-dark.png`),
        loadImage(`${base}images/rewild-logo-white.png`),
      ]);
      if (cancelled) return;
      if (template === 'bone') paintBone(ctx, logoDark, now);
      else if (template === 'statement') paintStatement(ctx, logoWhite, now);
      else if (template === 'recap') paintRecap(ctx, logoDark, now);
      else paintPhoto(ctx, logoWhite, now, photo);
      setReady(true);
    })();
    return () => { cancelled = true; };
  }, [template, photo, now]);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    loadImage(URL.createObjectURL(f)).then((img) => {
      setPhoto(img);
      setTemplate('photo');
    });
  };

  const download = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement('a');
    a.download = 'rewild-story.png';
    a.href = c.toDataURL('image/png');
    a.click();
  };

  return (
    <div className="view">
      <div className="section-head">
        <p className="eyebrow">For your stories</p>
        <h2>Shareables</h2>
      </div>

      <div className="seg seg-wrap">
        <button className={`seg-btn${template === 'bone' ? ' on' : ''}`} onClick={() => setTemplate('bone')}>Classic</button>
        <button className={`seg-btn${template === 'photo' ? ' on' : ''}`} onClick={() => setTemplate('photo')}>On your photo</button>
        <button className={`seg-btn${template === 'statement' ? ' on' : ''}`} onClick={() => setTemplate('statement')}>Statement</button>
        <button className={`seg-btn${template === 'recap' ? ' on' : ''}`} onClick={() => setTemplate('recap')}>Recap</button>
      </div>

      <div className="share-preview">
        <canvas ref={canvasRef} width={W} height={H} />
      </div>

      <label className="link-btn file-btn">
        {photo ? 'Change photo' : 'Add your photo'}
        <input type="file" accept="image/*" onChange={onFile} hidden />
      </label>

      <button className="save-btn" onClick={download} disabled={!ready}>Download for your story</button>
      <p className="form-foot muted">Saves a story-sized image to your phone — post it and tag the journey.</p>
    </div>
  );
}
