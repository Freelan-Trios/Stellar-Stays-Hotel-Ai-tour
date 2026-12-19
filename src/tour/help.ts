import { useTourRuntime } from './runtimeStore';

/** Help button: starts (or ends) the tour for the current route only. */
export function onHelp(route: string): void {
  useTourRuntime.getState().toggleForRoute(route);
}
