import type { Room } from '../../data/rooms';

export type ChipSlug = 'all' | 'ring-a' | 'ring-b' | 'observatory' | 'zero-g' | 'family';
export type RoomSort = 'earth' | 'price-asc' | 'price-desc';
export const CHIPS: { slug: ChipSlug; label: string }[] = [
  { slug: 'all', label: 'All' }, { slug: 'ring-a', label: 'Ring A' }, { slug: 'ring-b', label: 'Ring B' },
  { slug: 'observatory', label: 'Observatory' }, { slug: 'zero-g', label: 'Zero-G' }, { slug: 'family', label: 'Family pods' },
];

export function filterRooms(rooms: Room[], q: { search: string; chip: ChipSlug; sort: RoomSort }): Room[] {
  const s = q.search.trim().toLowerCase();
  const out = rooms.filter((r) => {
    if (q.chip === 'ring-a' && r.ring !== 'A') return false;
    if (q.chip === 'ring-b' && r.ring !== 'B') return false;
    if ((q.chip === 'observatory' || q.chip === 'zero-g' || q.chip === 'family') && !r.categories.includes(q.chip)) return false;
    return !s || `${r.name} ${r.amenities.join(' ')}`.toLowerCase().includes(s);
  });
  const rank = (r: Room) => (r.view === 'Earth' ? 0 : 1);
  return out.sort((a, b) =>
    q.sort === 'price-asc' ? a.pricePerNight - b.pricePerNight
      : q.sort === 'price-desc' ? b.pricePerNight - a.pricePerNight
        : rank(a) - rank(b) || a.id.localeCompare(b.id));
}
