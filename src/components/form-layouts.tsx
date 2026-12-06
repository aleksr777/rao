import { PrescriptionChart } from './orders/prescription-chart';
import { MonitoringChart } from './orders/monitoring-chart';
import { InvestigationChart } from './orders/investigation-chart';
import { ControlledMedicationChart } from './orders/controlled-medication-chart';

export const layouts = {
  diaries: { title: 'Дневники', pages: [null], orientation: 'portrait' },
  orders: {
    title: 'Назначения',
    pages: [
      <PrescriptionChart key="prescriptions" />,
      <div key="monitoring">
        <MonitoringChart />
        <InvestigationChart />
      </div>,
      <ControlledMedicationChart key="controlled-medications" />,
    ],
    orientation: 'landscape',
  },
};
