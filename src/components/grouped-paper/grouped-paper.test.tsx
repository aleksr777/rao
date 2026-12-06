// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { GroupedPaper } from './grouped-paper';

afterEach(cleanup);

it('moves the highlight across whole groups and opens only the selected group', () => {
  const openGroup = vi.fn();
  render(
    <GroupedPaper className="paper" readOnly={false} onOpenGroup={openGroup}>
      <table>
        <tbody data-cell-group="prescriptions">
          <tr>
            <th role="button" tabIndex={0}>
              Назначения
            </th>
            <td>08</td>
          </tr>
          <tr>
            <th>Строка 2</th>
            <td>09</td>
          </tr>
        </tbody>
        <tbody data-cell-group="dispenser">
          <tr>
            <th role="button" tabIndex={0}>
              Дозатор
            </th>
            <td>10</td>
          </tr>
        </tbody>
      </table>
    </GroupedPaper>,
  );
  const first = screen.getByText('08');
  const second = screen.getByText('10');
  fireEvent.mouseOver(first);
  expect(document.querySelectorAll('[data-group-highlight=""]')).toHaveLength(1);
  expect(first.closest('tbody')?.hasAttribute('data-group-highlight')).toBe(true);
  fireEvent.mouseMove(second);
  expect(first.closest('tbody')?.hasAttribute('data-group-highlight')).toBe(false);
  expect(second.closest('tbody')?.hasAttribute('data-group-highlight')).toBe(true);
  fireEvent.click(first);
  expect(openGroup).toHaveBeenLastCalledWith('prescriptions');
  fireEvent.keyDown(screen.getByText('Дозатор'), { key: 'Enter' });
  expect(openGroup).toHaveBeenLastCalledWith('dispenser');
  fireEvent.mouseLeave(second.closest('.paper')!);
  expect(document.querySelector('[data-group-highlight]')).toBeNull();
});
