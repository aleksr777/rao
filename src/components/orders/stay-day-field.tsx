import { FormInput } from '../form-input/form-input';
import { formatStayDay, isValidStayDay } from './stay-day';
import styles from './patient-details-form.module.css';

export const StayDayField = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => (
  <label className={styles.stayDay}>
    <span>
      Пребывает в РАО, сутки
      {value && (
        <output className={styles.stayDayPreview} aria-label="Сутки пребывания">
          {formatStayDay(value)}
        </output>
      )}
    </span>
    <FormInput
      name="stayDay"
      aria-label="Пребывает в РАО, сутки"
      inputMode="numeric"
      pattern="[1-9][0-9]{0,3}"
      maxLength={4}
      value={value}
      onChange={(event) => {
        const next = event.target.value;
        if (next === '' || isValidStayDay(next)) onChange(next);
      }}
    />
  </label>
);
