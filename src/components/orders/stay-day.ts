export const isValidStayDay = (value: string) => /^[1-9]\d{0,3}$/.test(value);

export const formatStayDay = (value?: string) =>
  value && isValidStayDay(value) ? `${value}-е сутки` : '';
