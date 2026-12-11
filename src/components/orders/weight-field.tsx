import { FormInput } from '../form-input/form-input';
import { isWeightDraft, normalizeWeight } from './weight';
import styles from './patient-details-form.module.css';

export const WeightField = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => (
  <label className={styles.weightField}>
    Масса тела
    <span className={styles.weightControl}>
      <FormInput
        name="weight"
        aria-label="Масса тела"
        inputMode="decimal"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          if (isWeightDraft(next)) onChange(next);
        }}
        onBlur={() => {
          const completed = normalizeWeight(value);
          if (completed !== value) onChange(completed);
        }}
      />
      <span>кг</span>
    </span>
  </label>
);
