import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { readLegacyOrderWorkspace } from './legacy-order-workspace';
import {
  activeOrder,
  patientKey,
  selectOrderRecipient,
  updateOrder,
  type OrderWorkspace,
} from './order-workspace-model';
import { matchesOrderPatient } from './order-patient-identity';
import { orderPatientProfile } from './order-patient-profile';

export const switchOrderRecipient = (
  current: OrderWorkspace,
  recipient: CurrentRecipient | null,
) => {
  if (current.recipient?.id === recipient?.id) {
    if (!recipient) return current.date ? selectOrderRecipient(current, null) : current;
    const previous = orderPatientProfile(current.recipient);
    const next = orderPatientProfile(recipient);
    const changes = Object.fromEntries(
      Object.entries(next).filter(
        ([field, value]) => value !== previous[field as keyof typeof previous],
      ),
    );
    const state = { ...current, recipient };
    if (!matchesOrderPatient(activeOrder(current), current.recipient)) return state;
    if (Object.keys(changes).length === 0) return state;
    const form = activeOrder(state);
    return updateOrder(state, { ...form, patient: { ...form.patient, ...changes } });
  }
  if (!recipient) return selectOrderRecipient(current, null);
  const key = patientKey(recipient);
  if (Object.prototype.hasOwnProperty.call(current.dates, key))
    return selectOrderRecipient(current, recipient);
  const legacy = readLegacyOrderWorkspace(recipient);
  return {
    ...current,
    recipient,
    date: legacy.date,
    dates: { ...current.dates, ...legacy.dates },
    forms: { ...current.forms, ...legacy.forms },
  };
};

export const forgetOrderRecipient = (state: OrderWorkspace, id: number): OrderWorkspace => {
  const dates = { ...state.dates };
  delete dates[String(id)];
  const forms = Object.fromEntries(
    Object.entries(state.forms).filter(([key]) => !key.startsWith(`[${id},`)),
  );
  const remaining = { ...state, dates, forms };
  return state.recipient?.id === id ? selectOrderRecipient(remaining, null) : remaining;
};
