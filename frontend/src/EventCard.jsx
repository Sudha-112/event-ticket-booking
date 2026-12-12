import { useState } from 'react';
import { api, when } from './api.js';

/** One event, drawn as a ticket with a tear-off stub. */
export default function EventCard({ event, isAdmin, run, edit }) {
  const [tickets, setTickets] = useState(1);
  const [extra, setExtra] = useState(10);
  const soldOut = event.seats === 0;
  const started = new Date(event.date) <= new Date();
  const post = (path, body) => () => api(`/events/${event.id}/${path}`, { method: 'POST', body });

  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-white sm:flex-row">
      <div className="flex-1 p-4">
        <h2 className="text-xl font-bold">{event.name}</h2>
        <p>{event.venue}</p>
        <p>{when(event.date)}</p>
        <p className="text-sm text-slate-600">{event.category}, code {event.code}</p>
        {isAdmin && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button className="link" onClick={() => edit(event)}>Edit</button>
            <button className="link" onClick={() => window.confirm(`Delete ${event.name}?`) &&
              run(() => api(`/events/${event.id}`, { method: 'DELETE' }), 'Event deleted')}>Delete</button>
            <input aria-label="Seats to add" className="input !w-20" type="number" min="1" value={extra} onChange={(e) => setExtra(e.target.value)} />
            <button className="link" onClick={() => run(post('add-seats', { seats: Number(extra) }), 'Seats added')}>Add seats</button>
          </div>
        )}
      </div>
      <div className="space-y-2 border-t-4 border-dashed border-slate-100 bg-amber-300 p-4 sm:w-40 sm:border-l-4 sm:border-t-0">
        <p className="text-2xl font-bold">₹{event.price}</p>
        <p className="text-sm">{soldOut ? 'Sold out' : `${event.seats} seats left`}</p>
        <input aria-label="Number of tickets" className="input" type="number" min="1" max={event.seats} value={tickets} onChange={(e) => setTickets(e.target.value)} />
        <button className="btn w-full" disabled={soldOut || started}
          onClick={() => run(post('book', { tickets: Number(tickets) }), 'Tickets booked')}>Book</button>
      </div>
    </article>
  );
}
