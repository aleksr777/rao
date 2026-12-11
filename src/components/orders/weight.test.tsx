// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { WeightField } from './weight-field';
import { formatWeight, isValidWeight } from './weight';

afterEach(cleanup);

const Editor = () => {
  const [weight, setWeight] = useState('');
  return <WeightField value={weight} onChange={setWeight} />;
};

it('accepts 0.1–300 kg, supports decimal comma, and rejects values outside the range', () => {
  render(<Editor />);
  const input = screen.getByRole('textbox', { name: 'Масса тела' }) as HTMLInputElement;
  expect(input.inputMode).toBe('decimal');
  expect(input.parentElement?.textContent).toBe('кг');

  for (const invalid of ['-1', '301', '300.1', '1e2', 'abc']) {
    fireEvent.change(input, { target: { value: invalid } });
    expect(input.value).toBe('');
  }
  for (const valid of ['0.1', '0,1', '70.25', '300']) {
    fireEvent.change(input, { target: { value: valid } });
    expect(input.value).toBe(valid);
    expect(isValidWeight(valid)).toBe(true);
    expect(formatWeight(valid)).toBe(`${valid.replace('.', ',')} кг`);
  }
  fireEvent.change(input, { target: { value: '300.1' } });
  expect(input.value).toBe('300');

  fireEvent.change(input, { target: { value: '0' } });
  expect(input.value).toBe('0');
  fireEvent.blur(input);
  expect(input.value).toBe('');
  fireEvent.change(input, { target: { value: '0.09' } });
  fireEvent.blur(input);
  expect(input.value).toBe('');
});
