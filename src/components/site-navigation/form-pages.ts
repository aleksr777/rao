export const wardPages = [
  { id: 'diaries', label: 'Дневники' },
  { id: 'orders', label: 'Назначения' },
] as const;

export const transfusionPages = [
  { id: 'protocol', label: 'Протокол трансфузии' },
  { id: 'registration', label: 'Лист регистрации трансфузии' },
  { id: 'component-request', label: 'Заявка в трансфузиологический кабинет' },
  { id: 'summary-request', label: 'Направление на индивидуальный подбор' },
] as const;

export type WardPage = (typeof wardPages)[number]['id'];
export type TransfusionPage = (typeof transfusionPages)[number]['id'];
export type AppPage = WardPage | TransfusionPage;

const pages = [...wardPages, ...transfusionPages];
export const formHref = (page: AppPage) => `#/${page}`;
export const pageFromHash = (hash: string): AppPage =>
  pages.find(({ id }) => formHref(id) === hash)?.id ?? (hash ? 'diaries' : 'orders');
export const isWardPage = (page: AppPage): page is WardPage =>
  wardPages.some(({ id }) => id === page);
