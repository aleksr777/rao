// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { adoptCurrentRecipientFromValues } from '../../storage/repositories/current-recipient';
import { BlankForm } from '../blank-form';
import { RecipientToolbar } from './recipient-toolbar';

const name = 'Тестовый пациент';
const abo = 'B(III)';
const rh = 'Rh(-)';

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
  window.localStorage.clear();
});

it.each(['diaries', 'orders'] as const)('omits blood group from the %s toolbar', (page) => {
  adoptCurrentRecipientFromValues({
    recipientId: '1',
    recipientName: name,
    recipientAbo: abo,
    recipientRh: rh,
  });
  render(<BlankForm page={page} />);
  const button = screen.getByRole('button', { name: new RegExp(name) });
  expect(button.textContent).not.toContain(abo);
  expect(button.textContent).not.toContain(rh);
  expect(button.querySelector('.current-recipient-summary__blood-group')).toBeNull();
  expect(screen.getByRole('button', { name: 'База данных пациентов' })).toBeTruthy();
});

it('retains the blood group in the shared transfusion toolbar', () => {
  render(
    <RecipientToolbar
      recipientName={name}
      recipientAbo={abo}
      recipientRh={rh}
      currentRecipientAvailable
      onOpenRecipients={vi.fn()}
    />,
  );
  expect(screen.getByRole('button', { name: new RegExp(name) }).textContent).toContain(
    `${abo} ${rh}`,
  );
});
