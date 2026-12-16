import type { OrderNotes } from './orders/order-workspace-model';
import { MonitoringChart } from './orders/monitoring-chart';
import { InvestigationChart } from './orders/investigation-chart';
import { ControlledMedicationChart } from './orders/controlled-medication-chart';
import { PrescriptionChart } from './orders/prescription-chart';
import type { PatientDetailsValues } from './orders/patient-details-form';
import type { Prescription } from './orders/prescription-model';
import type { InvestigationValues } from './orders/investigation-model';
import type { ControlledMedication } from './orders/controlled-medication-model';

export const layouts = (
  values: PatientDetailsValues,
  prescriptions: Prescription[],
  {
    controlled,
    investigations,
    notes,
    onToggleHour,
  }: {
    controlled: ControlledMedication[];
    investigations: InvestigationValues;
    notes?: OrderNotes;
    onToggleHour?: (row: number, hour: string) => void;
  },
) => ({
  diaries: { title: 'Дневники', pages: [null], orientation: 'portrait' },
  orders: {
    title: 'Назначения',
    pages: [
      <PrescriptionChart
        key="prescriptions"
        values={values}
        prescriptions={prescriptions}
        notes={notes}
        onToggleHour={onToggleHour}
      />,
      <div key="monitoring">
        <MonitoringChart />
        <InvestigationChart values={investigations} />
      </div>,
      <ControlledMedicationChart key="controlled-medications" values={values} rows={controlled} />,
    ],
    orientation: 'landscape',
  },
});
