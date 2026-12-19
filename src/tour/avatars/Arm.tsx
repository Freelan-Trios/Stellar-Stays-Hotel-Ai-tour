import type { ArmPose, HandShape } from './gestures';

export interface ArmStyle { upperLen: number; upperW: number; foreLen: number; foreW: number; upper: string; fore: string; hand: string; joint?: string; handR: number }

function Hand({ shape, r, fill }: { shape: HandShape; r: number; fill: string }) {
  switch (shape) {
    case 'point':
      return (
        <g>
          <circle cx={r * 0.7} cy={0} r={r} fill={fill} />
          <rect x={r * 1.2} y={-3.2} width={17} height={6.4} rx={3.2} fill={fill} />
          <rect x={r * 0.4} y={-r - 3} width={6} height={10} rx={3} fill={fill} transform={`rotate(-20 ${r * 0.4} ${-r})`} />
        </g>
      );
    case 'open':
      return (
        <g>
          <ellipse cx={r * 0.8} cy={0} rx={r * 1.05} ry={r * 1.15} fill={fill} />
          {[-38, -14, 10, 34].map((a, i) => (
            <rect key={a} x={r * 1.4} y={-2.6} width={i === 0 || i === 3 ? 11 : 13} height={5.2} rx={2.6} fill={fill} transform={`rotate(${a} ${r * 0.8} 0)`} />
          ))}
          <rect x={r * 0.2} y={r * 0.5} width={6} height={11} rx={3} fill={fill} transform={`rotate(-30 ${r * 0.2} ${r * 0.5})`} />
        </g>
      );
    case 'thumb':
      return (
        <g>
          <circle cx={r * 0.7} cy={0} r={r * 1.05} fill={fill} />
          <rect x={r * 0.2} y={-r - 12} width={7} height={15} rx={3.5} fill={fill} transform={`rotate(70 ${r * 0.7} 0)`} />
        </g>
      );
    default:
      return <circle cx={r * 0.6} cy={0} r={r} fill={fill} />;
  }
}

/** Two-segment articulated arm, drawn pointing right at 0°. `mirror` draws it pointing left (the far arm). */
export function Arm({ x, y, pose, s, mirror = false, animate = true }: { x: number; y: number; pose: ArmPose; s: ArmStyle; mirror?: boolean; animate?: boolean }) {
  const t = animate ? 'transform 420ms cubic-bezier(.34,1.56,.64,1)' : 'none';
  const rot = (deg: number) => ({ transform: `rotate(${deg}deg)`, transformOrigin: '0px 0px', transformBox: 'view-box' as const, transition: t });
  return (
    <g transform={`translate(${x} ${y})${mirror ? ' scale(-1 1)' : ''}`}>
      <g style={rot(pose.shoulder)}>
        <rect x={-s.upperW / 2} y={-s.upperW / 2} width={s.upperLen + s.upperW} height={s.upperW} rx={s.upperW / 2} fill={s.upper} />
        {s.joint && <circle cx={0} cy={0} r={s.upperW * 0.62} fill={s.joint} />}
        <g transform={`translate(${s.upperLen} 0)`}>
          <g style={rot(pose.elbow)}>
            {s.joint && <circle cx={0} cy={0} r={s.foreW * 0.6} fill={s.joint} />}
            <rect x={-s.foreW / 2} y={-s.foreW / 2} width={s.foreLen + s.foreW / 2} height={s.foreW} rx={s.foreW / 2} fill={s.fore} />
            <g transform={`translate(${s.foreLen} 0)`}>
              <Hand shape={pose.hand} r={s.handR} fill={s.hand} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}
