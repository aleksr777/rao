export const PRESCRIPTION_ROW_COUNT = 18;

export const hours = Array.from({ length: 24 }, (_, i) => String((i + 8) % 24).padStart(2, '0'));

export const prescriptionGroupId = (row: number) => `prescriptions:${row}`;

export const getPrescriptionRow = (group: unknown): number | null => {
  if (group === 'prescriptions') return 0;
  if (typeof group !== 'string') return null;
  const match = /^prescriptions:(\d+)$/.exec(group);
  if (!match) return null;
  const row = Number(match[1]);
  return row < PRESCRIPTION_ROW_COUNT && prescriptionGroupId(row) === group ? row : null;
};

export const administrationRoutes = [
  'внутривенно болюсно',
  'внутривенно капельно',
  'внутримышечно',
  'внутрь',
  'ингаляция',
  'ингаляция через небулайзер',
];

export type Prescription = {
  medication: string;
  route: string;
  hours: string[];
};

export const emptyPrescription: Prescription = { medication: '', route: '', hours: [] };

const isPrescription = (value: unknown): value is Prescription => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<Prescription>;
  return (
    typeof item.medication === 'string' &&
    typeof item.route === 'string' &&
    Array.isArray(item.hours) &&
    item.hours.every((hour) => hours.includes(hour))
  );
};

export const isPrescriptionDrafts = (value: unknown): value is Record<string, Prescription> =>
  Boolean(value) &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.values(value as object).every(isPrescription);
