// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { RecipientEditModal } from './recipient-edit-modal';

vi.mock('../../storage/repositories/departments', () => ({
  loadDepartments: vi.fn(async () => [{ id: 1, name: 'ОРИТ' }]),
}));
vi.mock('../modal/modal', () => ({
  default: ({
    title,
    children,
    onDone,
  }: PropsWithChildren<{ title: string; onDone: () => void }>) => (
    <section role="dialog" aria-label={title}>
      {children}
      <button onClick={onDone}>Готово</button>
    </section>
  ),
}));
afterEach(cleanup);

it('saves edited patient details through the Done button', async () => {
  const onSave = vi.fn();
  const recipient = {
    id: 1,
    fullName: 'Иванов Иван Иванович',
    profile: { recipientBirthDate: '1980-01-01' },
    protocolCount: 0,
    registrationCount: 0,
    individualSelectionDirectionCount: 0,
    componentRequestCount: 0,
  };
  render(<RecipientEditModal recipient={recipient} onSave={onSave} onClose={vi.fn()} />);
  expect(screen.getByRole('dialog', { name: 'Данные пациента' })).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Фамилия, имя, отчество'), {
    target: { value: recipient.fullName },
  });
  fireEvent.change(screen.getByLabelText('Дата рождения'), {
    target: { value: '1990-02-03' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Показать ранее введённые отделения' }));
  fireEvent.click(await screen.findByRole('button', { name: 'ОРИТ' }));
  expect((screen.getByLabelText('Отделение') as HTMLInputElement).value).toBe('ОРИТ');
  fireEvent.click(screen.getByRole('button', { name: 'Готово' }));
  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ recipientBirthDate: '1990-02-03', department: 'ОРИТ' }),
    ),
  );
});
