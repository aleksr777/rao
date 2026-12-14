import Modal from '../modal/modal';
import { FormInput } from '../form-input/form-input';
import { SavedOptionsField } from '../transfusion-protocol/saved-options-field';
import ui from '../../styles/ui';
import {
  administrationRoutes,
  hasAdministrationRoute,
  hours,
  prescriptionRowTitle,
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

export const PrescriptionModal = ({ row, value, onChange, onClose }: Props) => (
  <Modal title={prescriptionRowTitle(row)} onClose={onClose}>
    <div className={ui.stack}>
      <div>
        <label className={ui.fieldLabel} htmlFor="prescription-medication">
          Наименование препарата и дозировка
        </label>
        <FormInput
          id="prescription-medication"
          name="medication"
          value={value.medication}
          onChange={(event) => onChange({ medication: event.target.value })}
        />
      </div>
      {hasAdministrationRoute(row) && (
        <div>
          <div className={ui.fieldLabel}>Способ введения</div>
          <SavedOptionsField
            name="administrationRoute"
            label="Способ введения"
            category="ordersAdministrationRoute"
            value={value.route}
            fixedOptions={administrationRoutes}
            onChange={(route) => onChange({ route })}
          />
        </div>
      )}
      <div>
        <div className={ui.fieldLabel} id="prescription-hours-label">
          Время введения
        </div>
        <div className={styles.hours} role="group" aria-labelledby="prescription-hours-label">
          {hours.map((hour) => {
            const selected = value.hours.includes(hour);
            return (
              <button
                key={hour}
                type="button"
                className={`${selected ? ui.primaryButton : ui.secondaryButton} ${ui.compactButton}`}
                aria-pressed={selected}
                data-frequent={frequentHours.has(hour) || undefined}
                onClick={() =>
                  onChange({
                    hours: selected
                      ? value.hours.filter((item) => item !== hour)
                      : hours.filter((item) => item === hour || value.hours.includes(item)),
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
