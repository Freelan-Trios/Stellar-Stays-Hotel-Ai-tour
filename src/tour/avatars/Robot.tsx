import { Arm, type ArmStyle } from './Arm';
import type { FigureProps } from './figure';

export function Robot({ uid, main, other, eyesClosed, mouth, animate }: FigureProps) {
  const g = (n: string) => `${uid}-${n}`;
  const metal = `url(#${g('metal')})`;
  const arm: ArmStyle = { upperLen: 46, upperW: 18, foreLen: 44, foreW: 16, upper: metal, fore: metal, hand: '#e2e8f0', joint: '#94a3b8', handR: 10 };
  const mw = 28 * mouth.rx;
  const mh = 2 + 11 * mouth.ry;
  return (
    <>
      <defs>
        <linearGradient id={g('metal')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8fafc" />
          <stop offset=".55" stopColor="#cbd5e1" />
          <stop offset="1" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id={g('visor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f172a" />
          <stop offset="1" stopColor="#1e1b4b" />
        </linearGradient>
        <radialGradient id={g('glow')}>
          <stop offset="0" stopColor="#a5f3fc" />
          <stop offset=".6" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#0891b2" />
        </radialGradient>
        <linearGradient id={g('rim')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a78bfa" stopOpacity=".0" />
          <stop offset="1" stopColor="#a78bfa" stopOpacity=".55" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="424" rx="78" ry="9" fill="#000" opacity=".28" />
      {/* far arm */}
      <Arm x={74} y={160} pose={other} s={arm} mirror animate={animate} />
      {/* legs */}
      <rect x="86" y="262" width="28" height="122" rx="13" fill={metal} />
      <rect x="126" y="262" width="28" height="122" rx="13" fill={metal} />
      <rect x="80" y="376" width="40" height="22" rx="11" fill="#475569" />
      <rect x="120" y="376" width="40" height="22" rx="11" fill="#475569" />
      {/* torso */}
      <rect x="72" y="138" width="96" height="130" rx="32" fill={metal} />
      <rect x="72" y="138" width="96" height="130" rx="32" fill={`url(#${g('rim')})`} />
      <circle cx="120" cy="186" r="15" fill={`url(#${g('glow')})`} />
      <circle cx="120" cy="186" r="23" fill="none" stroke="#22d3ee" strokeOpacity=".45" strokeWidth="2" />
      <rect x="96" y="226" width="48" height="6" rx="3" fill="#94a3b8" opacity=".6" />
      {/* neck + head */}
      <rect x="106" y="124" width="28" height="18" rx="5" fill="#94a3b8" />
      <line x1="120" y1="18" x2="120" y2="44" stroke="#94a3b8" strokeWidth="4" />
      <circle className="antenna-glow" cx="120" cy="14" r="7" fill="#22d3ee" />
      <rect x="70" y="40" width="100" height="88" rx="36" fill={metal} />
      <rect x="70" y="40" width="100" height="88" rx="36" fill={`url(#${g('rim')})`} />
      <rect x="80" y="58" width="80" height="50" rx="22" fill={`url(#${g('visor')})`} />
      <g style={{ transform: `scaleY(${eyesClosed ? 0.1 : 1})`, transformBox: 'fill-box', transformOrigin: 'center', transition: 'transform 70ms' }}>
        <rect x="95" y="70" width="14" height="19" rx="7" fill={`url(#${g('glow')})`} />
        <rect x="131" y="70" width="14" height="19" rx="7" fill={`url(#${g('glow')})`} />
      </g>
      <rect x={120 - mw / 2} y={99 - mh / 2} width={mw} height={mh} rx={Math.min(mh / 2, 4)} fill="#22d3ee" style={{ transition: 'all 70ms' }} />
      <circle cx="68" cy="84" r="7" fill="#94a3b8" />
      <circle cx="172" cy="84" r="7" fill="#94a3b8" />
      {/* near (gesturing) arm */}
      <Arm x={166} y={160} pose={main} s={arm} animate={animate} />
    </>
  );
}
