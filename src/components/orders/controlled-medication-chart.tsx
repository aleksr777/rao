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

const patientFields = ['Пациент:', 'Дата рождения:', 'Номер истории болезни:', 'Диагноз:'];

export const ControlledMedicationChart = () => (
  <div className="controlled-medications">
    <h2>Лист назначений наркотических средств (НС) и психотропных веществ (ПВ).</h2>
    <div
      className="medication-patient"
      data-cell-group="medicationPatient"
      role="button"
      tabIndex={0}
      aria-label="Данные пациента"
    >
      {patientFields.map((label) => (
        <p key={label}>{label}</p>
      ))}
    </div>
    <div
      data-cell-group="controlledMedications"
      role="button"
      tabIndex={0}
      aria-label="Назначение НС и ПВ"
    >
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
          {Array.from({ length: 13 }, (_, row) => (
            <tr key={row}>
              {columns.map(({ label }) => (
                <td key={label} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
