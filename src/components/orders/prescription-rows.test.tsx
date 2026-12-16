// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { selectTestOrderPatient } from './order-test-patient';
import {
  administrationRoutes,
  hours,
  PRESCRIPTION_ROW_COUNT,
  prescriptionGroupId,
  prescriptionRowTitle,
} from './prescription-model';

vi.mock('../modal/modal', () => ({
  default: ({
    title,
    onClose,
    children,
  }: PropsWithChildren<{ title: string; onClose: () => void }>) => (
    <div role="dialog" aria-label={title}>
      <button onClick={onClose}>Закрыть</button>
      {children}
    </div>
  ),
}));

vi.mock('../../storage/repositories/saved-options', () => ({
  loadSavedOptions: vi.fn(async () => []),
  subscribeSavedOptions: () => () => undefined,
}));

beforeEach(selectTestOrderPatient);

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

const row = (index: number) =>
  document.querySelector<HTMLTableRowElement>(`[data-cell-group="${prescriptionGroupId(index)}"]`)!;
const close = () => fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
const fieldLabel = 'Наименование препарата и дозировка';
const open = async (index: number) => {
  await act(async () => {
    fireEvent.click(row(index).cells[3]);
  });
  return screen.getByRole('dialog', { name: prescriptionRowTitle(index) });
};

it('highlights only the hovered prescription row and opens every row independently', async () => {
  render(<BlankForm page="orders" />);
  fireEvent.mouseOver(row(4).cells[8]);
  expect([...document.querySelectorAll('[data-group-highlight]')]).toEqual([row(4)]);
  fireEvent.mouseOver(row(5).cells[1]);
  expect([...document.querySelectorAll('[data-group-highlight]')]).toEqual([row(5)]);
  for (let index = 0; index < PRESCRIPTION_ROW_COUNT; index++) {
    expect(await open(index)).toBeTruthy();
    close();
  }
}, 60000);

const editRow = async (index: number) => {
  const view = render(<BlankForm page="orders" />);
  const dialog = within(await open(index));
  const medication = dialog.getByRole('textbox', { name: fieldLabel });
  fireEvent.change(medication, { target: { value: 'Препарат А' } });
  if (index === 0) {
    const route = dialog.getByRole('textbox', { name: 'Способ введения' }) as HTMLInputElement;
    const toggle = dialog.getByRole('button', {
      name: 'Показать сохранённые варианты: Способ введения',
    });
    fireEvent.click(toggle);
    for (const option of administrationRoutes) {
      expect(dialog.getByRole('button', { name: option })).toBeTruthy();
    }
    fireEvent.click(dialog.getByRole('button', { name: administrationRoutes[0] }));
    expect(route.value).toBe(administrationRoutes[0]);
    expect(route.readOnly).toBe(true);
    fireEvent.click(toggle);
    fireEvent.click(
      dialog.getByRole('button', { name: 'Свой вариант — очистить поле: Способ введения' }),
    );
    expect(route.readOnly).toBe(false);
    fireEvent.change(route, { target: { value: 'через зонд' } });
  } else {
    expect(dialog.queryByRole('textbox', { name: 'Способ введения' })).toBeNull();
  }
  const times = within(dialog.getByRole('group', { name: 'Время введения' }));
  expect(times.getAllByRole('button').map((button) => button.textContent)).toEqual(
    hours.map((hour) => (hour === '00' ? '24' : hour) + ':00'),
  );
  expect(
    times
      .getAllByRole('button')
      .filter((button) => button.dataset.frequent === 'true')
      .map((button) => button.textContent),
  ).toEqual(['10:00', '12:00', '14:00', '18:00', '22:00', '24:00', '02:00', '06:00']);
  fireEvent.click(times.getByRole('button', { name: '24:00' }));
  fireEvent.click(times.getByRole('button', { name: '08:00' }));
  fireEvent.click(times.getByRole('button', { name: '07:00' }));
  fireEvent.click(times.getByRole('button', { name: '08:00' }));
  expect(times.getByRole('button', { name: '08:00' }).getAttribute('aria-pressed')).toBe('false');
  close();
  expect(row(index).cells[0].textContent).toContain(
    index === 0 ? 'Препарат А через зонд' : 'Препарат А',
  );
  expect(row(index).cells[24].textContent).toBe('н');
  expect(row(index).cells[17].textContent).toBe('н');
  expect(row(index).cells[1].textContent).toBe('');
  const other = within(await open(index + 1));
  expect((other.getByRole('textbox', { name: fieldLabel }) as HTMLInputElement).value).toBe('');
  expect(other.getByRole('button', { name: '07:00' }).getAttribute('aria-pressed')).toBe('false');
  close();
  expect(row((index + 18) % PRESCRIPTION_ROW_COUNT).cells[17].textContent).toBe('');
  view.unmount();
  render(<BlankForm page="orders" />);
  const restored = within(await open(index));
  expect((restored.getByRole('textbox', { name: fieldLabel }) as HTMLInputElement).value).toBe(
    'Препарат А',
  );
  expect(restored.queryByRole('textbox', { name: 'Способ введения' }) === null).toBe(index !== 0);
  expect(restored.getByRole('button', { name: '07:00' }).getAttribute('aria-pressed')).toBe('true');
  expect(restored.getByRole('button', { name: '24:00' }).getAttribute('aria-pressed')).toBe('true');
};
it.each([0, 18, 23])('edits row %i', editRow, 30000);
