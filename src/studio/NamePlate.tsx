import { useState } from 'react';
import { useTourConfig } from '../tour/configStore';

export function NamePlate() {
  const name = useTourConfig((s) => s.draft.guide.name);
  const editDraft = useTourConfig((s) => s.editDraft);
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(name);
  const commit = () => {
    const v = val.trim().slice(0, 24);
    if (v && v !== name) editDraft((d) => { d.guide.name = v; });
    setEditing(false);
  };
  return (
    <div data-tour="studio-guide-name" className="glass flex h-[46px] items-center gap-2 rounded-[14px] px-3.5">
      <div className="leading-tight">
        <div className="text-[10px] font-semibold uppercase tracking-[.14em] text-[var(--muted)]">Guide</div>
        {editing ? (
          <input
            autoFocus
            aria-label="Guide name"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setVal(name); setEditing(false); } }}
            className="w-[110px] bg-transparent font-display text-[15px] font-bold outline-none"
          />
        ) : (
          <button type="button" aria-label="Edit guide name" onClick={() => { setVal(name); setEditing(true); }} className="font-display text-[15px] font-bold">
            {name} <span className="text-xs text-[var(--muted)]">✎</span>
          </button>
        )}
      </div>
    </div>
  );
}
