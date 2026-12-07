import { FormInput, FormTextarea } from '../form-input/form-input';
import { ModalDismissButton } from '../modal/modal';
import { SavedOptionsField } from '../transfusion-protocol/saved-options-field';
import ui from '../../styles/ui';
import styles from './patient-details-form.module.css';

export const PATIENT_NAME_OPTIONS = 'rao:orders:patient-names';

export type PatientDetailsValues = {
  medicalRecordNumber: string;
  fullName: string;
  birthDate: string;
  diagnosis: string;
  date: string;
  stayDay: string;
  age: string;
  weight: string;
  allergies: string;
};

export type PatientDetailsField = Exclude<keyof PatientDetailsValues, 'age'>;

type Props = {
  values: PatientDetailsValues;
  onChange: (field: PatientDetailsField, value: string) => void;
};

export const PatientDetailsForm = ({ values, onChange }: Props) => (
  <div className={styles.form}>
    <div className={ui.formGrid}>
      <div className={`${styles.topRow} ${styles.fullWidth}`}>
        <label className={styles.medicalRecordNumber}>
          № медицинской карты
          <FormInput
            name="medicalRecordNumber"
            value={values.medicalRecordNumber}
            onChange={(event) => onChange('medicalRecordNumber', event.target.value)}
          />
        </label>
        <label>
          Текущая дата
          <FormInput
            name="date"
            type="date"
            showToday={false}
            value={values.date}
            onValueChange={(value) => onChange('date', value)}
          />
        </label>
      </div>
      <div className={styles.fullWidth}>
        <div className={ui.fieldLabel}>Фамилия, имя, отчество (при наличии)</div>
        <SavedOptionsField
          name="fullName"
          label="Фамилия, имя, отчество (при наличии)"
          category={PATIENT_NAME_OPTIONS}
          toggleLabel="Показать сохранённые имена пациентов"
          value={values.fullName}
          onChange={(value) => onChange('fullName', value)}
        />
      </div>
      <div className={`${styles.birthDateRow} ${styles.fullWidth}`}>
        <label>
          Дата рождения
          <FormInput
            name="birthDate"
            type="date"
            showToday={false}
            value={values.birthDate}
            onValueChange={(value) => onChange('birthDate', value)}
          />
        </label>
        <div className={styles.ageField}>
          <div className={ui.fieldLabel}>Возраст</div>
          <output className={styles.calculatedAge} aria-label="Возраст">
            {values.age || '—'}
          </output>
        </div>
      </div>
      <label>
        Пребывает в РАО, сутки
        <FormInput
          name="stayDay"
          inputMode="numeric"
          value={values.stayDay}
          onChange={(event) => onChange('stayDay', event.target.value)}
        />
      </label>
      <label>
        Масса тела
        <FormInput
          name="weight"
          value={values.weight}
          onChange={(event) => onChange('weight', event.target.value)}
        />
      </label>
      <label className={styles.fullWidth}>
        Диагноз
        <FormTextarea
          name="diagnosis"
          rows={3}
          value={values.diagnosis}
          onChange={(event) => onChange('diagnosis', event.target.value)}
        />
      </label>
      <label className={styles.fullWidth}>
        Аллергические реакции
        <FormTextarea
          name="allergies"
          rows={2}
          value={values.allergies}
          onChange={(event) => onChange('allergies', event.target.value)}
        />
      </label>
    </div>
    <div className={styles.actions}>
      <ModalDismissButton className={ui.primaryButton}>Готово</ModalDismissButton>
    </div>
  </div>
);
