import { render, screen } from '@testing-library/react';
import { GuideCharacter } from './GuideCharacter';

it('hand=left mirrors the figure', () => {
  render(<GuideCharacter avatarId="robot" gesture="point" hand="left" speakingWord={null} rate={1} motion />);
  expect(screen.getByTestId('guide-figure')).toHaveStyle({ transform: 'scaleX(-1)' });
});
it('hand=right does not mirror', () => {
  render(<GuideCharacter avatarId="female" gesture="point" hand="right" speakingWord={null} rate={1} motion />);
  expect(screen.getByTestId('guide-figure').style.transform).not.toContain('scaleX(-1)');
});
it.each(['robot', 'male', 'female'] as const)('renders %s with unique gradient ids when two instances mount', (id) => {
  const { container } = render(
    <>
      <GuideCharacter avatarId={id} gesture="wave" hand="right" speakingWord={null} rate={1} motion />
      <GuideCharacter avatarId={id} gesture="explain" hand="left" speakingWord={null} rate={1} motion />
    </>,
  );
  const ids = [...container.querySelectorAll('[id]')].map((e) => e.id);
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
});
