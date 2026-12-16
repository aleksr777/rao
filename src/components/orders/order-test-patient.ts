import { adoptCurrentRecipientFromValues } from '../../storage/repositories/current-recipient';

export const selectTestOrderPatient = () => {
  adoptCurrentRecipientFromValues({
    recipientId: '1',
    recipientName: 'Иванов Иван Иванович',
    recipientBirthDate: '1990-12-01',
  });
};
