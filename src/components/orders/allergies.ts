export type AllergyStatus = '' | 'none' | 'detected';

export const formatAllergies = (
  status: AllergyStatus | undefined,
  description: string | undefined,
) => {
  if (status === 'none') return 'не выявлены';
  if (status === 'detected') return description?.trim() ?? '';
  return '';
};
