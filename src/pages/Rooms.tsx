import { lazy, Suspense, useCallback, useMemo, useState, type MouseEvent } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { ROOMS, ROOM_BY_ID, type Room } from '../data/rooms';
import { CHIPS, filterRooms, type ChipSlug, type RoomSort } from './rooms/filterRooms';
import { Drawer } from '../components/Drawer';
import { RoomThumb } from '../components/RoomThumb';
import { useMotionPref } from '../lib/motion';
import { toast } from '../lib/toast';

const RoomPreview = lazy(() => import('../three/RoomPreview'));

function RoomCard({ room, onOpen, motionOn }: { room: Room; onOpen(): void; motionOn: boolean }) {
  function tilt(e: MouseEvent<HTMLButtonElement>) {
    if (!motionOn) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-py * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * 10).toFixed(2)}deg`);
    el.style.setProperty('--ty', '-6px');
  }
  function reset(e: MouseEvent<HTMLButtonElement>) {
    for (const v of ['--rx', '--ry', '--ty']) e.currentTarget.style.removeProperty(v);
  }
  return (
    <button
      type="button"
      data-room-id={room.id}
      data-undo='[data-tour-close="room-drawer"]'
      onClick={onOpen}
      onMouseMove={tilt}
      onMouseLeave={reset}
      className="tilt-card group w-full overflow-hidden rounded-[22px] border border-[var(--glass-b)] bg-[var(--card)] text-left"
    >
      <RoomThumb room={room} />
      <div className="px-[18px] pb-[18px] pt-4">
        <h3 className="text-lg font-semibold">{room.name}</h3>
        <div className="mt-1 text-[13px] text-[var(--muted)]">Ring {room.ring} · {room.guests} guests · {room.view} view</div>
        <div className="mt-3.5 flex items-center justify-between">
          <div className="font-display text-xl font-bold">${room.pricePerNight.toLocaleString()} <small className="font-sans text-xs font-medium text-[var(--muted)]">/ night</small></div>
          <span className="rounded-full border border-cyan-400/30 bg-cyan-400/15 px-2.5 py-1 text-[11px] text-cyan-600 dark:text-cyan-300">
            {room.categories[0] === 'zero-g' ? 'Zero-G' : room.categories[0] === 'family' ? 'Family' : 'Panoramic'}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function Rooms() {
  const { motionEnabled } = useMotionPref();
  const [search, setSearch] = useState('');
  const [chip, setChip] = useState<ChipSlug>('all');
  const [sort, setSort] = useState<RoomSort>('earth');
  const [openId, setOpenId] = useState<string | null>(null);
  const rooms = useMemo(() => filterRooms(ROOMS, { search, chip, sort }), [search, chip, sort]);
  const open = openId ? ROOM_BY_ID[openId] : null;
  const close = useCallback(() => setOpenId(null), []);

  return (
    <div className="mx-auto mb-32 mt-7 w-[min(1240px,calc(100%-28px))]">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-[40px] font-bold tracking-tight">Orbital Suites</h1>
          <p className="mt-1.5 text-[var(--muted)]">{ROOMS.length} rooms across 3 rings · 412 km above Earth</p>
        </div>
        <div className="text-sm text-[var(--muted)]">{rooms.length} matching</div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label data-tour="search" className="glass flex h-[46px] w-[300px] items-center gap-2.5 rounded-[14px] px-4 text-sm">
          <span aria-hidden className="text-[var(--muted)]">⌕</span>
          <input
            data-tour-input="room-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suites, amenities…"
            aria-label="Search suites"
            className="w-full bg-transparent outline-none placeholder:text-[var(--muted)]"
          />
        </label>
        <div data-tour="filter-chips" role="group" aria-label="Filter suites" className="glass flex gap-1.5 rounded-2xl p-1.5">
          <LayoutGroup id="chips">
            {CHIPS.map((c) => (
              <button
                key={c.slug}
                type="button"
                data-chip={c.slug}
                data-undo={`[data-chip="${chip}"]`}
                aria-pressed={chip === c.slug}
                onClick={() => setChip(c.slug)}
                className={`relative h-9 rounded-[11px] px-3.5 text-[13px] font-medium transition-colors ${chip === c.slug ? 'text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
              >
                {chip === c.slug && <motion.span layoutId="chip-pill" className="chip-on absolute inset-0 rounded-[11px]" transition={{ type: 'spring', stiffness: 500, damping: 34 }} />}
                <span className="relative">{c.label}</span>
              </button>
            ))}
          </LayoutGroup>
        </div>
        <label data-tour="sort" className="glass flex h-[46px] items-center gap-2 rounded-[14px] px-4 text-sm">
          <span className="text-[var(--muted)]">Sort</span>
          <select data-tour-input="room-sort" value={sort} onChange={(e) => setSort(e.target.value as RoomSort)} className="bg-transparent outline-none">
            <option value="earth">Earth view first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>

      <motion.div data-tour="room-grid" layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((r) => (
          <motion.div key={r.id} layout={motionEnabled} initial={false} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
            <RoomCard room={r} onOpen={() => setOpenId(r.id)} motionOn={motionEnabled} />
          </motion.div>
        ))}
        {!rooms.length && <div className="glass col-span-full rounded-3xl p-10 text-center text-[var(--muted)]">No suites match. Try another ring or search.</div>}
      </motion.div>

      <Drawer open={!!open} onClose={close} title={open?.name ?? ''} dataTour="room-drawer">
        {open && (
          <div className="space-y-5">
            <div data-tour-preview className="relative h-[280px] overflow-hidden rounded-3xl border border-[var(--glass-b)] bg-gradient-to-b from-indigo-950 to-slate-950">
              <Suspense fallback={<div className="grid h-full place-items-center text-sm text-white/60">Loading 3D preview…</div>}>
                <RoomPreview palette={open.palette} />
              </Suspense>
              <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/40 px-3 py-1 text-[11px] text-white/80">Drag to look around</div>
            </div>
            <p className="text-[var(--muted)]">{open.blurb}</p>
            <div className="grid grid-cols-3 gap-3 text-sm">
              {[['Ring', open.ring], ['Guests', String(open.guests)], ['View', open.view]].map(([k, v]) => (
                <div key={k} className="glass rounded-2xl p-3"><div className="text-xs text-[var(--muted)]">{k}</div><div className="font-semibold">{v}</div></div>
              ))}
            </div>
            <ul className="space-y-2 text-sm">{open.amenities.map((a) => <li key={a} className="flex gap-2"><span className="text-[var(--cyan)]">✦</span>{a}</li>)}</ul>
            <div className="flex items-center justify-between border-t border-[var(--glass-b)] pt-4">
              <div className="font-display text-2xl font-bold">${open.pricePerNight.toLocaleString()} <small className="font-sans text-xs text-[var(--muted)]">/ night</small></div>
              <button type="button" className="grad-btn h-12 rounded-2xl px-6 font-semibold" onClick={() => toast(`${open.name} held for 15 minutes (demo)`, 'success')}>Reserve</button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
