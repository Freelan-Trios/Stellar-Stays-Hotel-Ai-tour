export function Toggle({ on, onChange, label, accent = 'var(--emerald)' }: { on: boolean; onChange(v: boolean): void; label: string; accent?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className="relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors"
      style={{ background: on ? accent : 'var(--glass-b)' }}
    >
      <span className="absolute top-[3px] h-4 w-4 rounded-full bg-white shadow transition-all" style={{ left: on ? 19 : 3 }} />
    </button>
  );
}
