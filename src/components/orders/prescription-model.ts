import { orderGroupTitles } from './order-group-titles';

export const prescriptionSections = [
  { group: 'prescriptions', label: 'Назначения:', start: 0, count: 18 },
  { group: 'dispenser', label: 'Дозатор:', start: 18, count: 5 },
  { group: 'infusion', label: 'Инфузия:', start: 23, count: 10 },
] as const;

export const PRESCRIPTION_ROW_COUNT = prescriptionSections.reduce(
  (total, section) => total + section.count,
  0,
);

export const hours = Array.from({ length: 24 }, (_, i) => String((i + 8) % 24).padStart(2, '0'));

export const togglePrescriptionHour = (selected: string[], hour: string) =>
  hours.includes(hour)
    ? hours.filter((item) => (item === hour ? !selected.includes(item) : selected.includes(item)))
    : selected;

const getSection = (row: number) => {
  const section = prescriptionSections.find(
    ({ start, count }) => row >= start && row < start + count,
  );
  if (!section) throw new RangeError('Неизвестная строка назначения');
  return section;
};

// Preserve legacy administration routes in the free-text main prescription.
export const prescriptionText = (row: number, value: Prescription) =>
  [value.medication, getSection(row).group === 'prescriptions' ? value.route : '']
    .filter(Boolean)
    .join(' ');

export const prescriptionGroupId = (row: number) => {
  const { group, start } = getSection(row);
  return `${group}:${row - start}`;
};

export const prescriptionRowTitle = (row: number) => {
  const { group, start } = getSection(row);
  return `${orderGroupTitles[group]}: строка ${row - start + 1}`;
};

export const getPrescriptionRow = (group: unknown): number | null => {
  if (typeof group !== 'string') return null;
  const section = prescriptionSections.find(
    (item) => group === item.group || group.startsWith(item.group + ':'),
  );
  if (!section) return null;
  if (group === section.group) return section.start;
  const localRow = Number(group.slice(section.group.length + 1));
  if (!Number.isInteger(localRow) || localRow < 0 || localRow >= section.count) return null;
  const row = section.start + localRow;
  return prescriptionGroupId(row) === group ? row : null;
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
