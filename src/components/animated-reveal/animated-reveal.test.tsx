// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AnimatedReveal } from './animated-reveal';

const originalAnimate = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');
let animations: Array<{ finish: () => void; cancel: ReturnType<typeof vi.fn> }>;
beforeEach(() => {
  animations = [];
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () => new DOMRect(0, 0, 200, 64),
  );
  Object.defineProperty(HTMLElement.prototype, 'animate', {
    configurable: true,
    value: vi.fn(() => {
      let finish = () => undefined as void;
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });
      const cancel = vi.fn();
      animations.push({ finish, cancel });
      return { finished, cancel };
    }),
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  if (originalAnimate) Object.defineProperty(HTMLElement.prototype, 'animate', originalAnimate);
  else Reflect.deleteProperty(HTMLElement.prototype, 'animate');
});

const panel = (open: boolean) => (
  <AnimatedReveal open={open}>
    <button>Действие</button>
  </AnimatedReveal>
);
it('collapses smoothly while making closing controls inaccessible immediately', async () => {
  const { rerender, container } = render(panel(false));
  expect(screen.queryByRole('button')).toBeNull();
  rerender(panel(true));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  expect(screen.getByRole('button')).toBeDefined();
  expect(root.inert).toBe(false);
  await act(async () => animations[animations.length - 1]!.finish());
  expect(root.style.height).toBe('auto');
  rerender(panel(false));
  expect(root.inert).toBe(true);
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.getByText('Действие')).toBeDefined();
  await act(async () => animations[animations.length - 1]!.finish());
  expect(screen.queryByText('Действие')).toBeNull();
  expect(root.style.height).toBe('0px');
});

it('ignores a cancelled closing completion when the panel is reopened quickly', async () => {
  const { rerender } = render(panel(true));
  await act(async () => animations[animations.length - 1]!.finish());
  rerender(panel(false));
  const closing = animations[animations.length - 1]!;
  rerender(panel(true));
  expect(closing.cancel).toHaveBeenCalled();
  await act(async () => closing.finish());
  expect(screen.getByRole('button')).toBeDefined();
});

it('keeps the UI usable when the browser supports neither animation mechanism', () => {
  Reflect.deleteProperty(HTMLElement.prototype, 'animate');
  vi.stubGlobal('CSS', undefined);
  const { rerender, container } = render(panel(true));
  expect(screen.getByRole('button')).toBeDefined();
  expect(container.querySelector<HTMLElement>('[data-animated-reveal]')!.style.height).toBe('auto');
  rerender(panel(false));
  expect(screen.queryByText('Действие')).toBeNull();
});

const enableLegacyTransitions = () => {
  Reflect.deleteProperty(HTMLElement.prototype, 'animate');
  vi.stubGlobal('CSS', { supports: vi.fn(() => true) });
  vi.useFakeTimers();
};

it('animates opening and closing with CSS when animate is unavailable', () => {
  enableLegacyTransitions();
  const { rerender, container } = render(panel(false));
  rerender(panel(true));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  expect(root.dataset.animating).toBe('true');
  expect(root.style.transition).toContain('height');
  expect(root.style.height).toBe('64px');
  expect(root.style.opacity).toBe('1');
  act(() => {
    vi.advanceTimersByTime(250);
  });
  expect(root.style.height).toBe('auto');
  expect(root.style.transition).toBe('');

  rerender(panel(false));
  expect(root.dataset.animating).toBe('true');
  expect(root.inert).toBe(true);
  expect(root.style.height).toBe('0px');
  expect(root.style.opacity).toBe('0');
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.getByText('Действие')).toBeDefined();
  act(() => {
    vi.advanceTimersByTime(250);
  });
  expect(screen.queryByText('Действие')).toBeNull();
  expect(root.style.transition).toBe('');
});

it('cancels the legacy closing timer when reopened before it completes', () => {
  enableLegacyTransitions();
  const { rerender, container } = render(panel(true));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  act(() => {
    vi.advanceTimersByTime(250);
  });
  rerender(panel(false));
  act(() => {
    vi.advanceTimersByTime(100);
  });
  rerender(panel(true));
  act(() => {
    vi.advanceTimersByTime(150);
  });
  expect(screen.getByRole('button')).toBeDefined();
  expect(root.dataset.animating).toBe('true');
  act(() => {
    vi.advanceTimersByTime(100);
  });
  expect(root.style.height).toBe('auto');
  expect(screen.getByRole('button')).toBeDefined();
});

it('uses CSS transitions if the browser exposes an incomplete animation API', () => {
  enableLegacyTransitions();
  const cancel = vi.fn();
  Object.defineProperty(HTMLElement.prototype, 'animate', {
    configurable: true,
    value: vi.fn(() => ({ cancel })),
  });
  const { container } = render(panel(true));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  expect(cancel).toHaveBeenCalled();
  expect(root.style.transition).toContain('height');
  act(() => {
    vi.advanceTimersByTime(250);
  });
  expect(root.style.height).toBe('auto');
});

it('does not animate when reduced motion sets the duration to zero', () => {
  enableLegacyTransitions();
  const { rerender, container } = render(panel(false));
  const root = container.querySelector<HTMLElement>('[data-animated-reveal]')!;
  root.style.setProperty('--reveal-duration', '0ms');
  rerender(panel(true));
  expect(root.style.height).toBe('auto');
  expect(root.style.transition).toBe('');
  rerender(panel(false));
  expect(screen.queryByText('Действие')).toBeNull();
});
