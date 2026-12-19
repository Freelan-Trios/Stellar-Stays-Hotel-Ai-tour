export interface Kpi { id: 'occupancy' | 'arrivals' | 'revenue' | 'satisfaction'; label: string; value: string; delta: number; spark: number[]; detail: string }

export const KPIS: Kpi[] = [
  { id: 'occupancy', label: 'Occupancy', value: '92%', delta: 4.2, spark: [71, 74, 78, 77, 83, 86, 88, 92], detail: '22 of 24 suites booked tonight' },
  { id: 'arrivals', label: 'Arrivals today', value: '14', delta: 2, spark: [8, 10, 9, 12, 11, 13, 12, 14], detail: '2 shuttles docking, next at 14:20 UTC' },
  { id: 'revenue', label: 'Revenue (MTD)', value: '$2.84M', delta: 11.6, spark: [1.1, 1.3, 1.5, 1.8, 2.0, 2.3, 2.6, 2.84], detail: 'Ahead of plan by $290k' },
  { id: 'satisfaction', label: 'Guest rating', value: '4.9', delta: 0.1, spark: [4.6, 4.7, 4.7, 4.8, 4.8, 4.9, 4.8, 4.9], detail: 'From 318 reviews this month' },
];

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const REV_VALUES = [1.42, 1.51, 1.66, 1.58, 1.83, 2.05, 2.21, 2.96, 2.38, 2.47, 2.62, 2.84];
/** Monthly revenue in $M. August spikes with the Perseids viewing season. */
export const REVENUE: { month: (typeof MONTHS)[number]; value: number }[] = MONTHS.map((month, i) => ({ month, value: REV_VALUES[i] }));

export const DOCKINGS = [
  { time: '14:20', craft: 'Shuttle Halcyon-3', port: 'Kourou', guests: 8, status: 'On approach' },
  { time: '17:05', craft: 'Shuttle Meridian', port: 'Cape Canaveral', guests: 6, status: 'Boarding' },
  { time: '21:40', craft: 'Cargo Tern-9', port: 'Baikonur', guests: 0, status: 'Scheduled' },
  { time: '02:15', craft: 'Shuttle Halcyon-4', port: 'Sriharikota', guests: 7, status: 'Scheduled' },
];

export const ACTIVITY = [
  { at: '2 min ago', text: 'Mira Okafor checked in to Aurora Observatory Suite', icon: '🛬' },
  { at: '9 min ago', text: 'Zero-G spa fully booked for the 18:00 session', icon: '🫧' },
  { at: '21 min ago', text: 'Hydro-garden harvest added to tonight’s orbit menu', icon: '🌱' },
  { at: '34 min ago', text: 'Eclipse Penthouse upgraded for Jonas Lindqvist', icon: '✨' },
  { at: '52 min ago', text: 'Solar array B returned to 100% output', icon: '☀️' },
];
