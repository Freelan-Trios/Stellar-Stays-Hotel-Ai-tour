export type StudioMode = 'avatars' | 'gestures' | 'voice' | 'scripts';
export const MODES: { id: StudioMode; label: string; icon: string; accent: string; accent2: string }[] = [
  { id: 'avatars', label: 'Avatars', icon: '◉', accent: '#8b5cf6', accent2: '#6366f1' },
  { id: 'gestures', label: 'Gestures', icon: '✋', accent: '#22d3ee', accent2: '#0ea5e9' },
  { id: 'voice', label: 'Voice', icon: '♪', accent: '#f59e0b', accent2: '#f97316' },
  { id: 'scripts', label: 'Scripts', icon: '✎', accent: '#10b981', accent2: '#14b8a6' },
];
export const accentOf = (m: StudioMode) => MODES.find((x) => x.id === m)!;
