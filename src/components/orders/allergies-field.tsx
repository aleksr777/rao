import { FormTextarea } from '../form-input/form-input';
import { RadioLinkedDetails } from '../radio-option/radio-linked-details';
import { RadioOption } from '../radio-option/radio-option';
import type { AllergyStatus } from './allergies';
import ui from '../../styles/ui';
import styles from './allergies-field.module.css';

type Props = {
  status: AllergyStatus;
  description: string;
  onStatusChange: (status: AllergyStatus) => void;
  onDescriptionChange: (description: string) => void;
};

export const AllergiesField = ({
  status,
  description,
  onStatusChange,
  onDescriptionChange,
}: Props) => (
  <fieldset className={`${ui.fieldset} ${styles.group}`}>
    <legend>Аллергические реакции</legend>
    <div className={styles.options}>
      <RadioOption
        name="allergiesStatus"
        checked={status === 'none'}
        onChange={(checked) => onStatusChange(checked ? 'none' : '')}
      >
        Не выявлены
      </RadioOption>
      <RadioOption
        name="allergiesStatus"
        checked={status === 'detected'}
        onChange={(checked) => onStatusChange(checked ? 'detected' : '')}
      >
        Выявлены
      </RadioOption>
    </div>
    <RadioLinkedDetails open={status === 'detected'}>
      <label className={`${ui.fieldLabel} ${styles.description}`}>
        Описание аллергических реакций
        <FormTextarea
          name="allergies"
          rows={2}
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
        />
      </label>
    </RadioLinkedDetails>
  </fieldset>
);
