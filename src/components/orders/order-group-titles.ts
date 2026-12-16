export const orderGroupTitles = {
  patientDetails: 'Основные данные',
  nutrition: 'Питание',
  respiratorySupport: 'Респираторная поддержка',
  prescriptions: 'Основные назначения',
  dispenser: 'Назначения через дозатор',
  infusion: 'Назначение инфузии',
  investigations: 'Назначение исследований',
  medicationPatient: 'Данные пациента',
  controlledMedications: 'Назначение НС и ПВ',
} as const;

export const isOrderGroup = (value: unknown): value is keyof typeof orderGroupTitles =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(orderGroupTitles, value);

export const isOrderPatientGroup = (group: unknown) =>
  group === 'patientDetails' || group === 'medicationPatient';
