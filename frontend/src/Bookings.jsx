import { useEffect, useState } from 'react';
import { api, when } from './api.js';

export default function Bookings() {
  const [bookings, setBookings] = useState(null);
  const [message, setMessage] = useState('');
  const load = () => api('/bookings/me').then(setBookings, (e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  async function cancel(id) {
    try { await api(`/bookings/${id}/cancel`, { method: 'POST' }); setMessage('Booking cancelled'); await load(); }
    catch (e) { setMessage(e.message); }
  }
  return (
    <>
      <h1 className="mb-3 text-2xl font-bold">My Bookings</h1>
      <p role="status" className="mb-3">{message}</p>
      {bookings?.length === 0 && <p>No bookings yet. Pick an event to book your first ticket.</p>}
      <ul className="space-y-3">
        {bookings?.map((b) => (
          <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4">
            <div>
              <h2 className="font-bold">{b.eventName ?? 'Event removed'}</h2>
              {b.eventDate && <p>{when(b.eventDate)}</p>}
              <p>{b.tickets} ticket(s), ₹{b.total}, {b.status}</p>
              <p className="text-sm text-slate-600">Booked on {when(b.bookedAt)}</p>
            </div>
            {b.status === 'confirmed' && new Date(b.eventDate) > new Date() &&
              <button className="btn" onClick={() => cancel(b.id)}>Cancel</button>}
          </li>
        ))}
      </ul>
    </>
  );
}
