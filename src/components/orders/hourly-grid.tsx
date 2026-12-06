import type { ReactNode } from 'react';
import './orders.css';

const hours = Array.from({ length: 24 }, (_, i) => String(((i + 7) % 24) + 1).padStart(2, '0'));

export type HourlyGroup = { rows: ReactNode[]; dashed?: boolean };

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
    <thead data-cell-group={groupIds?.[0]}>
      <tr>
        <th scope="col">Время:</th>
        {hours.map((hour) => (
          <th scope="col" key={hour}>
            {hour}
          </th>
        ))}
      </tr>
    </thead>
    {groups.map(({ rows, dashed }, group) => (
      <tbody
        key={group}
        className={dashed ? 'dashed' : undefined}
        data-cell-group={groupIds?.[group]}
      >
        {rows.map((label, index) => (
          <tr key={index}>
            <th
              scope="row"
              tabIndex={groupIds?.[group] && index === 0 ? 0 : undefined}
              role={groupIds?.[group] && index === 0 ? 'button' : undefined}
              aria-label={
                groupIds?.[group] && index === 0
                  ? ['Основные назначения', 'Назначения через дозатор', 'Назначение инфузии'][group]
                  : undefined
              }
            >
              {label}
            </th>
            {hours.map((hour) => (
              <td key={hour} />
            ))}
          </tr>
        ))}
      </tbody>
    ))}
  </table>
);
