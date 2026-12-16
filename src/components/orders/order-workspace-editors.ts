import {
  activeOrder,
  calculatedPatient,
  changeOrderPatient,
  updateOrder,
  type OrderWorkspace,
  type OrderNoteField,
} from './order-workspace-model';
import type { PatientDetailsField } from './patient-details-form';
import type { Prescription } from './prescription-model';
import type { ControlledMedication } from './controlled-medication-model';

type Edit = (transform: (state: OrderWorkspace) => OrderWorkspace) => void;

export const orderWorkspaceEditors = (state: OrderWorkspace, edit: Edit) => {
  const form = activeOrder(state);
  return {
    patient: {
      values: calculatedPatient(form.patient),
      change: (field: PatientDetailsField, value: string) =>
        edit((current) => changeOrderPatient(current, field, value)),
    },
    notes: {
      values: {
        nutrition: form.nutrition ?? '',
        respiratorySupport: form.respiratorySupport ?? '',
      },
      change: (field: OrderNoteField, value: string) =>
        edit((current) => updateOrder(current, { ...activeOrder(current), [field]: value })),
    },
    prescriptions: {
      values: form.prescriptions,
      change: (row: number, patch: Partial<Prescription>) =>
        edit((current) => {
          const active = activeOrder(current);
          const prescriptions = active.prescriptions.map((item, index) =>
            index === row ? { ...item, ...patch } : item,
          );
          return updateOrder(current, { ...active, prescriptions });
        }),
    },
    controlled: {
      values: form.controlled,
      change: (row: number, patch: Partial<ControlledMedication>) =>
        edit((current) => {
          const active = activeOrder(current);
          const controlled = active.controlled.map((item, index) =>
            index === row ? { ...item, ...patch } : item,
          );
          return updateOrder(current, { ...active, controlled });
        }),
    },
    investigations: {
      values: form.investigations,
      change: (cell: string, value: string) =>
        edit((current) => {
          const active = activeOrder(current);
          const investigations = { ...active.investigations };
          if (value) investigations[cell] = value;
          else delete investigations[cell];
          return updateOrder(current, { ...active, investigations });
        }),
    },
  };
};
