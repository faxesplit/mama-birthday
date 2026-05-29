import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { photos } from './assets/photos';
import { getMemoryFocusFromDrag, wrapCircularAlbumX } from './components/ScenarioVersion';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

test('renders scenario-only site, keeps multiple memory cards open, and shows burst', async () => {
  render(<App />);

  expect(screen.queryByRole('button', { name: /Авторская версия/i })).not.toBeInTheDocument();
  expect(screen.queryByText(/Премиальная история любви/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/Нажми на фото, чтобы открыть тёплое воспоминание/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/Версия по сценарию/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/Маленькая галерея будущих семейных фото/i)).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Мама, с днём рождения/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Воспоминания/i })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /Открыть воспоминание:/i })).toHaveLength(6);

  await userEvent.click(screen.getByRole('button', { name: /Открыть воспоминание: Тёплый день/i }));

  expect(screen.getByTestId('heart-burst-Тёплый день')).toBeInTheDocument();
  expect(screen.getByText(/В этом воспоминании хранится Любовь: тёплый день/i)).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: /Открыть воспоминание: Любимый взгляд/i }));

  expect(screen.getByText(/В этом воспоминании хранится Любовь: тёплый день/i)).toBeInTheDocument();
  expect(screen.getByText(/Твой взгляд всегда умеет сказать больше слов/i)).toBeInTheDocument();
  expect(screen.queryByText(/Этот день сияет для тебя/i)).not.toBeInTheDocument();
  expect(screen.getByText(/С Днём Рождения, Мама!/i)).toBeInTheDocument();
});

test('renders infinite drag album and css cake explosion finale', async () => {
  render(<App />);

  expect(screen.getByTestId('infinite-album-track')).toHaveAttribute('data-drag-ready', 'true');
  expect(screen.getByTestId('infinite-album-track')).toHaveAttribute('data-loop-mode', 'circular-inertia');
  expect(screen.getAllByRole('img', { name: /Фото из бесконечного альбома/i })).toHaveLength(photos.album.length * 3);
  expect(screen.getByTestId('css-birthday-cake')).toBeInTheDocument();
  expect(screen.getAllByTestId('cake-candle')).toHaveLength(3);

  await userEvent.click(screen.getByRole('button', { name: /Нажми на торт/i }));

  expect(screen.getAllByTestId('finale-particle')).toHaveLength(24);
  expect(screen.getByRole('img', { name: /Финальное фото мамы/i })).toHaveAttribute('src', expect.stringContaining('final.jpeg'));
});

test('uses local uploaded photo assets instead of placeholders', () => {
  expect(photos.hero).toContain('hero.jpeg');
  expect(photos.final).toContain('final.jpeg');
  expect(photos.gallery).toHaveLength(6);
  expect(photos.timeline).toHaveLength(6);
  expect(photos.album).toHaveLength(15);
  expect(JSON.stringify(photos)).not.toContain('picsum.photos');
});

test('wraps album movement around the middle loop in both directions', () => {
  expect(wrapCircularAlbumX(-790, 800)).toBe(-1590);
  expect(wrapCircularAlbumX(-810, 800)).toBe(-810);
  expect(wrapCircularAlbumX(-1610, 800)).toBe(-810);
});

test('maps memory card drag into clamped inner photo focus', () => {
  expect(getMemoryFocusFromDrag(0)).toBe(50);
  expect(getMemoryFocusFromDrag(35)).toBe(75);
  expect(getMemoryFocusFromDrag(70)).toBe(100);
  expect(getMemoryFocusFromDrag(140)).toBe(100);
  expect(getMemoryFocusFromDrag(-70)).toBe(0);
  expect(getMemoryFocusFromDrag(-140)).toBe(0);
});
