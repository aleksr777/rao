// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BlankForm } from '../blank-form';
import { orderGroupTitles } from './order-group-titles';

vi.mock('../modal/modal', () => ({
  default: ({ title, onClose }: { title: string; onClose: () => void }) => (
    <div role="dialog" aria-label={title}>
      <button onClick={onClose}>Закрыть</button>
    </div>
  ),
}));

afterEach(cleanup);

it('opens an empty modal with the screenshot title for each of the nine groups', () => {
  render(<BlankForm page="orders" />);
  for (const [group, title] of Object.entries(orderGroupTitles)) {
    const element = document.querySelector<HTMLElement>(`[data-cell-group="${group}"]`);
    expect(element, group).not.toBeNull();
    fireEvent.click(element!);
    expect(screen.getByRole('dialog', { name: title })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  }
  expect(document.querySelectorAll('.blank-sheets > section')).toHaveLength(3);
});
