import type { PropsWithChildren } from 'react';
import styles from './patient-details-form.module.css';

export const CalculatedValue = ({ label, children }: PropsWithChildren<{ label: string }>) => (
  <div className={styles.calculatedResult}>
    <output className={styles.calculatedValue} aria-label={label}>
      {children}
    </output>
  </div>
);

export const AgeResult = ({ age }: { age: string }) => (
  <CalculatedValue label="Возраст">
    {age && (
      <>
        Возраст:
        <br />
        {age}
      </>
    )}
  </CalculatedValue>
);
