import { lazy, Suspense, useState } from 'react';
import { ACTIVITY, DOCKINGS, KPIS, REVENUE, type Kpi } from '../data/dashboard';

const OrbitGlobe = lazy(() => import('../three/OrbitGlobe'));

function Spark({ data, color }: { data: number[]; color: string }) {
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 26}`).join(' ');
  return (
    <svg viewBox="0 0 100 32" className="h-10 w-full" preserveAspectRatio="none" aria-hidden>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function KpiTile({ k, color, tour }: { k: Kpi; color: string; tour?: string }) {
  return (
    <div data-tour={tour} className="kpi-tile glass group relative rounded-3xl p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{k.label}</div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-display text-4xl font-bold">{k.value}</span>
        <span className={`text-xs font-semibold ${k.delta >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>▲ {k.delta}{k.id === 'satisfaction' || k.id === 'arrivals' ? '' : '%'}</span>
      </div>
      <Spark data={k.spark} color={color} />
      <div className="kpi-tip glass-strong pointer-events-none absolute -bottom-3 left-5 z-10 translate-y-full rounded-xl px-3 py-2 text-xs opacity-0 transition-opacity group-hover:opacity-100">
        {k.detail}
      </div>
    </div>
  );
}

function RevenueChart() {
  const [hover, setHover] = useState<string | null>(null);
  const max = Math.max(...REVENUE.map((r) => r.value));
  return (
    <div className="flex h-[200px] items-end gap-2 pt-6">
      {REVENUE.map((r) => (
        <div
          key={r.month}
          data-bar={r.month}
          onMouseEnter={() => setHover(r.month)}
          onMouseLeave={() => setHover(null)}
          className="chart-bar group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5"
        >
          <div className={`bar-tip glass-strong absolute -top-1 whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-semibold transition-opacity ${hover === r.month ? 'opacity-100' : 'opacity-0'}`}>
            ${r.value.toFixed(2)}M
          </div>
          <div
            className="bar-fill w-full rounded-t-lg transition-all duration-300"
            style={{ height: `${(r.value / max) * 78}%`, background: 'linear-gradient(180deg,#22d3ee,#7c3aed)', opacity: hover && hover !== r.month ? 0.45 : 0.9 }}
          />
          <div className="text-[10px] text-[var(--muted)]">{r.month}</div>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="mx-auto mb-32 mt-7 w-[min(1240px,calc(100%-28px))]">
      <div className="mb-6">
        <h1 className="text-[40px] font-bold tracking-tight">Station Operations</h1>
        <p className="mt-1.5 text-[var(--muted)]">Live overview of Stellar Stays Orbital One · orbit 41,206</p>
      </div>
      <div className="grid auto-rows-[minmax(150px,auto)] grid-cols-1 gap-[18px] md:grid-cols-4">
        <KpiTile k={KPIS[0]} color="#8b5cf6" tour="kpi-occupancy" />
        <KpiTile k={KPIS[1]} color="#22d3ee" tour="kpi-arrivals" />
        <div data-tour="orbit-tracker" className="glass relative overflow-hidden rounded-3xl md:col-span-2 md:row-span-2">
          <div className="absolute left-5 top-5 z-10">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Orbit tracker</div>
            <div className="mt-1 font-display text-2xl font-bold">412 km · 7.66 km/s</div>
            <div className="text-xs text-[var(--muted)]">Next sunrise in 11 min</div>
          </div>
          <div className="h-full min-h-[320px]">
            <Suspense fallback={<div className="grid h-full place-items-center text-sm text-[var(--muted)]">Loading globe…</div>}>
              <OrbitGlobe />
            </Suspense>
          </div>
        </div>
        <KpiTile k={KPIS[2]} color="#f59e0b" />
        <KpiTile k={KPIS[3]} color="#10b981" />
        <div data-tour="revenue-chart" className="glass rounded-3xl p-5 md:col-span-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Revenue by month · $M</div>
          <RevenueChart />
        </div>
        <div data-tour="docking-schedule" className="glass rounded-3xl p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Docking schedule</div>
          <ul className="mt-3 space-y-3 text-sm">
            {DOCKINGS.map((d) => (
              <li key={d.time + d.craft} className="flex items-center gap-3">
                <span className="font-mono text-xs text-[var(--cyan)]">{d.time}</span>
                <div className="min-w-0 flex-1"><div className="truncate font-medium">{d.craft}</div><div className="text-xs text-[var(--muted)]">{d.port} · {d.guests} guests</div></div>
                <span className="text-[11px] text-[var(--muted)]">{d.status}</span>
              </li>
            ))}
          </ul>
        </div>
        <div data-tour="activity-feed" className="glass rounded-3xl p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Activity</div>
          <ul className="mt-3 space-y-3 text-sm">
            {ACTIVITY.map((a) => (
              <li key={a.text} className="flex gap-2.5"><span aria-hidden>{a.icon}</span><div><div className="leading-snug">{a.text}</div><div className="text-xs text-[var(--muted)]">{a.at}</div></div></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
