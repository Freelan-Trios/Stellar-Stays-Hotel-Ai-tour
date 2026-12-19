import { ROOMS } from './rooms';

export type BookingStatus = 'Confirmed' | 'Pre-flight' | 'In orbit' | 'Pending';
export interface Booking { id: string; guest: string; roomId: string; launchDate: string; nights: number; status: BookingStatus; port: string }

const GUESTS = [
  'Mira Okafor', 'Jonas Lindqvist', 'Priya Raman', 'Tomás Ibarra', 'Hana Sato', 'Elliot Brandt', 'Amara Diallo', 'Felix Novak',
  'Ines Moreau', 'Kai Takahashi', 'Leila Haddad', 'Ruben Costa', 'Sofia Petrov', 'Theo Marsh', 'Yara Nunes', 'Zane Whitlock',
  'Nadia Kowalski', 'Omar Farouk', 'Clara Jensen', 'Arjun Mehta', 'Bea Lorenz', 'Dmitri Volkov', 'Esme Hart', 'Gabriel Sousa',
  'Ivy Chen', 'Luca Romano', 'Maya Brooks', 'Noor Aziz', 'Pablo Reyes', 'Quinn Adler',
];
const STATUSES: BookingStatus[] = ['Confirmed', 'Pre-flight', 'In orbit', 'Pending'];
const PORTS = ['Kourou', 'Cape Canaveral', 'Baikonur', 'Sriharikota', 'Tanegashima'];

export const BOOKINGS: Booking[] = GUESTS.map((guest, i) => ({
  id: `SS-${(2087_0400 + i * 37).toString(36).toUpperCase()}`,
  guest,
  roomId: ROOMS[(i * 7) % ROOMS.length].id,
  launchDate: `2087-${String(1 + (i % 12)).padStart(2, '0')}-${String(3 + ((i * 5) % 25)).padStart(2, '0')}`,
  nights: 2 + (i % 5),
  status: STATUSES[i % STATUSES.length],
  port: PORTS[i % PORTS.length],
}));
