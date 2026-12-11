import { formatDateInput } from '../form-input/temporal-value';
import type { PatientDetailsValues } from './patient-details-form';
import {
  controlledMedicationGroupId,
  controlledMedicationTitle,
  hasControlledMedication,
  type ControlledMedication,
} from './controlled-medication-model';

const columns = [
  { label: '№', width: 7.62 },
  { label: 'Дата введения', width: 17.5 },
  { label: 'Время введения', width: 14.99 },
  { label: 'Наименование препарата и дозировка', width: 57.52 },
  { label: 'Способ введения', width: 22.49 },
  {
    label:
      'Фамилия, инициалы и подпись медицинского работника, ответственного за назначение НС и ПВ.',
    width: 47.52,
  },
  {
    label:
      'Фамилия, инициалы и подпись медицинского работника, ответственного за исполнение назначений НС и ПВ.',
    width: 45.0,
  },
  { label: 'Примечания', width: 35.01 },
];

type Props = { values: PatientDetailsValues; rows: ControlledMedication[] };

export const ControlledMedicationChart = ({ values, rows }: Props) => (
  <div className="controlled-medications">
    <h2>Лист назначений наркотических средств (НС) и психотропных веществ (ПВ).</h2>
    <div
      className="medication-patient"
      data-cell-group="medicationPatient"
      role="button"
      tabIndex={0}
      aria-label="Данные пациента"
    >
      <p>Пациент: {values.fullName}</p>
      <p>Дата рождения: {values.birthDate ? formatDateInput(values.birthDate) : ''}</p>
      <p>Номер истории болезни: {values.medicalRecordNumber}</p>
      <p>Диагноз: {values.diagnosis}</p>
    </div>
    <div>
      <table aria-label="Назначения НС и ПВ">
        <colgroup>
          {columns.map(({ label, width }) => (
            <col key={label} style={{ width: width + 'mm' }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map(({ label }) => (
              <th scope="col" key={label}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((item, row) => (
            <tr key={row} data-cell-group={controlledMedicationGroupId(row)}>
              <td role="button" tabIndex={0} aria-label={controlledMedicationTitle(row)}>
                {hasControlledMedication(item) ? row + 1 : ''}
              </td>
              <td>{formatDateInput(item.date)}</td>
              <td>{item.time}</td>
              <td>{item.medication}</td>
              <td>{item.route}</td>
              <td>{item.prescriber}</td>
              <td>{item.administrator}</td>
              <td>{item.notes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
