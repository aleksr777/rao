import { FormInput, FormTextarea } from '../form-input/form-input';
import { ModalDismissButton } from '../modal/modal';
import ui from '../../styles/ui';
import styles from './patient-details-form.module.css';

export type PatientDetailsValues = {
  medicalRecordNumber: string;
  fullName: string;
  diagnosis: string;
  date: string;
  stayDay: string;
  age: string;
  weight: string;
  allergies: string;
};

type Props = {
  values: PatientDetailsValues;
  onChange: (field: keyof PatientDetailsValues, value: string) => void;
};

export const PatientDetailsForm = ({ values, onChange }: Props) => (
  <div className={styles.form}>
    <div className={ui.formGrid}>
      <label>
        № медицинской карты
        <FormInput
          name="medicalRecordNumber"
          value={values.medicalRecordNumber}
          onChange={(event) => onChange('medicalRecordNumber', event.target.value)}
        />
      </label>
      <label>
        Фамилия, имя, отчество (при наличии)
        <FormInput
          name="fullName"
          value={values.fullName}
          onChange={(event) => onChange('fullName', event.target.value)}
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
      <label>
        Дата
        <FormInput
          name="date"
          type="date"
          showToday={false}
          value={values.date}
          onValueChange={(value) => onChange('date', value)}
        />
      </label>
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
        Возраст
        <FormInput
          name="age"
          value={values.age}
          onChange={(event) => onChange('age', event.target.value)}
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
