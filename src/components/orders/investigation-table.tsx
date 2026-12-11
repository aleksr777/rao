import { FormInput } from '../form-input/form-input';
import { formatDateInput } from '../form-input/temporal-value';
import {
  investigationCell,
  labTests,
  type InvestigationChange,
  type InvestigationValues,
} from './investigation-model';
import styles from './investigation-modal.module.css';

type Props = {
  id: string;
  title: string;
  labels: string[];
  values: InvestigationValues;
  onChange?: InvestigationChange;
};

export const InvestigationTable = ({ id, title, labels, values, onChange }: Props) => (
  <table
    className={onChange ? styles.table : 'investigations'}
    aria-label={title}
    data-cell-group={onChange ? undefined : 'investigations'}
  >
    <colgroup>
      <col className={onChange ? styles.labelColumn : 'test-label'} />
      <col span={3} />
    </colgroup>
    <tbody>
      {labTests.map((_, row) => (
        <tr key={row}>
          <th
            scope="row"
            role={!onChange && row === 0 ? 'button' : undefined}
            tabIndex={!onChange && row === 0 ? 0 : undefined}
            aria-label={!onChange && row === 0 ? 'Назначения' : undefined}
          >
            {labels[row]?.startsWith('-') ? <span>{labels[row]}</span> : labels[row]}
          </th>
          {[0, 1, 2].map((column) => {
            const cell = investigationCell(id, row, column);
            const value = values[cell] ?? '';
            const label = `${title}, ${labels[row] || `строка ${row + 1}`}, графа ${column + 1}`;
            if (!onChange)
              return <td key={column}>{row === 0 ? formatDateInput(value) : value}</td>;
            if (row < 2)
              return (
                <td key={column}>
                  <FormInput
                    name={cell}
                    aria-label={label}
                    type={row === 0 ? 'date' : 'time'}
                    showToday={row === 0}
                    value={value}
                    onValueChange={(next) => onChange(cell, next)}
                  />
                </td>
              );
            return (
              <td
                key={column}
                className={styles.markCell}
                onClick={() => onChange(cell, value === '+' ? '' : '+')}
              >
                <button
                  type="button"
                  className={styles.mark}
                  aria-label={label}
                  aria-pressed={value === '+'}
                >
                  {value === '+' ? '+' : ''}
                </button>
              </td>
            );
          })}
        </tr>
      ))}
    </tbody>
  </table>
);
