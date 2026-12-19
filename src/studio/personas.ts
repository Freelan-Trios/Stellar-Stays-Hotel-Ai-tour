import type { AvatarId } from '../tour/types';

export const PERSONAS: Record<AvatarId, { name: string; role: string; description: string; stats: [string, number][]; sample: string }> = {
  robot: {
    name: 'Nova', role: 'Station concierge android',
    description: 'Calm, precise and fluent in forty star-languages. Never misses a docking window.',
    stats: [['Expressiveness', 82], ['Voice warmth', 64], ['Gesture range', 90]],
    sample: 'Greetings, traveler. Allow me to show you around the station.',
  },
  female: {
    name: 'Aria', role: 'Guest-experience lead',
    description: 'Warm, upbeat and knows every suite by heart — including the secret sunrise spots.',
    stats: [['Expressiveness', 94], ['Voice warmth', 92], ['Gesture range', 78]],
    sample: "Hi there! I'm so glad you're here. Let me show you around.",
  },
  male: {
    name: 'Leo', role: 'Flight-deck host',
    description: 'Friendly, clear and a little bit of a space nerd. Happy to explain anything twice.',
    stats: [['Expressiveness', 80], ['Voice warmth', 86], ['Gesture range', 84]],
    sample: "Hey, welcome aboard. I'll walk you through everything you need.",
  },
};
export const AVATAR_ORDER: AvatarId[] = ['robot', 'female', 'male'];
