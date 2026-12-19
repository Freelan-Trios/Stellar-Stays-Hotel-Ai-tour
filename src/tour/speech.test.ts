import { guessVoiceGender, listVoices, pitchFor, voicesForAvatar, webSpeechEngine } from './speech';

it('guessVoiceGender', () => {
  expect(guessVoiceGender({ name: 'Google UK English Female' })).toBe('female');
  expect(guessVoiceGender({ name: 'Google UK English Male' })).toBe('male');
  expect(guessVoiceGender({ name: 'Daniel' })).toBe('male');
  expect(guessVoiceGender({ name: 'Microsoft Aria Online (Natural)' })).toBe('female');
  expect(guessVoiceGender({ name: 'Zorg' })).toBe('unknown');
});

it('listVoices resolves [] when voiceschanged never fires', async () => {
  vi.useFakeTimers();
  const synth = { getVoices: () => [], addEventListener: () => {}, removeEventListener: () => {} };
  vi.stubGlobal('speechSynthesis', synth);
  const p = listVoices();
  vi.advanceTimersByTime(1500);
  await expect(p).resolves.toEqual([]);
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('listVoices resolves [] when speech is unsupported', async () => {
  vi.stubGlobal('speechSynthesis', undefined);
  await expect(listVoices()).resolves.toEqual([]);
  vi.unstubAllGlobals();
});

it('voicesForAvatar(robot) returns all; female filters, English first', () => {
  const vs = [
    { name: 'Daniel', lang: 'en-GB' }, { name: 'Amélie', lang: 'fr-CA' },
    { name: 'Monica Female', lang: 'es-ES' }, { name: 'Samantha', lang: 'en-US' },
  ];
  expect(voicesForAvatar(vs, 'robot')).toHaveLength(4);
  expect(voicesForAvatar(vs, 'female').map((v) => v.name)).toEqual(['Samantha', 'Monica Female']);
  expect(voicesForAvatar(vs, 'male').map((v) => v.name)).toEqual(['Daniel']);
});

it('pitchFor', () => {
  expect(pitchFor('robot')).toBe(0.8);
  expect(pitchFor('female')).toBe(1);
});

it('engine un-pauses the synth on cancel and before speaking (Chrome keeps paused across cancel)', () => {
  const calls: string[] = [];
  const synth = { cancel: () => calls.push('cancel'), resume: () => calls.push('resume'), pause: () => calls.push('pause'), speak: () => calls.push('speak'), getVoices: () => [] };
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(t: string) { this.text = t; } });
  const e = webSpeechEngine();
  e.pause();
  e.cancel();
  expect(calls.slice(-2)).toEqual(['cancel', 'resume']);
  calls.length = 0;
  e.speak('hi', { rate: 1, onStart() {}, onBoundary() {}, onEnd() {} });
  expect(calls).toEqual(['cancel', 'resume', 'speak']);
  vi.unstubAllGlobals();
});
