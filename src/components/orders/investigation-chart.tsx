import { InvestigationTable } from './investigation-table';
import { investigationTables, type InvestigationValues } from './investigation-model';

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

export const InvestigationChart = ({ values }: { values: InvestigationValues }) => (
  <>
    <h2 className="investigation-title">Назначение исследований</h2>
    <div className="study-tables">
      {investigationTables.map((table) => (
        <InvestigationTable key={table.id} {...table} values={values} />
      ))}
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
