// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { PatientDetailsForm, type PatientDetailsValues } from './patient-details-form';
import { isValidStayDay } from './stay-day';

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

it('allows only whole-number stay days from 1 to 9999', () => {
  const Editor = () => {
    const [stayDay, setStayDay] = useState('');
    return (
      <PatientDetailsForm
        values={{ ...emptyValues, stayDay }}
        onChange={(field, value) => {
          if (field === 'stayDay') setStayDay(value);
        }}
      />
    );
  };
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
  }
  fireEvent.change(input, { target: { value: '10000' } });
  expect(input.value).toBe('9999');
  fireEvent.change(input, { target: { value: '' } });
  expect(input.value).toBe('');
});
