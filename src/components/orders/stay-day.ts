import { dateParts } from '../form-input/temporal-value';

const calendarDay = (value: string) => {
  const parts = dateParts(value);
  if (!parts) return null;
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  return date.getTime() / 86_400_000;
};

export const calculateStayDay = (admissionDate: string, ordersDate: string) => {
  const admissionDay = calendarDay(admissionDate);
  const ordersDay = calendarDay(ordersDate);
  if (admissionDay === null || ordersDay === null || ordersDay < admissionDay) return '';
  return String(ordersDay - admissionDay + 1);
};

export const formatStayDay = (value?: string) => (value ? `${value}-е сутки` : '');
