import type { Room } from '../data/rooms';

export function RoomThumb({ room, height = 170 }: { room: Room; height?: number }) {
  const [a, b] = room.palette;
  const planet = room.view === 'Earth'
    ? 'radial-gradient(circle at 30% 30%,#93c5fd,#1d4ed8 50%,#0b1033)'
    : room.view === 'Moon' ? 'radial-gradient(circle at 30% 30%,#f1f5f9,#94a3b8 55%,#334155)' : 'radial-gradient(circle at 30% 30%,#f0abfc,#7c3aed 50%,#1e1b4b)';
  return (
    <div className="relative overflow-hidden" style={{ height, background: `linear-gradient(135deg,${a}55,${b}33)` }}>
      <div className="absolute inset-[18px] overflow-hidden rounded-t-full rounded-b-[18px] border-[3px] border-white/25" style={{ background: `radial-gradient(circle at 70% 120%,${b},#020617 60%)` }}>
        <div className="absolute rounded-full" style={{ width: 180, height: 180, right: -40, bottom: -110, background: planet, boxShadow: `0 0 40px ${b}` }} />
        <div className="absolute left-[18%] top-[22%] h-[2px] w-[2px] rounded-full bg-white" />
        <div className="absolute left-[40%] top-[38%] h-[1.5px] w-[1.5px] rounded-full bg-white/80" />
        <div className="absolute left-[64%] top-[18%] h-[2px] w-[2px] rounded-full bg-white/90" />
      </div>
    </div>
  );
}
