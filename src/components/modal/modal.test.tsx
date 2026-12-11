// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Modal from './modal';

vi.mock('./use-modal-auto-height', () => ({ useModalAutoHeight: () => undefined }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn(() => 1),
  );
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('ignores background clicks and closes with the cross or Escape', () => {
  const onClose = vi.fn();
  const view = render(
    <Modal title="Тест" onClose={onClose}>
      Содержимое
    </Modal>,
  );
  const dialog = document.querySelector('dialog')!;
  fireEvent.click(dialog);
  fireEvent.click(screen.getByText('Содержимое'));
  act(() => vi.advanceTimersByTime(200));
  expect(onClose).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
  act(() => vi.advanceTimersByTime(160));
  expect(onClose).toHaveBeenCalledOnce();
  view.unmount();

  const nextClose = vi.fn();
  render(
    <Modal title="Ещё одно" onClose={nextClose}>
      Данные
    </Modal>,
  );
  const nextDialog = document.querySelector('dialog')!;
  const cancel = new Event('cancel', { bubbles: false, cancelable: true });
  fireEvent(nextDialog, cancel);
  expect(cancel.defaultPrevented).toBe(true);
  act(() => vi.advanceTimersByTime(160));
  expect(nextClose).toHaveBeenCalledOnce();
});

it('shows Done in the footer and optional Cancel, with consistent button colors', () => {
  const onClose = vi.fn();
  const onDone = vi.fn();
  render(
    <Modal title="Форма" onClose={onClose} onDone={onDone} showCancel>
      Текст
    </Modal>,
  );
  const footer = document.querySelector('dialog > div:last-child')!;
  const done = screen.getByRole('button', { name: 'Готово' });
  const cancel = screen.getByRole('button', { name: 'Отмена' });
  expect(footer.contains(done)).toBe(true);
  expect(footer.contains(cancel)).toBe(true);
  expect(done.className).toContain('ui-primary-button');
  expect(cancel.className).toContain('ui-secondary-button');
  fireEvent.click(done);
  expect(onDone).toHaveBeenCalledOnce();
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(cancel);
  act(() => vi.advanceTimersByTime(160));
  expect(onClose).toHaveBeenCalledOnce();
});
