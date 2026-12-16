import type { CurrentRecipient } from '../../storage/repositories/current-recipient';
import { dateParts } from '../form-input/temporal-value';
import type { OrderForm } from './order-workspace-model';

const normalizedName = (name: string) =>
  name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru-RU');

export const matchesOrderPatient = (form: OrderForm, recipient: CurrentRecipient | null) =>
  Boolean(
    recipient &&
    Number.isSafeInteger(recipient.id) &&
    recipient.id > 0 &&
    recipient.fullName.trim() &&
    normalizedName(form.patient.fullName) === normalizedName(recipient.fullName) &&
    form.patient.birthDate === (recipient.profile.recipientBirthDate ?? ''),
  );

export const canSaveOrder = (form: OrderForm, recipient: CurrentRecipient | null) =>
  matchesOrderPatient(form, recipient) && Boolean(dateParts(form.patient.date));
