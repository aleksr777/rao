// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { navigate, renderApp } from '../blood-requests/component-selection.fixture';

it('opens registration from the ward menu and restores the active form on reload', async () => {
  window.history.replaceState(null, '', '#/orders');
  const app = await renderApp();
  const toggle = () => screen.getByRole('button', { name: 'Трансфузия' });
  const wardToggle = () => screen.getByRole('button', { name: 'Реанимация' });
  const links = () => within(screen.getByRole('navigation')).getAllByRole('link');
  const registration = 'Лист регистрации трансфузии';
  expect(wardToggle().getAttribute('aria-expanded')).toBe('true');
  expect(links().map((link) => link.textContent)).toEqual(['Дневники', 'Назначения']);
  fireEvent.click(wardToggle());
  expect(screen.queryByRole('link', { name: 'Назначения' })).toBeNull();
  fireEvent.click(wardToggle());
  fireEvent.click(toggle());
  expect(
    links()
      .slice(2)
      .map((link) => link.textContent),
  ).toEqual([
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
  fireEvent.click(toggle());
  fireEvent.click(wardToggle());
  expect(links()).toHaveLength(2);
  await navigate('Дневники', 'diaries');
  expect(screen.queryByRole('region', { name: registration })).toBeNull();
}, 10000);
