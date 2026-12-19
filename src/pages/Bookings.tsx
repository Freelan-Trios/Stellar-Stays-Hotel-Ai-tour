import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BOOKINGS, type Booking, type BookingStatus } from '../data/bookings';
import { ROOMS, ROOM_BY_ID } from '../data/rooms';
import { toast } from '../lib/toast';

const STATUS_STYLE: Record<BookingStatus, string> = {
  Confirmed: 'bg-emerald-400/15 text-emerald-600 dark:text-emerald-300 border-emerald-400/30',
  'Pre-flight': 'bg-amber-400/15 text-amber-700 dark:text-amber-300 border-amber-400/30',
  'In orbit': 'bg-cyan-400/15 text-cyan-700 dark:text-cyan-300 border-cyan-400/30',
  Pending: 'bg-violet-400/15 text-violet-700 dark:text-violet-300 border-violet-400/30',
};
const LAUNCH_FEE = 1200;
const empty = { guestName: '', email: '', launchDate: '', roomId: '', nights: '3', requests: '' };

const field = 'mt-1.5 h-11 w-full rounded-xl border border-[var(--glass-b)] bg-[var(--glass)] px-3.5 text-sm outline-none transition focus:border-[var(--cyan)]';

export default function Bookings() {
  const [rows, setRows] = useState<Booking[]>(BOOKINGS);
  const [form, setForm] = useState(empty);
  const [composing, setComposing] = useState(false);
  const firstField = useRef<HTMLInputElement>(null);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const room = form.roomId ? ROOM_BY_ID[form.roomId] : null;
  const nights = Number(form.nights) || 0;
  const total = room ? room.pricePerNight * nights + LAUNCH_FEE : 0;

  function startNew() {
    setComposing(true);
    setForm(empty);
    setTimeout(() => firstField.current?.focus({ preventScroll: true }), 50);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.guestName || !form.email || !form.launchDate || !room) { toast('Fill in guest, email, launch date and suite', 'error'); return; }
    setRows((r) => [{ id: `SS-${Date.now().toString(36).toUpperCase().slice(-6)}`, guest: form.guestName, roomId: room.id, launchDate: form.launchDate, nights, status: 'Pending', port: 'Kourou' }, ...r]);
    toast(`Booking saved for ${form.guestName} (demo)`, 'success');
    setForm(empty);
    setComposing(false);
  }

  return (
    <div className="mx-auto mb-32 mt-7 w-[min(1240px,calc(100%-28px))]">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[40px] font-bold tracking-tight">Bookings</h1>
          <p className="mt-1.5 text-[var(--muted)]">{rows.length} guests manifest · next launch window in 3 days</p>
        </div>
        <button
          type="button"
          data-tour="new-booking-btn"
          data-undo='[data-tour-close="booking-form"]'
          onClick={startNew}
          className="grad-btn h-12 rounded-2xl px-6 text-sm font-semibold"
        >
          + New booking
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
        <div data-tour="bookings-table" className="glass overflow-hidden rounded-3xl">
          <div className="max-h-[640px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-[var(--glass-strong)] text-xs uppercase tracking-wider text-[var(--muted)] backdrop-blur">
                <tr>{['Booking', 'Guest', 'Suite', 'Launch', 'Nights', 'Status'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {rows.map((b) => (
                    <motion.tr key={b.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="border-t border-[var(--glass-b)] hover:bg-[var(--glass)]">
                      <td className="px-4 py-3 font-mono text-xs text-[var(--muted)]">{b.id}</td>
                      <td className="px-4 py-3 font-medium">{b.guest}</td>
                      <td className="px-4 py-3">{ROOM_BY_ID[b.roomId]?.name}</td>
                      <td className="px-4 py-3 text-[var(--muted)]">{b.launchDate} · {b.port}</td>
                      <td className="px-4 py-3">{b.nights}</td>
                      <td className="px-4 py-3"><span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLE[b.status]}`}>{b.status}</span></td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          <form data-tour="booking-form" onSubmit={submit} className={`glass rounded-3xl p-5 transition-shadow ${composing ? 'shadow-[0_0_0_2px_var(--cyan),0_0_40px_rgba(34,211,238,.25)]' : ''}`}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Guest details</h2>
              <button type="button" data-tour-close="booking-form" onClick={() => { setForm(empty); setComposing(false); }} className="text-xs text-[var(--muted)] hover:text-[var(--text)]">Clear</button>
            </div>
            <label className="block text-xs font-medium text-[var(--muted)]">Guest name
              <input ref={firstField} name="guestName" value={form.guestName} onChange={set('guestName')} className={field} placeholder="e.g. Commander Ava Reyes" />
            </label>
            <label className="mt-3 block text-xs font-medium text-[var(--muted)]">Email
              <input name="email" type="email" value={form.email} onChange={set('email')} className={field} placeholder="name@example.com" />
            </label>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block text-xs font-medium text-[var(--muted)]">Launch date
                <input name="launchDate" type="date" value={form.launchDate} onChange={set('launchDate')} className={field} />
              </label>
              <label className="block text-xs font-medium text-[var(--muted)]">Nights
                <select name="nights" value={form.nights} onChange={set('nights')} className={field}>
                  {[2, 3, 4, 5, 7].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            </div>
            <label className="mt-3 block text-xs font-medium text-[var(--muted)]">Suite
              <select name="roomId" value={form.roomId} onChange={set('roomId')} className={field}>
                <option value="">Choose a suite…</option>
                {ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name} — ${r.pricePerNight.toLocaleString()}</option>)}
              </select>
            </label>
            <label className="mt-3 block text-xs font-medium text-[var(--muted)]">Special requests
              <textarea name="requests" value={form.requests} onChange={set('requests')} rows={2} className={`${field} h-auto py-2.5`} placeholder="Dietary needs, zero-G experience…" />
            </label>
          </form>

          <div data-tour="summary-panel" className="glass rounded-3xl p-5">
            <h2 className="text-xl font-semibold">Summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-[var(--muted)]">Guest</dt><dd className="font-medium">{form.guestName || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--muted)]">Suite</dt><dd className="font-medium">{room?.name ?? '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--muted)]">Launch</dt><dd className="font-medium">{form.launchDate || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--muted)]">{nights} nights</dt><dd>{room ? `$${(room.pricePerNight * nights).toLocaleString()}` : '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--muted)]">Launch fee</dt><dd>${LAUNCH_FEE.toLocaleString()}</dd></div>
            </dl>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--glass-b)] pt-4">
              <div className="font-display text-2xl font-bold">{room ? `$${total.toLocaleString()}` : '$0'}</div>
              <button type="button" onClick={(e) => submit(e as unknown as FormEvent)} className="grad-btn h-11 rounded-2xl px-5 text-sm font-semibold">Confirm booking</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
