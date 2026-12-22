import { useState } from 'react';
import { supabase } from './lib/supabaseClient';

// Passwordless sign-in: the guest enters her email and gets a one-tap magic link.
export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const send = async () => {
    const e = email.trim();
    if (!e || !e.includes('@')) {
      setErr('Please enter the email you were invited with.');
      return;
    }
    setBusy(true);
    setErr('');
    const { error } = await supabase!.auth.signInWithOtp({
      email: e,
      options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL },
    });
    setBusy(false);
    if (error) setErr(error.message);
    else setSent(true);
  };

  return (
    <div className="auth">
      <img className="auth-logo" src={`${import.meta.env.BASE_URL}images/rewild-logo-dark.png`} alt="REWILD" />
      <div className="auth-sub">SOUTHERN AFRICA · MARCH 2027</div>

      {sent ? (
        <div className="auth-card">
          <h2 className="auth-h">Check your email</h2>
          <p className="auth-p">
            A sign-in link is on its way to <strong>{email.trim()}</strong>. Open it on this device and
            you're in — no password. You can close this page.
          </p>
          <button className="auth-link" onClick={() => { setSent(false); setErr(''); }}>Use a different email</button>
        </div>
      ) : (
        <div className="auth-card">
          <h2 className="auth-h">Welcome</h2>
          <p className="auth-p">
            Enter the email you were invited with and we'll send a one-tap sign-in link.
          </p>
          <input
            className="auth-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
          />
          {err && <p className="auth-err">{err}</p>}
          <button className="auth-btn" onClick={send} disabled={busy}>{busy ? 'Sending…' : 'Send my sign-in link'}</button>
        </div>
      )}
    </div>
  );
}
