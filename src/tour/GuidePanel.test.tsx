import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GuidePanel, type GuidePanelProps } from './GuidePanel';

const base = (o: Partial<GuidePanelProps> = {}): GuidePanelProps => ({
  kicker: 'Rooms', title: 'Filter by ring', script: 'Pick a ring now.', spokenChar: 0, guideName: 'Nova',
  index: 1, count: 5, paused: false, done: false,
  playback: { panelVisible: true, voiceOn: true, autoAdvance: true, rate: 1 },
  onPrev: vi.fn(), onNext: vi.fn(), onTogglePause: vi.fn(), onToggleVoice: vi.fn(), onRate: vi.fn(), onToggleAuto: vi.fn(),
  onHide: vi.fn(), onClose: vi.fn(), canHide: true, ...o,
});

it('header shows position, progress, minimise and close', async () => {
  const p = base();
  render(<GuidePanel {...p} />);
  const header = screen.getByRole('banner');
  expect(header).toHaveTextContent(/rooms/i);
  expect(header).toHaveTextContent('2 of 5');
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
  await userEvent.click(within(header).getByRole('button', { name: /hide panel/i }));
  await userEvent.click(within(header).getByRole('button', { name: /end tour/i }));
  expect(p.onHide).toHaveBeenCalled();
  expect(p.onClose).toHaveBeenCalled();
});

it('status line reflects speaking, paused, muted and done', () => {
  const { rerender } = render(<GuidePanel {...base()} />);
  expect(screen.getByRole('status')).toHaveTextContent('Nova is speaking');
  rerender(<GuidePanel {...base({ paused: true })} />);
  expect(screen.getByRole('status')).toHaveTextContent(/paused/i);
  rerender(<GuidePanel {...base({ playback: { panelVisible: true, voiceOn: false, autoAdvance: true, rate: 1 } })} />);
  expect(screen.getByRole('status')).toHaveTextContent(/voice off/i);
  rerender(<GuidePanel {...base({ done: true })} />);
  expect(screen.getByRole('status')).toHaveTextContent(/finished/i);
});

it('footer groups audio settings apart from navigation', async () => {
  const p = base();
  render(<GuidePanel {...p} />);
  const audio = screen.getByRole('group', { name: /audio/i });
  const nav = screen.getByRole('group', { name: /navigation/i });
  await userEvent.click(within(audio).getByRole('button', { name: /mute voice/i }));
  expect(p.onToggleVoice).toHaveBeenCalled();
  expect(within(audio).getByRole('button', { name: /auto-advance/i })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.click(within(audio).getByRole('button', { name: /speed 1x/i }));
  expect(p.onRate).toHaveBeenCalledWith(1.25);
  await userEvent.click(within(nav).getByRole('button', { name: /previous section/i }));
  await userEvent.click(within(nav).getByRole('button', { name: /^pause$/i }));
  await userEvent.click(within(nav).getByRole('button', { name: /^next/i }));
  expect(p.onPrev).toHaveBeenCalled();
  expect(p.onTogglePause).toHaveBeenCalled();
  expect(p.onNext).toHaveBeenCalled();
});

it('muted state is announced on the toggle; last section says Finish', () => {
  render(<GuidePanel {...base({ index: 4, playback: { panelVisible: true, voiceOn: false, autoAdvance: false, rate: 1 } })} />);
  expect(screen.getByRole('button', { name: /turn voice on/i })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: /^finish/i })).toBeInTheDocument();
});
