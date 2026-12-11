import { MonitoringChart } from './orders/monitoring-chart';
import { InvestigationChart } from './orders/investigation-chart';
import { ControlledMedicationChart } from './orders/controlled-medication-chart';
import { PrescriptionChart } from './orders/prescription-chart';
import type { PatientDetailsValues } from './orders/patient-details-form';
import type { Prescription } from './orders/prescription-model';

export const layouts = (values: PatientDetailsValues, prescriptions: Prescription[]) => ({
  diaries: { title: 'Дневники', pages: [null], orientation: 'portrait' },
  orders: {
    title: 'Назначения',
    pages: [
      <PrescriptionChart key="prescriptions" values={values} prescriptions={prescriptions} />,
      <div key="monitoring">
        <MonitoringChart />
        <InvestigationChart />
      </div>,
      <ControlledMedicationChart key="controlled-medications" values={values} />,
    ],
    orientation: 'landscape',
  },
});
