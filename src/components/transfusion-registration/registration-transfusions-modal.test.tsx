// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { listProtocolRecords, type ProtocolRecord } from '../../storage/repositories/recipients';
import { RegistrationTransfusionsModal } from './registration-transfusions-modal';
import { buildRegistrationTransfusionRow } from './registration-transfusion-table';

vi.mock('../../storage/repositories/recipients', () => ({ listProtocolRecords: vi.fn() }));
vi.mock('../modal/use-modal-auto-height', () => ({ useModalAutoHeight: () => undefined }));
vi.mock('../modal/use-modal-behavior', () => ({
  useModalBehavior: (requestClose: () => void) => ({
    ref: (dialog: HTMLDialogElement | null) => dialog?.setAttribute('open', ''),
    requestClose,
    state: 'open',
  }),
}));
afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
});

const record = (id: number, date: string, [start, end]: [string, string]): ProtocolRecord => ({
  id,
  recipientId: 1,
  createdAt: id,
  updatedAt: 100 - id,
  values: {
    componentName: `Компонент ${id}`,
    transfusionDate: date,
    startTime: start,
    endTime: end,
  },
});
const earlier = record(9, '2026-01-31', ['23:00', '23:30']);
const morning = record(5, '2026-02-01', ['08:00', '10:30']);
const later = record(1, '2026-02-01', ['09:00', '10:00']);

const renderSelection = (values = {}) => {
  const props = { recipientId: 1, values, onApply: vi.fn(), onClose: vi.fn() };
  return { ...render(<RegistrationTransfusionsModal {...props} />), ...props };
};

it('retains the selection on reload and discards it on cancellation', async () => {
  vi.mocked(listProtocolRecords).mockResolvedValue([morning]);
  const first = renderSelection();
  fireEvent.click(await screen.findByRole('checkbox'));
  first.unmount();
  const restored = renderSelection();
  expect(((await screen.findByRole('checkbox')) as HTMLInputElement).checked).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Отмена' }));
  expect(restored.onApply).not.toHaveBeenCalled();
  expect(restored.onClose).toHaveBeenCalledOnce();
  restored.unmount();
  renderSelection();
  expect(((await screen.findByRole('checkbox')) as HTMLInputElement).checked).toBe(false);
});

it('lists newest protocols first but applies selected rows in chronological order', async () => {
  vi.mocked(listProtocolRecords).mockResolvedValue([later, morning, earlier]);
  const { onApply, onClose } = renderSelection();
  await waitFor(() => expect(screen.getAllByRole('checkbox')).toHaveLength(3));
  const checkboxes = screen.getAllByRole('checkbox');
  const apply = screen.getByRole('button', { name: 'Готово' }) as HTMLButtonElement;
  expect(apply.disabled).toBe(true);
  fireEvent.click(checkboxes[0]);
  expect(apply.disabled).toBe(false);
  fireEvent.click(checkboxes[0]);
  expect(apply.disabled).toBe(true);
  fireEvent.click(apply);
  expect(onApply).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
  expect(checkboxes.map((input) => input.closest('label')?.textContent)).toEqual([
    expect.stringContaining('Компонент 1'),
    expect.stringContaining('Компонент 5'),
    expect.stringContaining('Компонент 9'),
  ]);
  expect(checkboxes[1].closest('label')?.textContent).toContain('01.02.2026 08:00');
  for (const input of [...checkboxes].reverse()) fireEvent.click(input);
  expect(apply.disabled).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Готово' }));
  const rows = JSON.parse(onApply.mock.calls[0][0].registrationTransfusionRows);
  expect(rows.map((row: { protocolId: number }) => row.protocolId)).toEqual([9, 5, 1]);
  expect(onClose).toHaveBeenCalledOnce();
});

it('interleaves retained snapshot rows with selected protocols by their transfusion time', async () => {
  vi.mocked(listProtocolRecords).mockResolvedValue([later, earlier]);
  const { onApply } = renderSelection({
    registrationTransfusionRows: JSON.stringify([buildRegistrationTransfusionRow(morning)]),
  });
  await waitFor(() => expect(screen.getAllByRole('checkbox')).toHaveLength(2));
  for (const input of screen.getAllByRole('checkbox')) fireEvent.click(input);
  fireEvent.click(screen.getByRole('button', { name: 'Готово' }));
  const rows = JSON.parse(onApply.mock.calls[0][0].registrationTransfusionRows);
  expect(rows.map((row: { protocolId: number }) => row.protocolId)).toEqual([9, 5, 1]);
});

it('places legacy records without dates last and uses ending time only when start is absent', async () => {
  vi.mocked(listProtocolRecords).mockResolvedValue([
    record(4, '', ['07:00', '']),
    record(3, '2026-02-01', ['', '']),
    record(2, '2026-02-01', ['', '08:30']),
    later,
  ]);
  renderSelection();
  await waitFor(() => expect(screen.getAllByRole('checkbox')).toHaveLength(4));
  expect(
    screen.getAllByRole('checkbox').map((input) => input.closest('label')?.textContent),
  ).toEqual([
    expect.stringContaining('Компонент 1'),
    expect.stringContaining('Компонент 2'),
    expect.stringContaining('Компонент 3'),
    expect.stringContaining('Компонент 4'),
  ]);
});
