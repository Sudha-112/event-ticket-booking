import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      if (isNew) await api('/auth/register', { method: 'POST', body });
      const { token, role } = await api('/auth/login', { method: 'POST', body });
      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      onLogin(role);
    } catch (err) { setError(err.message); }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-indigo-950 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 rounded-xl bg-white p-6">
        <h1 className="text-3xl font-bold">{isNew ? 'Create your account' : 'Log in to Stub'}</h1>
        <input className="input" name="email" type="email" placeholder="Email" required />
        <input className="input" name="password" type="password" placeholder="Password (6+ characters)" minLength={6} required />
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className="btn w-full">{isNew ? 'Register' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
          {isNew ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </div>
  );
}
