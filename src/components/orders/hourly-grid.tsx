import type { ReactNode } from 'react';
import { getPrescriptionRow, hours, prescriptionRowTitle } from './prescription-model';
import './orders.css';

export type HourlyGroup = {
  rows: ReactNode[];
  dashed?: boolean;
  rowGroupIds?: string[];
  rowHours?: string[][];
  rowTimeEnabled?: boolean[];
};

type Props = {
  title: string;
  groups: HourlyGroup[];
  monitoring?: boolean;
  onToggleHour?: (row: number, hour: string) => void;
};

export const HourlyGrid = ({ title, groups, monitoring, onToggleHour }: Props) => (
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
    {groups.map(({ rows, dashed, rowGroupIds, rowHours, rowTimeEnabled }, group) => (
      <tbody key={group} className={dashed ? 'dashed' : undefined}>
        {rows.map((label, index) => {
          const row = getPrescriptionRow(rowGroupIds?.[index]);
          const toggle = row !== null && rowTimeEnabled?.[index] ? onToggleHour : undefined;
          return (
            <tr key={index}>
              <th
                scope="row"
                data-cell-group={rowGroupIds?.[index]}
                tabIndex={row !== null ? 0 : undefined}
                role={row !== null ? 'button' : undefined}
                aria-label={row !== null ? prescriptionRowTitle(row) : undefined}
              >
                {label}
              </th>
              {hours.map((hour) => {
                const marked = Boolean(
                  rowTimeEnabled?.[index] && rowHours?.[index]?.includes(hour),
                );
                const activate = toggle && row !== null ? () => toggle(row, hour) : undefined;
                return (
                  <td
                    key={hour}
                    data-prescription-hour={activate ? hour : undefined}
                    role={activate ? 'button' : undefined}
                    tabIndex={activate ? 0 : undefined}
                    aria-pressed={activate ? marked : undefined}
                    aria-label={
                      activate && row !== null
                        ? `${prescriptionRowTitle(row)}, ${hour === '00' ? '24' : hour}:00`
                        : undefined
                    }
                    onClick={activate}
                    onKeyDown={
                      activate
                        ? (event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              activate();
                            }
                          }
                        : undefined
                    }
                  >
                    {marked && (
                      <span className="prescription-time-mark" aria-label="Запланировано">
                        н
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    ))}
  </table>
);
