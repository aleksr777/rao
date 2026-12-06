const labTests = [
  'Дата:',
  'Время:',
  'Общий анализ крови',
  'Общий анализ мочи',
  'Биохимический анализ крови:',
  '- глюкоза',
  '- общий белок',
  '- креатинин',
  '- мочевина',
  '- билирубин общ.',
  '- билирубин непрямой',
  '- билирубин прям.',
  '- амилаза',
  '- АЛТ',
  '- АСТ',
  '- КФК',
  '- Тропониновый тест',
  '- С-реактивный белок',
  '- прокальцитониновый тест',
  '- D-димеры',
  '',
  'Электролиты:',
  '- калий',
  '- натрий',
  '- хлор',
  '- кальций',
  'Кислотно-щелочное состояние',
];
const otherTests = [
  'Дата:',
  'Время:',
  'Коагулограмма:',
  '- ПТИ',
  '- АЧТВ',
  '- МНО',
  '- Фибриноген',
  '',
  'Группа крови',
  'ЭКГ',
  'Рентгенография:',
  '- органов грудной клетки',
  '- органов брюшной полости',
  '- костей черепа',
  '',
  '',
  'Исследование на ВИЧ',
  'Исследование на гепатиты',
  'Исследование на сифилис',
];

const TestList = ({ labels, title }: { labels: string[]; title: string }) => (
  <table className="investigations" aria-label={title} data-cell-group="investigations">
    <colgroup>
      <col className="test-label" />
      <col span={3} />
    </colgroup>
    <tbody>
      {labTests.map((_, i) => (
        <tr key={i}>
          <th
            scope="row"
            role={i === 0 ? 'button' : undefined}
            tabIndex={i === 0 ? 0 : undefined}
            aria-label={i === 0 ? 'Назначения' : undefined}
          >
            {labels[i]?.startsWith('-') ? <span>{labels[i]}</span> : labels[i]}
          </th>
          <td />
          <td />
          <td />
        </tr>
      ))}
    </tbody>
  </table>
);

const balanceRows = [
  ['Инфузия', 'Диурез'],
  ['Энтерально', 'Сброс по зонду'],
  ['', 'Рвота'],
  ['', 'По дренажу'],
  ['', ''],
  ['', ''],
  ['', ''],
  ['Всего:', 'Всего:'],
];

export const InvestigationChart = () => (
  <>
    <h2 className="investigation-title">Назначение исследований</h2>
    <div className="study-tables">
      <TestList title="Лабораторные исследования" labels={labTests} />
      <TestList title="Коагулограмма и другие исследования" labels={otherTests} />
      <table className="fluid-balance" aria-label="Гидробаланс">
        <colgroup>
          <col style={{ width: '32%' }} />
          <col style={{ width: '20%' }} />
          <col style={{ width: '29%' }} />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th colSpan={4}>Гидробаланс</th>
          </tr>
          <tr>
            <th colSpan={2}>Введено</th>
            <th colSpan={2}>Выведено</th>
          </tr>
        </thead>
        <tbody>
          {balanceRows.map(([intake, output], i) => (
            <tr key={i}>
              <td>{intake}</td>
              <td />
              <td>{output}</td>
              <td />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);
