import { useState } from 'react';
import { supabase } from './lib/supabaseClient';

// Passwordless sign-in using a 6-digit code (not a magic link), so it works
// inside an installed home-screen app — the whole flow stays in the app, with
// nothing that bounces out to the browser.
export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const sendCode = async () => {
    const e = email.trim();
    if (!e || !e.includes('@')) {
      setErr('Please enter the email you were invited with.');
      return;
    }
    setBusy(true);
    setErr('');
    const { error } = await supabase!.auth.signInWithOtp({ email: e, options: { shouldCreateUser: true } });
    setBusy(false);
    if (error) {
      // The allowlist trigger blocks emails that aren't on the guest list; Supabase
      // surfaces that as a generic "Database error saving new user" / signups-not-allowed.
      const notInvited = /database error|saving new user|signups? not allowed|not_on_guest_list|not allowed/i.test(error.message);
      setErr(notInvited
        ? 'This email isn\u2019t on the guest list. Please use the exact email you were invited with, or contact Alexandra.'
        : error.message);
    } else setStep('code');
  };

  const verify = async () => {
    const token = code.trim();
    if (token.length < 6) {
      setErr('Enter the 6-digit code from your email.');
      return;
    }
    setBusy(true);
    setErr('');
    const { error } = await supabase!.auth.verifyOtp({ email: email.trim(), token, type: 'email' });
    setBusy(false);
    if (error) setErr('That code didn\u2019t work — check it, or send a new one.');
    // On success, the app's auth listener swaps this screen for the app.
  };

  return (
    <div className="auth">
      <img className="auth-logo" src={`${import.meta.env.BASE_URL}images/rewild-logo-dark.png`} alt="REWILD" />
      <div className="auth-sub">SOUTHERN AFRICA · MARCH 2027</div>

      {step === 'email' ? (
        <div className="auth-card">
          <h2 className="auth-h">Welcome</h2>
          <p className="auth-p">Enter the email you were invited with and we'll send you a 6-digit code.</p>
          <input
            className="auth-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') sendCode(); }}
          />
          {err && <p className="auth-err">{err}</p>}
          <button className="auth-btn" onClick={sendCode} disabled={busy}>{busy ? 'Sending…' : 'Email me a code'}</button>
        </div>
      ) : (
        <div className="auth-card">
          <h2 className="auth-h">Enter your code</h2>
          <p className="auth-p">We emailed a 6-digit code to <strong>{email.trim()}</strong>. Type it in below — no need to leave the app.</p>
          <input
            className="auth-input auth-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="123456"
            value={code}
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') verify(); }}
          />
          {err && <p className="auth-err">{err}</p>}
          <button className="auth-btn" onClick={verify} disabled={busy}>{busy ? 'Signing you in…' : 'Sign in'}</button>
          <button className="auth-link" onClick={() => { setStep('email'); setCode(''); setErr(''); }}>Use a different email, or resend</button>
        </div>
      )}
    </div>
  );
}
