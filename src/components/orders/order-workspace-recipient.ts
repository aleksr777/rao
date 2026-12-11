import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { readLegacyOrderWorkspace } from './legacy-order-workspace';
import { patientKey, selectOrderRecipient, type OrderWorkspace } from './order-workspace-model';

export const switchOrderRecipient = (
  current: OrderWorkspace,
  recipient: CurrentRecipient | null,
) => {
  if (current.recipient?.id === recipient?.id) return { ...current, recipient };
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
