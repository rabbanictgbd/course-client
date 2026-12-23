'use client';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from './AuthProvider';
import { ErrorMessage } from './States';

// Only allow paths inside our own site, so "?next=" cannot send users elsewhere.
const safePath = (path) => (path && /^\/(?![/\\])/.test(path) ? path : '/dashboard');

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const router = useRouter();
  const next = safePath(useSearchParams().get('next'));
  const { setUser } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(path, body) {
    setBusy(true);
    setError('');
    try {
      const { user } = await api(path, { method: 'POST', body });
      setUser(user);
      router.replace(next); // back to the page the user wanted
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    send(`/auth/${mode}`, Object.fromEntries(new FormData(event.target)));
  }

  function setupGoogle() {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: ({ credential }) => send('/auth/google', { credential }),
    });
    window.google.accounts.id.renderButton(document.getElementById('google-button'), { width: 280 });
  }

  return (
    <div className="card narrow">
      <h1>{isRegister ? 'Create account' : 'Log in'}</h1>
      <form onSubmit={handleSubmit}>
        {isRegister && (
          <label>
            Name
            <input name="name" required minLength={2} maxLength={60} />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" required minLength={isRegister ? 8 : 1} maxLength={72} />
        </label>
        {isRegister && (
          <label>
            I am a
            <select name="role">
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
            </select>
          </label>
        )}
        <button disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}</button>
      </form>
      <ErrorMessage message={error} />
      {/* onReady runs on every visit to this page, not only the first script load */}
      <Script src="https://accounts.google.com/gsi/client" onReady={setupGoogle} />
      <div id="google-button" />
      <p>
        {isRegister ? 'Already registered? ' : 'New here? '}
        <Link href={`${isRegister ? '/login' : '/register'}?next=${encodeURIComponent(next)}`}>
          {isRegister ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </div>
  );
}
