// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { RecipientHistoryPanel } from './recipient-history-panel';
import { props, recipient } from './recipient-history-panel.fixture';
import { emptyOrderForm } from '../orders/order-workspace-model';

const state = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('../../storage/sqlite/database-client', () => ({
  database: { listOrderRecords: state.list },
}));
vi.mock('../orders/order-archive-preview', () => ({
  OrderArchivePreview: ({ record }: { record: { id: number } }) => (
    <div>Просмотр назначений {record.id}</div>
  ),
}));

afterEach(cleanup);

it('expands one archive section at a time and restores it when returning from a category', () => {
  render(<RecipientHistoryPanel {...props()} recipient={{ ...recipient, orderCount: 2 }} />);
  const ward = within(screen.getByRole('region', { name: 'Реанимация' }));
  const transfusion = within(screen.getByRole('region', { name: 'Трансфузия' }));
  expect(ward.queryByRole('button', { name: /^Дневники/ })).toBeNull();
  expect(transfusion.queryByRole('button', { name: /^Протоколы/ })).toBeNull();
  const wardToggle = ward.getByRole('button', { name: 'Реанимация' });
  const reveal = document.getElementById(wardToggle.getAttribute('aria-controls')!)!;
  expect(reveal.hasAttribute('data-animated-reveal')).toBe(true);
  expect(reveal.getAttribute('aria-hidden')).toBe('true');
  fireEvent.click(wardToggle);
  expect(reveal.getAttribute('aria-hidden')).toBe('false');
  expect((ward.getByRole('button', { name: /^Дневники/ }) as HTMLButtonElement).disabled).toBe(
    true,
  );
  expect(ward.getByRole('button', { name: /^Назначения/ }).textContent).toContain('Сохранено: 2');
  fireEvent.click(transfusion.getByRole('button', { name: 'Трансфузия' }));
  expect(ward.queryByRole('button', { name: /^Назначения/ })).toBeNull();
  expect(reveal.getAttribute('aria-hidden')).toBe('true');
  expect(reveal.inert).toBe(true);
  expect(transfusion.getAllByRole('button')).toHaveLength(5);
  fireEvent.click(transfusion.getByRole('button', { name: 'Трансфузия' }));
  expect(transfusion.queryByRole('button', { name: /^Протоколы/ })).toBeNull();
  fireEvent.click(transfusion.getByRole('button', { name: 'Трансфузия' }));
  fireEvent.click(transfusion.getByRole('button', { name: /^Протоколы трансфузии/ }));
  expect(screen.getByRole('list', { name: 'Сохранённые бланки' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '← К категориям' }));
  expect(screen.getByRole('button', { name: 'Трансфузия', expanded: true })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Реанимация', expanded: false })).toBeTruthy();
});

it('loads the selected patient archive and previews the saved order without editing it', async () => {
  const form = emptyOrderForm(null, '2026-12-16');
  state.list.mockResolvedValue([{ id: 8, recipientId: recipient.id, form, updatedAt: 1 }]);
  render(<RecipientHistoryPanel {...props()} recipient={{ ...recipient, orderCount: 1 }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Реанимация' }));
  fireEvent.click(screen.getByRole('button', { name: /^Назначения/ }));
  expect(await screen.findByText('Назначения на 16.12.2026')).toBeTruthy();
  expect(state.list).toHaveBeenCalledWith(recipient.id);
  fireEvent.click(screen.getByRole('button', { name: 'Посмотреть' }));
  expect(screen.getByText('Просмотр назначений 8')).toBeTruthy();
});
