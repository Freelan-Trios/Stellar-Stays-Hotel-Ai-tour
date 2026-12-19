export type AvatarId = 'robot' | 'male' | 'female';
export type GestureId = 'point' | 'present' | 'wave' | 'thumbsUp' | 'explain';
export type CueAction =
  | 'scroll' | 'hover' | 'unhover' | 'click' | 'type' | 'clear' | 'select' | 'openDrawer' | 'closeDrawer' | 'rotate3d';
export interface Cue { at: { word: string } | { fraction: number }; do: CueAction; selector?: string; value?: string }
export interface Step {
  id: string; target: string; enabled: boolean; showPanel?: boolean;
  title: string; script: string; tip?: string; gesture?: GestureId; voiceURI?: string; actions?: Cue[];
}
export interface PageTour { enabled: boolean; showPanel: boolean; steps: Step[] }
export interface Playback { panelVisible: boolean; voiceOn: boolean; autoAdvance: boolean; rate: number }
export interface GuideSettings { name: string; avatarId: AvatarId; gestureId: GestureId; voiceURI?: string }
export interface TourConfig { version: 1; guide: GuideSettings; playback: Playback; pages: Record<string, PageTour> }
export const CONFIG_VERSION = 1;

export const AVATAR_IDS: AvatarId[] = ['robot', 'female', 'male'];
export const GESTURE_IDS: GestureId[] = ['point', 'present', 'wave', 'thumbsUp', 'explain'];
export const CUE_ACTIONS: CueAction[] = ['scroll', 'hover', 'unhover', 'click', 'type', 'clear', 'select', 'openDrawer', 'closeDrawer', 'rotate3d'];
export const RATE_MIN = 0.75;
export const RATE_MAX = 1.5;

export const PAGE_LABELS: Record<string, string> = {
  '/': 'Home',
  '/dashboard': 'Dashboard',
  '/rooms': 'Rooms',
  '/bookings': 'Bookings',
  '/settings/tour-studio': 'Tour Studio',
};
