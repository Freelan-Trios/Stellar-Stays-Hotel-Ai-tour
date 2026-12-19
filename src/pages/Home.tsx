import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ROOMS } from '../data/rooms';
import { RoomThumb } from '../components/RoomThumb';

const StationScene = lazy(() => import('../three/StationScene'));

const AMENITIES = [
  { t: 'Observatory Deck', d: '360° dome with sixteen sunrises a day.', big: true, grad: 'from-violet-500/35 to-cyan-400/10' },
  { t: 'Zero-G Spa', d: 'Float-therapy pods and weightless massage.' },
  { t: 'Earth-view Dining', d: 'A chef’s orbit menu, grown in our hydro-garden.' },
  { t: 'Spacewalk Lessons', d: 'Tethered EVA sessions with certified crew.' },
  { t: 'Hydro-garden', d: 'Stroll through 400 m² of floating greenery.' },
  { t: 'Launch from 5 spaceports', d: 'Kourou, Cape Canaveral, Baikonur, Sriharikota and Tanegashima.', wide: true },
];

export default function Home() {
  const featured = [ROOMS[0], ROOMS[5], ROOMS[10]];
  return (
    <div>
      <section data-tour="hero" className="home-hero relative overflow-hidden">
        <div className="hero-canvas pointer-events-none absolute inset-0 lg:pointer-events-auto">
          <Suspense fallback={null}>
            <StationScene />
          </Suspense>
        </div>
        <div className="relative mx-auto flex min-h-[calc(100vh-90px)] w-[min(1240px,calc(100%-28px))] items-center">
          <div className="relative z-10 max-w-[560px] py-16">
            <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-400/15 px-3 py-1 text-xs text-cyan-600 dark:text-cyan-300">Now docking · Season 2087</span>
            <h1 className="mt-5 text-[clamp(48px,7vw,84px)] font-bold leading-[.95] tracking-[-.04em]">
              Sleep<br />above the<br /><span className="grad-text">atmosphere.</span>
            </h1>
            <p className="my-7 max-w-[470px] text-lg leading-relaxed text-[var(--muted)]">
              Orbital suites with floor-to-ceiling Earth views, zero-G spas and a sunrise every 90 minutes.
            </p>
            <div className="pointer-events-auto flex gap-3">
              <Link to="/rooms" className="grad-btn flex h-[52px] items-center rounded-2xl px-6 font-semibold">Explore suites →</Link>
              <Link to="/bookings" className="glass flex h-[52px] items-center rounded-2xl px-6 font-semibold">Plan a stay</Link>
            </div>
            <div className="mt-14 text-xs uppercase tracking-[.2em] text-[var(--muted)]">↓ Scroll to approach the station</div>
          </div>
        </div>
      </section>

      <section data-tour="featured-suites" className="mx-auto mt-10 w-[min(1240px,calc(100%-28px))]">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-3xl font-bold">Featured suites</h2>
          <Link to="/rooms" className="text-sm text-[var(--cyan)]">All 24 suites →</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {featured.map((r, i) => (
            <Link key={r.id} to="/rooms" data-feature={i} className="tilt-card block overflow-hidden rounded-[22px] border border-[var(--glass-b)] bg-[var(--card)]">
              <RoomThumb room={r} height={200} />
              <div className="p-5">
                <h3 className="text-lg font-semibold">{r.name}</h3>
                <div className="mt-1 text-sm text-[var(--muted)]">From ${r.pricePerNight.toLocaleString()} / night · Ring {r.ring}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section data-tour="amenities" className="mx-auto mt-16 grid w-[min(1240px,calc(100%-28px))] auto-rows-[170px] gap-[18px] md:grid-cols-[2fr_1fr_1fr]">
        {AMENITIES.map((a) => (
          <div key={a.t} className={`glass relative overflow-hidden rounded-3xl p-6 ${a.big ? 'md:row-span-2' : ''} ${a.wide ? 'md:col-span-3' : ''}`}>
            {a.grad && <div className={`absolute inset-0 bg-gradient-to-br ${a.grad}`} />}
            <div className="relative">
              <h3 className="text-xl font-semibold">{a.t}</h3>
              <p className="mt-1.5 text-sm text-[var(--muted)]">{a.d}</p>
            </div>
            {a.big && <div className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full" style={{ background: 'radial-gradient(circle at 30% 30%,#93c5fd,#1d4ed8 50%,#0b1033)', boxShadow: '0 0 80px rgba(56,189,248,.5)' }} />}
          </div>
        ))}
      </section>

      <section className="mx-auto mb-32 mt-16 w-[min(1240px,calc(100%-28px))]">
        <div data-tour="cta-book" className="glass relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[32px] p-10 md:flex-row md:items-center">
          <div className="absolute inset-0 bg-gradient-to-r from-violet-600/25 via-transparent to-cyan-400/20" />
          <div className="relative">
            <h2 className="text-4xl font-bold">Your window seat is waiting.</h2>
            <p className="mt-2 text-[var(--muted)]">Next launch window opens in 3 days. Seats are limited to 48 guests.</p>
          </div>
          <Link to="/bookings" className="cta-btn grad-btn relative flex h-14 items-center rounded-2xl px-8 text-base font-semibold transition-transform">Reserve your suite →</Link>
        </div>
      </section>
    </div>
  );
}
