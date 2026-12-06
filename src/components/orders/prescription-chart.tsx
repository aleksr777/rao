import { HourlyGrid } from './hourly-grid';

const prescriptionRows = (label: string, count: number) =>
  Array.from({ length: count }, (_, i) => (i === 0 ? label : ''));

const groups = [
  { rows: prescriptionRows('Назначения:', 18) },
  { rows: prescriptionRows('Дозатор:', 5), dashed: true },
  { rows: prescriptionRows('Инфузия:', 10), dashed: true },
];

export const PrescriptionChart = () => (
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
          <td colSpan={2}>№ медицинской карты:</td>
          <td rowSpan={2}>Диагноз:</td>
          <td rowSpan={3}>
            Дата:
            <p>
              Пребывает в РАО:
              <br />
              <span className="day-blank" />
              -е сутки
            </p>
          </td>
          <td rowSpan={3}>Подпись медицинского работника, ответственного за назначения:</td>
          <td rowSpan={3}>
            Подпись медицинского работника, ответственного за исполнение назначений:
          </td>
        </tr>
        <tr>
          <td colSpan={2}>Фамилия, имя, отчество (при наличии):</td>
        </tr>
        <tr>
          <td>Возраст:</td>
          <td>Масса тела:</td>
          <td>Аллергические реакции:</td>
        </tr>
        <tr>
          <td colSpan={6}>Питание:</td>
        </tr>
        <tr>
          <td colSpan={6}>Респираторная поддержка:</td>
        </tr>
      </tbody>
    </table>
    <HourlyGrid title="Почасовые назначения" groups={groups} />
  </>
);
