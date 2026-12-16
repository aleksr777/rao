// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { prescriptionGroupId, prescriptionRowTitle } from './prescription-model';
import { selectTestOrderPatient } from './order-test-patient';

vi.mock('../modal/modal', () => ({
  default: ({
    title,
    onClose,
    children,
  }: PropsWithChildren<{ title: string; onClose: () => void }>) => (
    <div role="dialog" aria-label={title}>
      <button onClick={onClose}>Закрыть</button>
      {children}
      <button onClick={onClose}>Готово</button>
    </div>
  ),
}));

beforeEach(selectTestOrderPatient);

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

const row = (index: number) =>
  document.querySelector(`th[data-cell-group="${prescriptionGroupId(index)}"]`)!.closest('tr')!;

const open = (index: number) => {
  fireEvent.click(row(index).cells[0]);
  return within(screen.getByRole('dialog', { name: prescriptionRowTitle(index) }));
};

const fieldLabel = 'Наименование препарата и дозировка';

it.each([0, 18, 23])(
  'remembers hours only while editing an empty row %i',
  (index) => {
    const view = render(<BlankForm page="orders" />);
    let dialog = open(index);
    const input = () => dialog.getByRole('textbox', { name: fieldLabel });
    const hour = () => dialog.getByRole('button', { name: '10:00' }) as HTMLButtonElement;
    const cell = () => row(index).cells[3];

    expect(hour().disabled).toBe(true);
    fireEvent.change(input(), { target: { value: 'Препарат А' } });
    fireEvent.click(hour());
    expect(cell().textContent).toBe('н');

    fireEvent.change(input(), { target: { value: '' } });
    expect(cell().textContent).toBe('');
    expect(cell().dataset.prescriptionHour).toBeUndefined();
    expect(hour().disabled).toBe(true);
    expect(hour().getAttribute('aria-pressed')).toBe('false');
    fireEvent.change(input(), { target: { value: '  ' } });
    fireEvent.change(input(), { target: { value: 'Препарат А, уточнение дозы' } });
    expect(hour().getAttribute('aria-pressed')).toBe('true');
    expect(cell().textContent).toBe('н');

    fireEvent.change(input(), { target: { value: ' ' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Готово' }));
    expect(cell().textContent).toBe('');
    dialog = open(index);
    fireEvent.change(input(), { target: { value: 'Другой препарат' } });
    expect(hour().getAttribute('aria-pressed')).toBe('false');
    expect(cell().textContent).toBe('');

    fireEvent.click(hour());
    fireEvent.change(input(), { target: { value: '' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Закрыть' }));
    view.unmount();
    render(<BlankForm page="orders" />);
    dialog = open(index);
    fireEvent.change(input(), { target: { value: 'Новое назначение' } });
    expect(hour().getAttribute('aria-pressed')).toBe('false');
    expect(cell().textContent).toBe('');
  },
  30000,
);
