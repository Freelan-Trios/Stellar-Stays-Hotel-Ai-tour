import type { GestureId } from '../types';

export type HandShape = 'point' | 'open' | 'thumb' | 'fist';
/** Angles in degrees. The arm is drawn pointing to the viewer's right at 0°; negative = up. */
export interface ArmPose { shoulder: number; elbow: number; hand: HandShape }
export interface GestureDef {
  label: string; emoji: string; description: string;
  /** Gesturing (front-facing, viewer-right) arm. Two poses = it alternates between them. */
  main: [ArmPose, ArmPose?];
  /** The other arm; defaults to relaxed at the side. */
  other?: [ArmPose, ArmPose?];
  periodMs?: number;
}

export const RELAXED: ArmPose = { shoulder: 78, elbow: 8, hand: 'fist' };

export const GESTURES: Record<GestureId, GestureDef> = {
  point: {
    label: 'Point', emoji: '👉', description: 'Points straight at the highlighted section.',
    main: [{ shoulder: -22, elbow: -6, hand: 'point' }, { shoulder: -26, elbow: -2, hand: 'point' }], periodMs: 1200,
  },
  present: {
    label: 'Present', emoji: '🖐', description: 'Open palm, presenting the section.',
    main: [{ shoulder: 8, elbow: -38, hand: 'open' }, { shoulder: 4, elbow: -44, hand: 'open' }], periodMs: 1400,
  },
  wave: {
    label: 'Wave', emoji: '👋', description: 'A friendly wave while talking.',
    main: [{ shoulder: -28, elbow: -48, hand: 'open' }, { shoulder: -28, elbow: -74, hand: 'open' }], periodMs: 420,
  },
  thumbsUp: {
    label: 'Thumbs-up', emoji: '👍', description: 'Encouraging thumbs-up.',
    main: [{ shoulder: 30, elbow: -100, hand: 'thumb' }, { shoulder: 26, elbow: -104, hand: 'thumb' }], periodMs: 900,
  },
  explain: {
    label: 'Explain', emoji: '🙌', description: 'Both hands open, explaining.',
    main: [{ shoulder: 20, elbow: -55, hand: 'open' }, { shoulder: 14, elbow: -70, hand: 'open' }],
    other: [{ shoulder: 20, elbow: -55, hand: 'open' }, { shoulder: 26, elbow: -45, hand: 'open' }], periodMs: 800,
  },
};
