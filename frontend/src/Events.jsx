import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import EventCard from './EventCard.jsx';
import EventForm from './EventForm.jsx';

const FILTERS = [['name', 'Name'], ['venue', 'Venue'], ['category', 'Category'], ['from', 'From date', 'date'],
  ['to', 'To date', 'date'], ['minPrice', 'Min price', 'number'], ['maxPrice', 'Max price', 'number']];

export default function Events({ isAdmin }) {
  const [events, setEvents] = useState(null);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(() => api(`/events/search?${query}`).then(setEvents, (e) => setMessage(e.message)), [query]);
  useEffect(() => { load(); }, [load]);

  /** Runs an action, shows the outcome and refreshes the list. */
  async function run(action, success) {
    try { await action(); setMessage(success); await load(); return true; }
    catch (e) { setMessage(e.message); return false; }
  }
  const search = (e) => { e.preventDefault(); setQuery(new URLSearchParams(new FormData(e.target)).toString()); };

  return (
    <>
      <form onSubmit={search} onReset={() => setQuery('')} className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
        {FILTERS.map(([name, label, type = 'text']) => (
          <label key={name} className="text-sm">{label}<input className="input" name={name} type={type} /></label>
        ))}
        <div className="flex items-end gap-3"><button className="btn">Search</button><button type="reset" className="link">Clear</button></div>
      </form>
      {isAdmin && (editing
        ? <EventForm key={editing.id ?? 'new'} event={editing} run={run} close={() => setEditing(null)} />
        : <button className="btn mb-4" onClick={() => setEditing({})}>Add event</button>)}
      <p role="status" className="mb-3 font-medium">{message}</p>
      {events?.length === 0 && <p>No upcoming events match. Clear the filters to see everything.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {events?.map((event) => <EventCard key={event.id} event={event} isAdmin={isAdmin} run={run} edit={setEditing} />)}
      </div>
    </>
  );
}
