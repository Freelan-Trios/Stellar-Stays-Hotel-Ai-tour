import { Arm, type ArmStyle } from './Arm';
import type { FigureProps } from './figure';

interface Look { hair: string; skin: string; suit: string; suit2: string; lip: string }
const LOOKS: Record<'female' | 'male', Look> = {
  female: { hair: '#3b1d4a', skin: '#f3c7a6', suit: '#7c3aed', suit2: '#312e81', lip: '#be185d' },
  male: { hair: '#1f2937', skin: '#c98f68', suit: '#0e7490', suit2: '#1e293b', lip: '#9f1239' },
};

export function Human({ uid, main, other, eyesClosed, mouth, animate, female }: FigureProps & { female: boolean }) {
  const L = LOOKS[female ? 'female' : 'male'];
  const g = (n: string) => `${uid}-${n}`;
  const suit = `url(#${g('suit')})`;
  const arm: ArmStyle = { upperLen: 44, upperW: 19, foreLen: 42, foreW: 16, upper: suit, fore: suit, hand: L.skin, handR: 9 };
  return (
    <>
      <defs>
        <linearGradient id={g('suit')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={L.suit} />
          <stop offset="1" stopColor={L.suit2} />
        </linearGradient>
        <radialGradient id={g('skin')} cx=".38" cy=".32">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor={L.skin} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g('rim')} x1="0" y1="0" x2="1" y2="0">
          <stop offset=".6" stopColor="#22d3ee" stopOpacity="0" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity=".35" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="424" rx="78" ry="9" fill="#000" opacity=".28" />
      {female && <path d="M76 74 Q76 26 120 24 Q166 26 166 76 L170 166 Q150 176 140 140 L100 140 Q90 176 70 166 Z" fill={L.hair} />}
      <Arm x={82} y={166} pose={other} s={arm} mirror animate={animate} />
      {/* legs + boots */}
      <rect x="88" y="268" width="28" height="116" rx="12" fill={L.suit2} />
      <rect x="124" y="268" width="28" height="116" rx="12" fill={L.suit2} />
      <rect x="82" y="376" width="38" height="22" rx="10" fill="#e5e7eb" />
      <rect x="120" y="376" width="38" height="22" rx="10" fill="#e5e7eb" />
      {/* torso */}
      <path d="M78 164 Q84 142 120 142 Q156 142 162 164 L166 272 L74 272 Z" fill={suit} />
      <path d="M78 164 Q84 142 120 142 Q156 142 162 164 L166 272 L74 272 Z" fill={`url(#${g('rim')})`} />
      {female && <path d="M74 252 L166 252 L172 296 L68 296 Z" fill={L.suit2} />}
      <path d="M120 144 L120 270" stroke="#c4b5fd" strokeOpacity=".55" strokeWidth="2" />
      <path d="M104 144 L120 166 L136 144" fill="none" stroke="#e0e7ff" strokeOpacity=".7" strokeWidth="3" />
      <circle cx="144" cy="176" r="5" fill="#22d3ee" />
      <rect x="76" y="240" width="88" height="7" rx="3" fill="#0f172a" opacity=".5" />
      {/* neck + head */}
      <rect x="109" y="116" width="22" height="30" rx="9" fill={L.skin} />
      <ellipse cx="82" cy="88" rx="6" ry="9" fill={L.skin} />
      <ellipse cx="158" cy="88" rx="6" ry="9" fill={L.skin} />
      <ellipse cx="120" cy="84" rx="37" ry="44" fill={L.skin} />
      <ellipse cx="120" cy="84" rx="37" ry="44" fill={`url(#${g('skin')})`} />
      {female ? (
        <path d="M82 74 Q88 34 124 34 Q154 36 160 72 Q138 54 112 56 Q94 58 82 74Z" fill={L.hair} />
      ) : (
        <path d="M80 76 Q78 36 120 34 Q162 36 160 74 Q150 52 120 52 Q92 52 80 76Z" fill={L.hair} />
      )}
      <path d="M96 72 Q104 67 112 71" stroke={L.hair} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M128 71 Q136 67 144 72" stroke={L.hair} strokeWidth="3" fill="none" strokeLinecap="round" />
      <g style={{ transform: `scaleY(${eyesClosed ? 0.1 : 1})`, transformBox: 'fill-box', transformOrigin: 'center', transition: 'transform 70ms' }}>
        <ellipse cx="104" cy="84" rx="5" ry="6.2" fill="#1f2937" />
        <ellipse cx="136" cy="84" rx="5" ry="6.2" fill="#1f2937" />
        <circle cx="106" cy="82" r="1.7" fill="#fff" />
        <circle cx="138" cy="82" r="1.7" fill="#fff" />
      </g>
      <path d="M120 88 Q117 98 121 100" stroke="#000" strokeOpacity=".18" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="120" cy="110" rx={10 * mouth.rx} ry={1.2 + 6.5 * mouth.ry} fill={L.lip} style={{ transition: 'all 70ms' }} />
      {mouth.ry > 0.4 && <rect x={120 - 6 * mouth.rx} y={110 - (1.2 + 6.5 * mouth.ry) + 1} width={12 * mouth.rx} height="2.6" rx="1.3" fill="#fff" opacity=".85" />}
      {female && <circle cx="94" cy="100" r="5" fill="#f472b6" opacity=".18" />}
      {female && <circle cx="146" cy="100" r="5" fill="#f472b6" opacity=".18" />}
      <Arm x={158} y={166} pose={main} s={arm} animate={animate} />
    </>
  );
}
