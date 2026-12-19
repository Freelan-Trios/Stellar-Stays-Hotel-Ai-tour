import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { VoiceMode } from './VoiceMode';
import { useTourConfig } from '../../tour/configStore';

const voices = [
  { name: 'Samantha', lang: 'en-US', voiceURI: 'sam' },
  { name: 'Daniel', lang: 'en-GB', voiceURI: 'dan' },
  { name: 'Google UK English Female', lang: 'en-GB', voiceURI: 'gf' },
];
let list: typeof voices = voices;
vi.mock('../../tour/speech', async (orig) => {
  const m = await orig<typeof import('../../tour/speech')>();
  return { ...m, listVoices: async () => list, webSpeechEngine: () => ({ supported: false, speak() {}, pause() {}, resume() {}, cancel() {} }) };
});

beforeEach(() => { list = voices; act(() => useTourConfig.getState().resetToDefaults()); });

it('lists only female voices for the female avatar, all when toggled', async () => {
  act(() => useTourConfig.getState().editDraft((d) => { d.guide.avatarId = 'female'; }));
  render(<VoiceMode />);
  expect(await screen.findByText('Samantha')).toBeInTheDocument();
  expect(screen.getByText('Google UK English Female')).toBeInTheDocument();
  expect(screen.queryByText('Daniel')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('switch', { name: /show all voices/i }));
  expect(screen.getByText('Daniel')).toBeInTheDocument();
});

it('selecting a voice stores its URI in the draft', async () => {
  act(() => useTourConfig.getState().editDraft((d) => { d.guide.avatarId = 'male'; }));
  render(<VoiceMode />);
  await userEvent.click(await screen.findByRole('button', { name: /select daniel/i }));
  expect(useTourConfig.getState().draft.guide.voiceURI).toBe('dan');
});

it('empty voice list shows the default-voice message', async () => {
  list = [];
  render(<VoiceMode />);
  expect(await screen.findByText(/browser's default voice/i)).toBeInTheDocument();
});
