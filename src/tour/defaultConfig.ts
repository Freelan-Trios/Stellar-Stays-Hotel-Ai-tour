import type { Cue, PageTour, Step, TourConfig } from './types';

function step(target: string, title: string, script: string, extra: Partial<Step> = {}): Step {
  return { id: target, target, enabled: true, title, script, ...extra };
}
function page(steps: Step[]): PageTour {
  return { enabled: true, showPanel: true, steps };
}
const on = (word: string, c: Omit<Cue, 'at'>): Cue => ({ at: { word }, ...c });
const atEnd = (c: Omit<Cue, 'at'>): Cue => ({ at: { fraction: 1 }, ...c });

const FIRST_CARD = '[data-tour="room-grid"] [data-room-id]';

export const defaultConfig: TourConfig = {
  version: 1,
  guide: { name: 'Nova', avatarId: 'robot', gestureId: 'point' },
  playback: { panelVisible: true, voiceOn: true, autoAdvance: true, rate: 1 },
  pages: {
    '/': page([
      step('hero', 'Welcome aboard',
        "Welcome to Stellar Stays, the first hotel that orbits the planet. Scroll with me and watch the station drift closer.",
        { gesture: 'wave', tip: 'The 3D station reacts to your scroll position.', actions: [on('closer', { do: 'scroll', selector: '[data-tour="featured-suites"]' })] }),
      step('featured-suites', 'Tonight’s favourites',
        'These are our most-loved suites right now. Notice how each card tilts toward you, like peering through a porthole.',
        { gesture: 'present', actions: [on('tilts', { do: 'hover', selector: '[data-feature="0"]' })] }),
      step('amenities', 'Life on board',
        "Beyond your room there's a zero-G spa, an observatory deck and a floating hydro-garden to explore between sunrises.",
        { gesture: 'explain' }),
      step('cta-book', 'Ready for launch',
        "When you're ready, this is where your trip begins. One tap and you're on the launch manifest.",
        { gesture: 'thumbsUp', actions: [on('tap', { do: 'hover', selector: '.cta-btn' })] }),
    ]),
    '/dashboard': page([
      step('kpi-occupancy', 'Occupancy at a glance',
        "Here's tonight's occupancy at a glance. Hover any tile and it tells you the story behind the number.",
        { actions: [on('Hover', { do: 'hover', selector: '[data-tour="kpi-occupancy"]' })] }),
      step('kpi-arrivals', 'Who’s docking today',
        'Arrivals show who is docking today, so the crew can have every suite ready before the shuttle lands.'),
      step('orbit-tracker', 'Live orbit tracker',
        'This globe tracks the station live. That glowing dot is us, circling the planet every ninety minutes.',
        { gesture: 'present', tip: 'Drag the globe area to look around when the tour is over.' }),
      step('revenue-chart', 'Revenue trend',
        'Revenue keeps climbing month over month. Look at August, when the meteor showers fill every window seat.',
        { actions: [on('August', { do: 'hover', selector: '[data-bar="Aug"]' })] }),
      step('docking-schedule', 'Docking schedule',
        'The docking schedule lists every shuttle on approach, with its spaceport and how many guests are aboard.'),
      step('activity-feed', 'What’s happening on board',
        'And the activity feed keeps you in the loop on check-ins, upgrades and everything happening on the station.',
        { gesture: 'thumbsUp' }),
    ]),
    '/rooms': page([
      step('search', 'Find a suite fast',
        'Looking for something specific? Try a quick search, like spa, and the list filters as you type.',
        { actions: [on('spa', { do: 'type', selector: '[data-tour-input="room-search"]', value: 'spa' }), atEnd({ do: 'clear', selector: '[data-tour-input="room-search"]' })] }),
      step('filter-chips', 'Filter by ring',
        "Or narrow things down by ring. Let's pick the Observatory suites, and watch the grid rearrange instantly.",
        { tip: 'Combine a filter with search to find exactly the view you want.', actions: [on('Observatory', { do: 'click', selector: '[data-chip="observatory"]' })] }),
      step('sort', 'Sort your way',
        'You can sort by price, or keep the best Earth views right at the top.',
        { actions: [on('price', { do: 'select', selector: '[data-tour-input="room-sort"]', value: 'price-asc' })] }),
      step('room-grid', 'Every card is a suite',
        'Every card here is a suite. Hover one to see it lift, then open it to step inside.',
        { gesture: 'present', actions: [on('Hover', { do: 'hover', selector: FIRST_CARD }), on('open', { do: 'openDrawer', selector: FIRST_CARD })] }),
      step('room-drawer', 'Look inside',
        "This is a live 3D preview of the room. I'll turn it around so you can see the window and the bed.",
        { gesture: 'explain', tip: 'Drag the preview yourself to look around.', actions: [on('around', { do: 'rotate3d', value: '0.6' }), atEnd({ do: 'closeDrawer', selector: '[data-tour-close="room-drawer"]' })] }),
    ]),
    '/bookings': page([
      step('bookings-table', 'The guest manifest',
        'This is the guest manifest. Every booking, its launch date and its status, all in one place.'),
      step('new-booking-btn', 'Add a guest',
        'To add someone, start a new booking right here.',
        { gesture: 'point', actions: [on('new', { do: 'click', selector: '[data-tour="new-booking-btn"]' })] }),
      step('booking-form', 'Guest details',
        "Fill in the guest's name, their email, the launch date and the suite, and you're nearly done.",
        {
          gesture: 'present',
          tip: 'This is sample data. Nothing is saved during the tour.',
          actions: [
            on('name', { do: 'type', selector: '[name="guestName"]', value: 'Commander Ava Reyes' }),
            on('email', { do: 'type', selector: '[name="email"]', value: 'ava.reyes@example.com' }),
            on('launch', { do: 'select', selector: '[name="launchDate"]', value: '2087-03-14' }),
            on('suite', { do: 'select', selector: '[name="roomId"]', value: 'rm-01' }),
          ],
        }),
      step('summary-panel', 'Instant summary',
        'The summary updates as you go, with the nightly rate and launch fee totalled for you.',
        { gesture: 'thumbsUp' }),
    ]),
    '/settings/tour-studio': page([
      step('studio-modes', 'Studio modes',
        'Welcome to the Tour Studio. Switch between avatars, gestures, voices and scripts up here.', { gesture: 'wave' }),
      step('studio-stage', 'Your guide',
        'Your guide stands on the pedestal. Pick a new look with the arrows, or spin the dial below.', { gesture: 'present' }),
      step('studio-guide-name', 'Name your guide', 'Click the nameplate to give your guide a brand new name.'),
      step('studio-playback', 'Playback settings',
        'Playback settings control the pop-up panel, the voice, auto-advance and speaking speed.'),
      step('studio-test-tour', 'Try it out',
        "When you're happy, hit Test Tour to try your changes on any page, even before you save.",
        { gesture: 'thumbsUp', actions: [on('Test', { do: 'hover', selector: '[data-tour="studio-test-tour"]' })] }),
    ]),
  },
};
