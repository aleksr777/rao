const weightPattern = /^\d{1,3}(?:[.,]\d*)?$/;

const numericWeight = (value: string) => Number(value.replace(',', '.'));

export const isWeightDraft = (value: string) =>
  value === '' || (weightPattern.test(value) && numericWeight(value) <= 300);

export const isValidWeight = (value: string) =>
  weightPattern.test(value) &&
  !/[.,]$/.test(value) &&
  numericWeight(value) >= 0.1 &&
  numericWeight(value) <= 300;

export const normalizeWeight = (value: string) => {
  const completed = value.replace(/[.,]$/, '');
  return isValidWeight(completed) ? completed : '';
};

export const formatWeight = (value?: string) =>
  value && isValidWeight(value) ? `${value.replace('.', ',')} кг` : '';
