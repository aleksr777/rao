// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PropsWithChildren } from 'react';
import { BlankForm } from '../blank-form';
import { useOrderWorkspace } from './use-order-workspace';
import { selectTestOrderPatient } from './order-test-patient';
import { emptyOrderForm } from './order-workspace-model';
import { isOrderForm } from './order-workspace-validation';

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

beforeEach(selectTestOrderPatient);
afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

it('edits both notes independently and restores the printed text after remount', () => {
  const view = render(<BlankForm page="orders" />);
  const fields = [
    ['nutrition', 'Питание', 'Энтеральное питание\nПо переносимости'],
    ['respiratorySupport', 'Респираторная поддержка', 'Кислородотерапия'],
  ];
  for (const [group, title, value] of fields) {
    fireEvent.click(document.querySelector(`[data-cell-group="${group}"]`)!);
    const dialog = within(screen.getByRole('dialog', { name: title }));
    fireEvent.change(dialog.getByRole('textbox', { name: title }), { target: { value } });
    fireEvent.click(dialog.getByRole('button', { name: 'Закрыть' }));
    expect(document.querySelector(`[data-cell-group="${group}"]`)?.textContent).toContain(value);
  }
  view.unmount();
  render(<BlankForm page="orders" />);
  for (const [group, , value] of fields)
    expect(document.querySelector(`[data-cell-group="${group}"]`)?.textContent).toContain(value);
});

it('keeps notes separate by patient and date and accepts old records without notes', () => {
  expect(isOrderForm(emptyOrderForm(null))).toBe(true);
  expect(isOrderForm({ ...emptyOrderForm(null), nutrition: 123 })).toBe(false);
  const { result } = renderHook(() => useOrderWorkspace(true));
  act(() => {
    result.current.patient.change('date', '2026-12-15');
    result.current.notes.change('nutrition', 'Питание А');
    result.current.notes.change('respiratorySupport', 'Поддержка А');
  });
  act(() => result.current.patient.change('date', '2026-12-16'));
  expect(result.current.notes.values).toEqual({ nutrition: '', respiratorySupport: '' });
  act(() => result.current.patient.change('date', '2026-12-15'));
  expect(result.current.notes.values).toEqual({
    nutrition: 'Питание А',
    respiratorySupport: 'Поддержка А',
  });
  act(() => result.current.selectRecipient({ id: 2, fullName: 'Другой пациент', profile: {} }));
  expect(result.current.notes.values).toEqual({ nutrition: '', respiratorySupport: '' });
});
