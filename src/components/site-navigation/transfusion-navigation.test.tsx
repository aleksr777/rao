// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { navigate, renderApp } from '../blood-requests/component-selection.fixture';

it('keeps only one menu section open and restores the active section on navigation', async () => {
  window.history.replaceState(null, '', '#/orders');
  const app = await renderApp();
  const toggle = () => screen.getByRole('button', { name: 'Трансфузия' });
  const wardToggle = () => screen.getByRole('button', { name: 'Реанимация' });
  const links = () => within(screen.getByRole('navigation')).getAllByRole('link');
  const registration = 'Лист регистрации трансфузии';
  expect(wardToggle().getAttribute('aria-expanded')).toBe('true');
  const wardReveal = document.getElementById(wardToggle().getAttribute('aria-controls')!)!;
  const transfusionReveal = document.getElementById(toggle().getAttribute('aria-controls')!)!;
  expect(wardReveal.hasAttribute('data-animated-reveal')).toBe(true);
  expect(transfusionReveal.hasAttribute('data-animated-reveal')).toBe(true);
  expect(wardReveal.getAttribute('aria-hidden')).toBe('false');
  expect(transfusionReveal.getAttribute('aria-hidden')).toBe('true');
  expect(links().map((link) => link.textContent)).toEqual(['Дневники', 'Назначения']);
  fireEvent.click(wardToggle());
  expect(screen.queryByRole('link', { name: 'Назначения' })).toBeNull();
  expect(wardReveal.getAttribute('aria-hidden')).toBe('true');
  expect(wardReveal.inert).toBe(true);
  fireEvent.click(wardToggle());
  fireEvent.click(toggle());
  expect(wardToggle().getAttribute('aria-expanded')).toBe('false');
  expect(toggle().getAttribute('aria-expanded')).toBe('true');
  expect(links().map((link) => link.textContent)).toEqual([
    'Протокол трансфузии',
    registration,
    'Заявка в трансфузиологический кабинет',
    'Направление на индивидуальный подбор',
  ]);
  await navigate(registration, 'registration');
  const sheet = await screen.findByRole('region', { name: registration }, { timeout: 5000 });
  expect(await within(sheet).findByText('Тестовый пациент')).toBeTruthy();
  app.unmount();
  await renderApp();
  expect(toggle().getAttribute('aria-expanded')).toBe('true');
  expect(wardToggle().getAttribute('aria-expanded')).toBe('false');
  expect(screen.getByRole('link', { name: registration }).getAttribute('aria-current')).toBe(
    'page',
  );
  fireEvent.click(wardToggle());
  expect(toggle().getAttribute('aria-expanded')).toBe('false');
  expect(wardToggle().getAttribute('aria-expanded')).toBe('true');
  expect(links()).toHaveLength(2);
  await navigate('Дневники', 'diaries');
  expect(screen.queryByRole('region', { name: registration })).toBeNull();
  window.history.replaceState(null, '', '#/registration');
  fireEvent(window, new HashChangeEvent('hashchange'));
  await screen.findByRole('link', { name: registration });
  expect(toggle().getAttribute('aria-expanded')).toBe('true');
  expect(wardToggle().getAttribute('aria-expanded')).toBe('false');
}, 10000);
