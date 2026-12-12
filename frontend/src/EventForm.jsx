import { api } from './api.js';

const FIELDS = [['code', 'Event code'], ['name', 'Name'], ['venue', 'Venue'], ['category', 'Category'],
  ['date', 'Date and time', 'datetime-local'], ['price', 'Ticket price', 'number'], ['seats', 'Seats', 'number']];

/** Converts a stored UTC date to the local value a datetime input expects. */
const toLocal = (iso) => iso && new Date(new Date(iso) - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function EventForm({ event, run, close }) {
  async function save(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const body = { ...data, date: new Date(data.date).toISOString(), price: Number(data.price), seats: Number(data.seats) };
    const action = () => api(event.id ? `/events/${event.id}` : '/events', { method: event.id ? 'PUT' : 'POST', body });
    if (await run(action, 'Event saved')) close();
  }
  return (
    <form onSubmit={save} className="mb-4 grid gap-2 rounded-xl bg-white p-4 sm:grid-cols-2">
      {FIELDS.map(([name, label, type = 'text']) => (
        <label key={name} className="text-sm">{label}
          <input className="input" name={name} type={type} required min="0" step={name === 'price' ? '0.01' : undefined}
            defaultValue={name === 'date' ? toLocal(event.date) : event[name]} />
        </label>
      ))}
      <div className="flex items-end gap-3"><button className="btn">Save event</button><button type="button" className="link" onClick={close}>Close</button></div>
    </form>
  );
}
