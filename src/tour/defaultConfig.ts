import type { PageTour, Step, TourConfig } from './types';

function step(target: string, title: string, script: string, extra: Partial<Step> = {}): Step {
  return { id: target, target, enabled: true, title, script, ...extra };
}
function page(steps: Step[]): PageTour {
  return { enabled: true, showPanel: true, steps };
}

export const defaultConfig: TourConfig = {
  version: 1,
  guide: { name: 'Nova', avatarId: 'robot', gestureId: 'point' },
  playback: { panelVisible: true, voiceOn: true, autoAdvance: true, rate: 1 },
  pages: {
    '/': page([
      step('hero', 'Welcome aboard', 'Welcome to Stellar Stays.'),
      step('featured-suites', 'Featured suites', 'These are our featured suites.'),
      step('amenities', 'Amenities', 'Here are the amenities.'),
      step('cta-book', 'Reserve', 'Reserve your suite here.'),
    ]),
    '/dashboard': page([
      step('kpi-occupancy', 'Occupancy', 'This is occupancy.'),
      step('kpi-arrivals', 'Arrivals', 'These are arrivals.'),
      step('orbit-tracker', 'Orbit tracker', 'This tracks the orbit.'),
      step('revenue-chart', 'Revenue', 'This is revenue.'),
      step('docking-schedule', 'Docking', 'This is the docking schedule.'),
      step('activity-feed', 'Activity', 'This is the activity feed.'),
    ]),
    '/rooms': page([
      step('search', 'Search', 'Search for rooms here.'),
      step('filter-chips', 'Filters', 'Filter rooms here.'),
      step('sort', 'Sort', 'Sort rooms here.'),
      step('room-grid', 'Suites', 'Browse suites here.'),
      step('room-drawer', 'Suite details', 'See suite details here.'),
    ]),
    '/bookings': page([
      step('bookings-table', 'Bookings', 'These are bookings.'),
      step('new-booking-btn', 'New booking', 'Start a new booking.'),
      step('booking-form', 'Guest details', 'Fill in guest details.'),
      step('summary-panel', 'Summary', 'Review the summary.'),
    ]),
    '/settings/tour-studio': page([
      step('studio-modes', 'Modes', 'Switch studio modes here.'),
      step('studio-stage', 'Stage', 'Preview your guide here.'),
      step('studio-guide-name', 'Guide name', 'Rename your guide here.'),
      step('studio-playback', 'Playback', 'Adjust playback here.'),
      step('studio-test-tour', 'Test tour', 'Test your tour here.'),
    ]),
  },
};
