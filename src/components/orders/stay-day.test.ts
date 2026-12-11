import { expect, it } from 'vitest';
import { calculateStayDay, formatStayDay } from './stay-day';

it.each([
  ['2026-12-01', '2026-12-01', '1'],
  ['2026-12-01', '2026-12-02', '2'],
  ['2026-12-01', '2026-12-04', '4'],
  ['2026-01-31', '2026-02-01', '2'],
  ['2024-02-28', '2024-03-01', '3'],
  ['2025-12-31', '2026-01-01', '2'],
  ['2026-03-28', '2026-03-30', '3'],
  ['', '2026-12-04', ''],
  ['2026-12-01', '', ''],
  ['2026-12-04', '2026-12-01', ''],
  ['2026-02-30', '2026-03-01', ''],
])('calculates the inclusive calendar stay from %s to %s', (admission, orders, expected) => {
  const day = calculateStayDay(admission, orders);
  expect(day).toBe(expected);
  expect(formatStayDay(day)).toBe(expected ? `${expected}-е сутки` : '');
});
