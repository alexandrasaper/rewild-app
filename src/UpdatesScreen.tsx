import { useEffect, useState } from 'react';
import { timeAgo, type Announcement } from './announcements';
import { getAnnouncements, addAnnouncement, isSupabaseConfigured } from './lib/api';

const KINDS: Announcement['kind'][] = ['note', 'reminder', 'schedule'];

// Expandable "add to home screen" guide. Hides itself once the app is already
// installed (running in standalone mode).
function InstallGuide() {
  const [open, setOpen] = useState(false);
  const nav = navigator as Navigator & { standalone?: boolean };
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true;
  if (standalone) return null;
  const ua = navigator.userAgent || '';
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const isAndroid = /android/i.test(ua);
  return (
    <div className={`install-card${open ? ' open' : ''}`}>
      <button className="install-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="ic-txt">
          <span className="ic-title">Add REWILD to your home screen</span>
          <span className="ic-sub">So it opens like an app. Tap for the steps.</span>
        </span>
        <span className="ic-chev">{open ? '–' : '+'}</span>
      </button>
      {open && (
        <div className="install-steps">
          {(isIOS || !isAndroid) && (
            <div className="install-os">
              <p className="install-os-t">iPhone / iPad — in Safari</p>
              <ol>
                <li>Open this page in <strong>Safari</strong> (it won't work from another browser).</li>
                <li>Tap the <strong>Share</strong> icon — the square with an arrow pointing up.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong>. The REWILD icon appears on your home screen.</li>
              </ol>
            </div>
          )}
          {(isAndroid || !isIOS) && (
            <div className="install-os">
              <p className="install-os-t">Android — in Chrome</p>
              <ol>
                <li>Open this page in <strong>Chrome</strong>.</li>
                <li>Tap the <strong>⋮</strong> menu in the top-right corner.</li>
                <li>Tap <strong>Add to Home screen</strong> (or <strong>Install app</strong>).</li>
                <li>Tap <strong>Add</strong>. The REWILD icon appears on your home screen.</li>
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Updates({ isHost }: { isHost: boolean }) {
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [kind, setKind] = useState<Announcement['kind']>('note');
  const [posting, setPosting] = useState(false);

  const load = () => getAnnouncements().then(setItems);
  useEffect(() => { load(); }, []);

  const post = async () => {
    if (!title.trim() || !body.trim()) return;
    setPosting(true);
    await addAnnouncement({ title: title.trim(), body: body.trim(), kind });
    setTitle(''); setBody(''); setKind('note');
    setPosting(false);
    load();
  };

  return (
    <div className="view">
      <div className="section-head">
        <p className="eyebrow">From Alexandra</p>
        <h2>Updates</h2>
      </div>

      <InstallGuide />

      {isHost && (
        <div className="composer">
          <p className="eyebrow">Post an update</p>
          <div className="seg">
            {KINDS.map((k) => (
              <button key={k} className={`seg-btn${kind === k ? ' on' : ''}`} onClick={() => setKind(k)}>{k}</button>
            ))}
          </div>
          <label className="field"><span>Title</span><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Tomorrow's start time has moved" /></label>
          <label className="field"><span>Message</span><textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Write your update…" /></label>
          <button className="save-btn" onClick={post} disabled={posting}>{posting ? 'Posting…' : 'Post update'}</button>
          <p className="form-foot muted">
            Host only. {isSupabaseConfigured ? 'Goes live to everyone instantly.' : 'Saved on this device until the backend is connected.'}
          </p>
        </div>
      )}

      {items === null && <p className="muted">Loading…</p>}
      {items && items.length === 0 && <p className="muted">No updates yet — check back soon.</p>}

      {items && items.map((a) => (
        <div className="ann" key={a.id}>
          <div className="ann-top">
            <span className={`ann-kind ${a.kind}`}>{a.kind}</span>
            <span className="ann-time">{timeAgo(a.postedAt)}</span>
          </div>
          <h3 className="h-card">{a.title}</h3>
          <p className="ann-body">{a.body}</p>
        </div>
      ))}
    </div>
  );
}
