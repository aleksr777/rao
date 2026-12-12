// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { TransfusionRegistration } from './transfusion-registration';
import { adoptCurrentRecipientFromValues } from '../../storage/repositories/current-recipient';

vi.mock('../../storage/repositories/registration-draft', () => ({
  loadRegistrationDraft: vi.fn(async () => ({
    values: {},
    registrationRecordId: null,
    updatedAt: 1,
  })),
  saveRegistrationDraft: vi.fn(async () => undefined),
  clearRegistrationDraft: vi.fn(async () => undefined),
}));
vi.mock('../../storage/sqlite/database-client', () => ({
  database: {
    listSavedOptions: vi.fn(async () => []),
    listDepartments: vi.fn(async () => []),
    listProtocolRecords: vi.fn(async () => [
      { id: 8, recipientId: 2, createdAt: 1, updatedAt: 1, values: { componentName: 'Плазма' } },
    ]),
  },
}));
vi.mock('../transfusion-protocol/recipient-database-modal', () => ({
  RecipientDatabaseModal: ({ onClose }: { onClose: () => void }) => (
    <section role="dialog" aria-label="Пациенты">
      <button type="button" onClick={onClose}>
        Закрыть список
      </button>
    </section>
  ),
}));

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.stubGlobal('matchMedia', () => ({ matches: true, addListener() {}, removeListener() {} }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.setAttribute('open', '');
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.removeAttribute('open');
      },
    },
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('restores checked protocols after the registration draft and patient have loaded', async () => {
  adoptCurrentRecipientFromValues({ recipientId: '2', recipientName: 'Тестовый пациент' });
  const first = render(<TransfusionRegistration />);
  const sheet = screen.getByRole('region', { name: 'Лист регистрации трансфузии' });
  await within(sheet).findByText('Тестовый пациент');
  fireEvent.click(screen.getByRole('button', { name: /Таблица регистрации трансфузий/ }));
  fireEvent.click(await screen.findByRole('checkbox'));
  first.unmount();

  render(<TransfusionRegistration />);
  const checkbox = (await screen.findByRole('checkbox')) as HTMLInputElement;
  expect(checkbox.checked).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Готово' }));
  expect(within(screen.getByRole('table')).getByText('Плазма')).toBeTruthy();
});

it('returns to registration recipient data after the recipient list closes', async () => {
  render(<TransfusionRegistration />);
  fireEvent.click(
    await screen.findByRole('button', { name: 'Данные пациента. Нажмите для заполнения' }),
  );
  const source = screen.getByRole('dialog', { name: 'Данные пациента' });
  expect(within(source).getByRole('status').textContent).toContain('Выберите пациента');
  expect(
    within(source).queryByRole('textbox', { name: 'Фамилия, имя, отчество пациента' }),
  ).toBeNull();
  expect(within(source).queryByText('Дата рождения')).toBeNull();
  expect(within(source).getByRole('button', { name: 'Новый пациент' })).toBeTruthy();
  fireEvent.click(within(source).getByRole('button', { name: 'База данных пациентов' }));
  expect(screen.queryByRole('dialog', { name: 'Данные пациента' })).toBeNull();
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Пациенты' })).getByText('Закрыть список'),
  );
  expect(screen.getByRole('dialog', { name: 'Данные пациента' })).toBeTruthy();
});
