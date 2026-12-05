import { useEffect, useState } from 'react';
import { timeAgo, type Announcement } from './announcements';
import { getAnnouncements, addAnnouncement, isSupabaseConfigured } from './lib/api';

const KINDS: Announcement['kind'][] = ['note', 'reminder', 'schedule'];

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
