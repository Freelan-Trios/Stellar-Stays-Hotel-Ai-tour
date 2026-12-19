export function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
      <span className="relative inline-block h-7 w-7 rounded-full" style={{ background: 'radial-gradient(circle at 35% 35%,#c4b5fd,#7c3aed 55%,#1e1b4b)', boxShadow: '0 0 18px rgba(139,92,246,.8)' }}>
        <span className="absolute rounded-[50%] border-2 border-white/70" style={{ inset: '11px -6px', transform: 'rotate(-20deg)' }} />
      </span>
      Stellar Stays
    </span>
  );
}
