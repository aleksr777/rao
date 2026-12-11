import type { ReactNode } from 'react';
import { getPrescriptionRow, hours, prescriptionRowTitle } from './prescription-model';
import './orders.css';

export type HourlyGroup = {
  rows: ReactNode[];
  dashed?: boolean;
  rowGroupIds?: string[];
  rowHours?: string[][];
};

type Props = {
  title: string;
  groups: HourlyGroup[];
  monitoring?: boolean;
};

export const HourlyGrid = ({ title, groups, monitoring }: Props) => (
  <table
    className={monitoring ? 'hour-grid monitoring' : 'hour-grid prescriptions'}
    aria-label={title}
  >
    <colgroup>
      <col className="row-label" />
      <col span={24} />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">Время:</th>
        {hours.map((hour) => (
          <th scope="col" key={hour}>
            {hour}
          </th>
        ))}
      </tr>
    </thead>
    {groups.map(({ rows, dashed, rowGroupIds, rowHours }, group) => (
      <tbody key={group} className={dashed ? 'dashed' : undefined}>
        {rows.map((label, index) => {
          const row = getPrescriptionRow(rowGroupIds?.[index]);
          return (
            <tr key={index} data-cell-group={rowGroupIds?.[index]}>
              <th
                scope="row"
                tabIndex={row !== null ? 0 : undefined}
                role={row !== null ? 'button' : undefined}
                aria-label={row !== null ? prescriptionRowTitle(row) : undefined}
              >
                {label}
              </th>
              {hours.map((hour) => (
                <td key={hour}>
                  {rowHours?.[index]?.includes(hour) && (
                    <span className="prescription-time-mark" aria-label="Запланировано">
                      н
                    </span>
                  )}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    ))}
  </table>
);
