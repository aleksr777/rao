import { useRef } from 'react';
import Modal from '../modal/modal';
import { FormInput } from '../form-input/form-input';
import ui from '../../styles/ui';
import {
  prescriptionText,
  hours,
  prescriptionRowTitle,
  togglePrescriptionHour,
  type Prescription,
} from './prescription-model';
import styles from './prescription-modal.module.css';

const frequentHours = new Set(['10', '12', '14', '18', '22', '00', '02', '06']);

type Props = {
  row: number;
  value: Prescription;
  onChange: (patch: Partial<Prescription>) => void;
  onClose: () => void;
};

export const PrescriptionModal = ({ row, value, onChange, onClose }: Props) => {
  const rememberedHours = useRef<string[] | null>(null);
  const medication = prescriptionText(row, value);
  const hasMedication = Boolean(medication.trim());

  const changeMedication = (text: string) => {
    const patch: Partial<Prescription> = { medication: text, route: '' };
    if (!text.trim()) {
      if (hasMedication) rememberedHours.current = value.hours;
      patch.hours = [];
    } else if (!hasMedication) {
      patch.hours = rememberedHours.current ?? [];
      rememberedHours.current = null;
    }
    onChange(patch);
  };

  const close = () => {
    // Older drafts may still contain hours without a medication.
    if (!hasMedication && value.hours.length) onChange({ hours: [] });
    onClose();
  };

  return (
    <Modal title={prescriptionRowTitle(row)} onClose={close}>
      <div className={ui.stack}>
        <div>
          <label className={ui.fieldLabel} htmlFor="prescription-medication">
            Наименование препарата и дозировка
          </label>
          <FormInput
            id="prescription-medication"
            name="medication"
            value={medication}
            onChange={(event) => changeMedication(event.target.value)}
          />
        </div>
        <div>
          <div className={ui.fieldLabel} id="prescription-hours-label">
            Время введения
          </div>
          <div className={styles.hours} role="group" aria-labelledby="prescription-hours-label">
            {hours.map((hour) => {
              const selected = hasMedication && value.hours.includes(hour);
              return (
                <button
                  key={hour}
                  type="button"
                  className={`${selected ? ui.primaryButton : ui.secondaryButton} ${ui.compactButton}`}
                  aria-pressed={selected}
                  disabled={!hasMedication}
                  data-frequent={frequentHours.has(hour) || undefined}
                  onClick={() =>
                    onChange({
                      hours: togglePrescriptionHour(value.hours, hour),
                    })
                  }
                >
                  {hour === '00' ? '24' : hour}:00
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
};
