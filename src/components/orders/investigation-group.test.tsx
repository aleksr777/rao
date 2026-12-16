// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { BlankForm } from '../blank-form';
import { selectTestOrderPatient } from './order-test-patient';

vi.mock('../modal/modal', () => ({
  default: ({ title }: { title: string }) => <div role="dialog" aria-label={title} />,
}));

beforeEach(selectTestOrderPatient);

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

it('keeps the fluid-balance table outside the investigations group', () => {
  render(<BlankForm page="orders" />);
  const tables = document.querySelectorAll('.investigations[data-cell-group="investigations"]');
  expect(tables).toHaveLength(2);
  const balance = screen.getByRole('table', { name: 'Гидробаланс' });
  fireEvent.mouseOver(balance.querySelector('td')!);
  expect(document.querySelector('[data-group-highlight]')).toBeNull();
  fireEvent.click(balance.querySelector('td')!);
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.mouseOver(tables[0].querySelector('td')!);
  expect(tables[0].hasAttribute('data-group-highlight')).toBe(true);
  expect(tables[1].hasAttribute('data-group-highlight')).toBe(true);
  expect(balance.hasAttribute('data-group-highlight')).toBe(false);
  fireEvent.click(tables[1].querySelector('td')!);
  expect(screen.getByRole('dialog', { name: 'Назначение исследований' })).toBeTruthy();
});
