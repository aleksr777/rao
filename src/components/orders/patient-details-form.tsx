import { FormInput, FormTextarea } from '../form-input/form-input';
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
      <label className={`${styles.medicalRecordNumber} ${styles.fullWidth}`}>
        № медицинской карты
        <FormInput
          name="medicalRecordNumber"
          value={values.medicalRecordNumber}
          onChange={(event) => onChange('medicalRecordNumber', event.target.value)}
        />
      </label>
      <div className={`${styles.datesRow} ${styles.fullWidth}`}>
        <label className={styles.admissionLabel} htmlFor="orders-admission-date">
          Дата поступления в реанимационное отделение
        </label>
        <FormInput
          id="orders-admission-date"
          name="admissionDate"
          type="date"
          showToday={false}
          value={values.admissionDate}
          onValueChange={(value) => onChange('admissionDate', value)}
        />
        <CalculatedValue label="Сутки пребывания">
          {values.stayDay && (
            <>
              Пребывает в реанимационном отделении:{' '}
              <span className={styles.stayDay}>{formatStayDay(values.stayDay)}</span>
            </>
          )}
        </CalculatedValue>
      </div>
      <label className={styles.fullWidth}>
        Дата назначений
        <FormInput
          name="date"
          type="date"
          showToday
          value={values.date}
          onValueChange={(value) => onChange('date', value)}
        />
      </label>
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
      </div>
      <div className={styles.fullWidth}>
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
  </div>
);
