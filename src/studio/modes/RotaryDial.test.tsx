import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { RotaryDial } from './RotaryDial';
import type { AvatarId } from '../../tour/types';

const items = [{ id: 'robot' as const, label: 'Nova' }, { id: 'female' as const, label: 'Aria' }, { id: 'male' as const, label: 'Leo' }];
function Harness({ onChange }: { onChange?: (id: AvatarId) => void }) {
  const [v, setV] = useState<AvatarId>('robot');
  return <RotaryDial items={items} value={v} onChange={(id) => { setV(id); onChange?.(id); }} />;
}

it('dial: click selects', async () => {
  render(<Harness />);
  await userEvent.click(screen.getByRole('option', { name: /leo/i }));
  expect(screen.getByRole('option', { name: /leo/i })).toHaveAttribute('aria-selected', 'true');
});
it('dial: ArrowRight moves to next and wraps', async () => {
  render(<Harness />);
  screen.getByRole('listbox').focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(screen.getByRole('option', { name: /aria/i })).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{ArrowRight}{ArrowRight}');
  expect(screen.getByRole('option', { name: /nova/i })).toHaveAttribute('aria-selected', 'true');
  await userEvent.keyboard('{ArrowLeft}');
  expect(screen.getByRole('option', { name: /leo/i })).toHaveAttribute('aria-selected', 'true');
});
it('dial: wheel down selects next', () => {
  vi.useFakeTimers();
  render(<Harness />);
  fireEvent.wheel(screen.getByRole('listbox'), { deltaY: 120 });
  expect(screen.getByRole('option', { name: /aria/i })).toHaveAttribute('aria-selected', 'true');
  vi.useRealTimers();
});
it('dial: horizontal drag selects by distance', () => {
  render(<Harness />);
  const lb = screen.getByRole('listbox');
  fireEvent.pointerDown(lb, { clientX: 500, pointerId: 1 });
  fireEvent.pointerMove(lb, { clientX: 380, pointerId: 1 });
  fireEvent.pointerUp(lb, { clientX: 380, pointerId: 1 });
  expect(screen.getByRole('option', { name: /aria/i })).toHaveAttribute('aria-selected', 'true');
});
