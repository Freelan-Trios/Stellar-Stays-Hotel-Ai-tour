import type { ArmPose } from './gestures';

export interface FigureProps {
  uid: string;
  main: ArmPose;
  other: ArmPose;
  eyesClosed: boolean;
  mouth: { rx: number; ry: number };
  animate: boolean;
}
