import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Auth from './Auth.jsx';
import Events from './Events.jsx';
import Bookings from './Bookings.jsx';
import './index.css';

function App() {
  const [role, setRole] = useState(localStorage.getItem('role'));
  const [page, setPage] = useState('events');
  const logout = () => { localStorage.clear(); setRole(null); setPage('events'); };
  if (!role) return <Auth onLogin={setRole} />;

  return (
    <>
      <header className="flex flex-wrap items-center gap-4 bg-indigo-950 px-4 py-3 text-white">
        <strong className="mr-auto text-2xl">Stub</strong>
        <button onClick={() => setPage('events')} className={page === 'events' ? 'text-amber-300' : ''}>Events</button>
        <button onClick={() => setPage('bookings')} className={page === 'bookings' ? 'text-amber-300' : ''}>My Bookings</button>
        <button onClick={logout}>Log out</button>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        {page === 'events' ? <Events isAdmin={role === 'admin'} /> : <Bookings />}
      </main>
    </>
  );
}
createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
