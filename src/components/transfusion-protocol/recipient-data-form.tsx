import type { PropsWithChildren } from 'react';
import { AnimatedMessage } from '../animated-reveal/animated-message';
import { PatientDetailsFields } from './patient-details-fields';
import { RecipientExaminationSection, RecipientHistorySection } from './recipient-input-sections';
import type { ProtocolValues } from './protocol-types';
import styles from './recipient-edit-modal.module.css';

type Props = PropsWithChildren<{
  values: ProtocolValues;
  onChange: (values: ProtocolValues) => void;
  onSubmit: () => void;
  busy: boolean;
  error: string;
  showClinicalSections?: boolean;
}>;

export const RecipientDataForm = ({
  values,
  onChange,
  onSubmit,
  busy,
  error,
  showClinicalSections = true,
  children,
}: Props) => {
  return (
    <form
      noValidate
      autoComplete="off"
      aria-busy={busy}
      onSubmit={(event) => {
        event.preventDefault();
        if (!busy) onSubmit();
      }}
    >
      <fieldset className={styles.grid} disabled={busy}>
        <PatientDetailsFields
          values={values}
          onChange={onChange}
          nameLabel="Фамилия, имя, отчество"
        />
        {showClinicalSections && (
          <>
            <RecipientExaminationSection values={values} onChange={onChange} />
            <RecipientHistorySection values={values} onChange={onChange} />
          </>
        )}
      </fieldset>
      {children}
      <AnimatedMessage message={error} className={styles.error} role="alert" />
      <button type="submit" hidden disabled={busy} aria-hidden="true" />
    </form>
  );
};
