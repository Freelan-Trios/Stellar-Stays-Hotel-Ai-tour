export type RoomCategory = 'observatory' | 'zero-g' | 'family';
export interface Room {
  id: string; name: string; ring: 'A' | 'B' | 'C'; categories: RoomCategory[]; guests: number;
  pricePerNight: number; view: 'Earth' | 'Moon' | 'Deep space'; palette: [string, string]; amenities: string[]; blurb: string;
}

const NAMES = [
  'Aurora Observatory Suite', 'Horizon Zero-G Loft', 'Blue Marble King', 'Nebula Family Pod', 'Sunrise Capsule', 'Eclipse Penthouse',
  'Lunar Drift Studio', 'Polaris Panorama', 'Comet Tail Twin', 'Starlight Nook', 'Orion Spa Retreat', 'Gravity-Free Duplex',
  'Terminator Line Suite', 'Halo Ring Cabin', 'Meridian Family Deck', 'Cassini Corner', 'Vega Sky Lounge', 'Perigee Hideaway',
  'Equinox Twin Pod', 'Andromeda Grand', 'Kepler Cove', 'Solstice Zero-G Spa Suite', 'Atlas View Room', 'Lyra Family Orbit',
];
const PALETTES: [string, string][] = [
  ['#7c3aed', '#22d3ee'], ['#0ea5e9', '#f472b6'], ['#2563eb', '#10b981'], ['#db2777', '#f59e0b'], ['#f59e0b', '#7c3aed'], ['#111827', '#a78bfa'],
];
const AMENITIES = ['Zero-G spa access', 'Floor-to-ceiling dome', 'Private telescope', 'Hydro-garden', 'Sleep pod', 'Earthrise alarm', 'Chef’s orbit menu', 'Spacewalk lessons'];

// Small deterministic PRNG so the catalog is stable between reloads and tests.
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
const r = rng(2087);

export const ROOMS: Room[] = NAMES.map((name, i) => {
  const lower = name.toLowerCase();
  const categories: RoomCategory[] = [];
  if (/observatory|panorama|view|sky|dome|polaris|aurora|eclipse|andromeda/.test(lower)) categories.push('observatory');
  if (/zero-g|gravity|drift|spa/.test(lower)) categories.push('zero-g');
  if (/family/.test(lower)) categories.push('family');
  if (!categories.length) categories.push(i % 2 ? 'zero-g' : 'observatory');
  const ring = (['A', 'B', 'C'] as const)[i % 3];
  const amen = [AMENITIES[i % AMENITIES.length], AMENITIES[(i + 3) % AMENITIES.length]];
  if (/spa/.test(lower)) amen.unshift('Private zero-G spa');
  return {
    id: `rm-${String(i + 1).padStart(2, '0')}`,
    name,
    ring,
    categories,
    guests: categories.includes('family') ? 4 : 2,
    pricePerNight: Math.round((1800 + r() * 7600) / 50) * 50,
    view: (['Earth', 'Earth', 'Moon', 'Deep space'] as const)[Math.floor(r() * 4)],
    palette: PALETTES[i % PALETTES.length],
    amenities: amen,
    blurb: 'Wake to sixteen sunrises a day with the planet drifting past your window.',
  };
});

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((x) => [x.id, x]));
