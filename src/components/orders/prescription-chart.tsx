import type { OrderNotes } from './order-workspace-model';
import { HourlyGrid } from './hourly-grid';
import { formatDateInput } from '../form-input/temporal-value';
import type { PatientDetailsValues } from './patient-details-form';
import { formatStayDay } from './stay-day';
import { formatWeight } from './weight';
import { formatAllergies } from './allergies';
import {
  prescriptionText,
  prescriptionGroupId,
  prescriptionSections,
  type Prescription,
} from './prescription-model';

type Props = {
  values?: PatientDetailsValues;
  prescriptions: Prescription[];
  notes?: OrderNotes;
  onToggleHour?: (row: number, hour: string) => void;
};

export const PrescriptionChart = ({ values, prescriptions, notes, onToggleHour }: Props) => (
  <>
    <h1>Карта проведения реанимации и интенсивной терапии</h1>
    <table className="patient-chart" aria-label="Данные пациента и подписи">
      <colgroup>
        {[29.83, 32.51, 90.23, 32.75, 42.23, 44.7].map((width) => (
          <col key={width} style={{ width: width + 'mm' }} />
        ))}
      </colgroup>
      <tbody>
        <tr>
          <td
            colSpan={2}
            data-cell-group="patientDetails"
            role="button"
            tabIndex={0}
            aria-label="Основные данные"
          >
            № медицинской карты: {values?.medicalRecordNumber}
          </td>
          <td rowSpan={2} data-cell-group="patientDetails">
            Диагноз: {values?.diagnosis}
          </td>
          <td rowSpan={3} data-cell-group="patientDetails">
            Дата: {values?.date ? formatDateInput(values.date) : ''}
            <p>
              Пребывает в РАО:
              <br />
              <span className="day-blank">{formatStayDay(values?.stayDay)}</span>
              {!values?.stayDay && '-е сутки'}
            </p>
          </td>
          <td rowSpan={3}>Подпись медицинского работника, ответственного за назначения:</td>
          <td rowSpan={3}>
            Подпись медицинского работника, ответственного за исполнение назначений:
          </td>
        </tr>
        <tr>
          <td colSpan={2} data-cell-group="patientDetails">
            Фамилия, имя, отчество (при наличии): {values?.fullName}
          </td>
        </tr>
        <tr>
          <td data-cell-group="patientDetails">Возраст: {values?.age}</td>
          <td data-cell-group="patientDetails">Масса тела: {formatWeight(values?.weight)}</td>
          <td data-cell-group="patientDetails">
            Аллергические реакции: {formatAllergies(values?.allergiesStatus, values?.allergies)}
          </td>
        </tr>
        <tr>
          <td
            colSpan={6}
            data-cell-group="nutrition"
            role="button"
            tabIndex={0}
            aria-label="Питание"
          >
            Питание: {notes?.nutrition}
          </td>
        </tr>
        <tr>
          <td
            colSpan={6}
            data-cell-group="respiratorySupport"
            role="button"
            tabIndex={0}
            aria-label="Респираторная поддержка"
          >
            Респираторная поддержка: {notes?.respiratorySupport}
          </td>
        </tr>
      </tbody>
    </table>
    <HourlyGrid
      title="Почасовые назначения"
      onToggleHour={onToggleHour}
      groups={prescriptionSections.map(({ label, start, count }, group) => {
        const items = prescriptions.slice(start, start + count);
        return {
          rows: items.map((item, index) =>
            [index === 0 ? label : '', prescriptionText(start + index, item)]
              .filter(Boolean)
              .join(' '),
          ),
          dashed: group > 0,
          rowGroupIds: items.map((_, index) => prescriptionGroupId(start + index)),
          rowHours: items.map((item) => item.hours),
          rowTimeEnabled: items.map(
            (item, index) => !!prescriptionText(start + index, item).trim(),
          ),
        };
      })}
    />
  </>
);
