import type { ReactNode } from 'react';
import { hours } from './prescription-model';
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
  groupIds?: string[];
};

export const HourlyGrid = ({ title, groups, monitoring, groupIds }: Props) => (
  <table
    className={monitoring ? 'hour-grid monitoring' : 'hour-grid prescriptions'}
    aria-label={title}
  >
    <colgroup>
      <col className="row-label" />
      <col span={24} />
    </colgroup>
    <thead data-cell-group={groups[0]?.rowGroupIds ? undefined : groupIds?.[0]}>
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
      <tbody
        key={group}
        className={dashed ? 'dashed' : undefined}
        data-cell-group={rowGroupIds ? undefined : groupIds?.[group]}
      >
        {rows.map((label, index) => (
          <tr key={index} data-cell-group={rowGroupIds?.[index]}>
            <th
              scope="row"
              tabIndex={rowGroupIds?.[index] || (groupIds?.[group] && index === 0) ? 0 : undefined}
              role={
                rowGroupIds?.[index] || (groupIds?.[group] && index === 0) ? 'button' : undefined
              }
              aria-label={
                rowGroupIds?.[index]
                  ? `Основные назначения: строка ${index + 1}`
                  : groupIds?.[group] && index === 0
                    ? ['Основные назначения', 'Назначения через дозатор', 'Назначение инфузии'][
                        group
                      ]
                    : undefined
              }
            >
              {label}
            </th>
            {hours.map((hour) => (
              <td key={hour}>
                {rowHours?.[index]?.includes(hour) && (
                  <span className="prescription-time-mark" aria-label="Запланировано">
                    ×
                  </span>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    ))}
  </table>
);
