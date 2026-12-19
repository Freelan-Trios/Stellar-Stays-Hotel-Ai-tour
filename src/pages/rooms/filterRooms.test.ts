import { filterRooms } from './filterRooms';
import { ROOMS } from '../../data/rooms';

const q = (o: Partial<Parameters<typeof filterRooms>[1]> = {}) => ({ search: '', chip: 'all' as const, sort: 'earth' as const, ...o });

it('ROOMS has 24 rooms with unique ids', () => {
  expect(ROOMS).toHaveLength(24);
  expect(new Set(ROOMS.map((r) => r.id)).size).toBe(24);
});
it('chip filters by ring and category', () => {
  const obs = filterRooms(ROOMS, q({ chip: 'observatory' }));
  expect(obs.length).toBeGreaterThan(0);
  expect(obs.every((r) => r.categories.includes('observatory'))).toBe(true);
  const a = filterRooms(ROOMS, q({ chip: 'ring-a' }));
  expect(a.length).toBeGreaterThan(0);
  expect(a.every((r) => r.ring === 'A')).toBe(true);
  expect(filterRooms(ROOMS, q())).toHaveLength(24);
});
it('search matches name and amenities case-insensitively', () => {
  const spa = filterRooms(ROOMS, q({ search: 'SPA' }));
  expect(spa.length).toBeGreaterThan(0);
  expect(spa.every((r) => (r.name + r.amenities.join(' ')).toLowerCase().includes('spa'))).toBe(true);
  expect(filterRooms(ROOMS, q({ search: 'zzzz-none' }))).toHaveLength(0);
});
it('price sort orders ascending/descending', () => {
  const asc = filterRooms(ROOMS, q({ sort: 'price-asc' })).map((r) => r.pricePerNight);
  expect(asc).toEqual([...asc].sort((x, y) => x - y));
  const desc = filterRooms(ROOMS, q({ sort: 'price-desc' })).map((r) => r.pricePerNight);
  expect(desc).toEqual([...desc].sort((x, y) => y - x));
});
it('earth sort puts Earth views first', () => {
  const v = filterRooms(ROOMS, q()).map((r) => r.view);
  const firstNonEarth = v.findIndex((x) => x !== 'Earth');
  expect(v.slice(firstNonEarth).includes('Earth')).toBe(false);
});
