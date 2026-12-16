// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { navigate, renderApp } from './component-selection.fixture';

vi.mock('../transfusion-protocol/recipient-database-modal', () => ({
  RecipientDatabaseModal: ({ onClose }: { onClose: () => void }) => (
    <section role="dialog" aria-label="Пациенты">
      <button type="button" onClick={onClose}>
        Закрыть список
      </button>
    </section>
  ),
}));

const openRecipientListAndReturn = (title: string) => {
  const source = screen.getByRole('dialog', { name: title });
  fireEvent.click(within(source).getByRole('button', { name: 'База данных пациентов' }));
  expect(screen.queryByRole('dialog', { name: title })).toBeNull();
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Пациенты' })).getByText('Закрыть список'),
  );
  expect(screen.getByRole('dialog', { name: title })).toBeTruthy();
};

it('returns to general transfusion data after closing the recipient list', async () => {
  await renderApp();
  fireEvent.click(document.querySelector('[data-cell-group="general"]')!);
  openRecipientListAndReturn('Общие данные о трансфузии');
});

it('returns to recipient data in the component request', async () => {
  await renderApp();
  await navigate('Заявка в трансфузиологический кабинет', 'component-request');
  const cells = screen
    .getByRole('table', { name: 'Графы 1–12 заявки' })
    .querySelectorAll('tbody td');
  fireEvent.click(cells[4]);
  openRecipientListAndReturn('Данные пациента');
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Данные пациента' })).getByText('Close modal'),
  );
  fireEvent.click(screen.getByRole('button', { name: 'База данных пациентов' }));
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Пациенты' })).getByText('Закрыть список'),
  );
  expect(screen.queryByRole('dialog', { name: 'Данные пациента' })).toBeNull();
});

it('returns to recipient data in the individual selection direction', async () => {
  await renderApp();
  await navigate('Направление на индивидуальный подбор', 'summary-request');
  fireEvent.click(screen.getAllByText('Ф.И.О. пациента:')[0]);
  openRecipientListAndReturn('Данные пациента');
});
