import { HourlyGrid } from './hourly-grid';

const rows = [
  'Температура тела',
  'АД сист. / диаст.',
  'АД среднее',
  'ЧСС',
  'ЧДД',
  <>
    SpO<sub>2</sub>
  </>,
  <>
    ETCO<sub>2</sub>
  </>,
  'Диурез',
  'Введено энтерально',
  'Сброс по зонду / рвота',
  'По дренажу',
  'По дренажу',
  'По дренажу',
  'Стул',
];

export const MonitoringChart = () => (
  <>
    <h2>Мониторинг</h2>
    <HourlyGrid title="Мониторинг" groups={[{ rows }]} monitoring />
  </>
);
