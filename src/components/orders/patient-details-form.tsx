import { FormInput, FormTextarea } from '../form-input/form-input';
import { ModalDismissButton } from '../modal/modal';
import ui from '../../styles/ui';
import styles from './patient-details-form.module.css';
import { formatStayDay } from './stay-day';
import { AgeResult, CalculatedValue } from './calculated-value';
import { WeightField } from './weight-field';
import { AllergiesField } from './allergies-field';
import type { AllergyStatus } from './allergies';

export type PatientDetailsValues = {
  medicalRecordNumber: string;
  admissionDate: string;
  fullName: string;
  birthDate: string;
  diagnosis: string;
  date: string;
  stayDay: string;
  age: string;
  weight: string;
  allergies: string;
  allergiesStatus: AllergyStatus;
};

export type PatientDetailsField = Exclude<keyof PatientDetailsValues, 'age' | 'stayDay'>;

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
          Дата поступления в реанимационное отделение
          <FormInput
            name="admissionDate"
            type="date"
            value={values.admissionDate}
            onValueChange={(value) => onChange('admissionDate', value)}
          />
        </label>
      </div>
      <div className={`${styles.ordersDateRow} ${styles.fullWidth}`}>
        <label>
          Дата назначений
          <FormInput
            name="date"
            type="date"
            showToday
            value={values.date}
            onValueChange={(value) => onChange('date', value)}
          />
        </label>
        <CalculatedValue label="Сутки пребывания">
          {values.stayDay && (
            <>
              Пребывает в реанимационном отделении:
              <br />
              {formatStayDay(values.stayDay)}
            </>
          )}
        </CalculatedValue>
      </div>
      <label className={styles.fullWidth}>
        Фамилия, имя, отчество (при наличии)
        <FormInput
          name="fullName"
          value={values.fullName}
          onChange={(event) => onChange('fullName', event.target.value)}
        />
      </label>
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
        <AgeResult age={values.age} />
        <WeightField value={values.weight} onChange={(value) => onChange('weight', value)} />
      </div>
      <label className={styles.fullWidth}>
        Диагноз
        <FormTextarea
          name="diagnosis"
          rows={3}
          value={values.diagnosis}
          onChange={(event) => onChange('diagnosis', event.target.value)}
        />
      </label>
      <AllergiesField
        status={values.allergiesStatus}
        description={values.allergies}
        onStatusChange={(status) => onChange('allergiesStatus', status)}
        onDescriptionChange={(description) => onChange('allergies', description)}
      />
    </div>
    <div className={styles.actions}>
      <ModalDismissButton className={ui.primaryButton}>Готово</ModalDismissButton>
    </div>
  </div>
);
