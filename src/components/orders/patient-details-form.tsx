import { FormInput } from '../form-input/form-input';
import ui from '../../styles/ui';
import styles from './patient-details-form.module.css';
import { formatStayDay } from './stay-day';
import { CalculatedValue } from './calculated-value';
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
    <fieldset className={`${ui.fieldset} ${styles.wardDetails}`}>
      <legend>Данные реанимационного отделения</legend>
      <div className={ui.formGrid}>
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
        <div className={styles.fullWidth}>
          <WeightField value={values.weight} onChange={(value) => onChange('weight', value)} />
        </div>
      </div>
    </fieldset>
    <AllergiesField
      status={values.allergiesStatus}
      description={values.allergies}
      onStatusChange={(status) => onChange('allergiesStatus', status)}
      onDescriptionChange={(description) => onChange('allergies', description)}
    />
  </div>
);
