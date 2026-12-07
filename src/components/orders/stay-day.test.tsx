// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { PatientDetailsForm, type PatientDetailsValues } from './patient-details-form';
import { formatStayDay, isValidStayDay } from './stay-day';

afterEach(cleanup);

const emptyValues: PatientDetailsValues = {
  medicalRecordNumber: '',
  fullName: '',
  birthDate: '',
  diagnosis: '',
  date: '',
  stayDay: '',
  age: '',
  weight: '',
  allergies: '',
};

const Editor = () => {
  const [values, setValues] = useState(emptyValues);
  return (
    <PatientDetailsForm
      values={values}
      onChange={(field, value) => setValues((previous) => ({ ...previous, [field]: value }))}
    />
  );
};

it('allows only whole-number stay days from 1 to 9999 and formats the suffix', () => {
  render(<Editor />);
  const input = screen.getByRole('textbox', { name: 'Пребывает в РАО, сутки' }) as HTMLInputElement;
  expect(input.inputMode).toBe('numeric');
  expect(input.maxLength).toBe(4);
  for (const invalid of ['0', '-1', '1.5', '12a', '0001', '10000']) {
    fireEvent.change(input, { target: { value: invalid } });
    expect(input.value).toBe('');
    expect(isValidStayDay(invalid)).toBe(false);
  }
  for (const valid of ['1', '9999']) {
    fireEvent.change(input, { target: { value: valid } });
    expect(input.value).toBe(valid);
    expect(isValidStayDay(valid)).toBe(true);
    expect(screen.getByRole('status', { name: 'Сутки пребывания' }).textContent).toBe(
      `${valid}-е сутки`,
    );
    expect(formatStayDay(valid)).toBe(`${valid}-е сутки`);
  }
  fireEvent.change(input, { target: { value: '10000' } });
  expect(input.value).toBe('9999');
  fireEvent.change(input, { target: { value: '' } });
  expect(input.value).toBe('');
  expect(screen.queryByRole('status', { name: 'Сутки пребывания' })).toBeNull();
});

it('inserts the current date using the existing calendar button', () => {
  render(<Editor />);
  const date = screen.getByRole('textbox', { name: 'Дата' }) as HTMLInputElement;
  fireEvent.click(screen.getAllByRole('button', { name: 'Выбрать дату' })[0]);
  const picker = screen.getByRole('dialog', { name: 'Выбор даты' });
  fireEvent.click(within(picker).getByRole('button', { name: /^Сегодня/ }));
  const today = new Date();
  expect(date.value).toBe(
    `${String(today.getDate()).padStart(2, '0')}.${String(today.getMonth() + 1).padStart(2, '0')}.${today.getFullYear()}`,
  );
});
