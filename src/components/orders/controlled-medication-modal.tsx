import Modal from '../modal/modal';
import { FormInput, FormTextarea } from '../form-input/form-input';
import { SavedOptionsField } from '../transfusion-protocol/saved-options-field';
import ui from '../../styles/ui';
import { administrationRoutes } from './prescription-model';
import {
  controlledMedicationTitle,
  type ControlledMedication,
} from './controlled-medication-model';

type Props = {
  row: number;
  value: ControlledMedication;
  onChange: (patch: Partial<ControlledMedication>) => void;
  onClose: () => void;
};

export const ControlledMedicationModal = ({ row, value, onChange, onClose }: Props) => (
  <Modal title={controlledMedicationTitle(row)} onClose={onClose}>
    <div className={ui.stack}>
      <div className={ui.formGrid}>
        <label>
          Дата введения
          <FormInput
            name="date"
            type="date"
            showToday
            value={value.date}
            onValueChange={(date) => onChange({ date })}
          />
        </label>
        <label>
          Время введения
          <FormInput
            name="time"
            type="time"
            value={value.time}
            onValueChange={(time) => onChange({ time })}
          />
        </label>
      </div>
      <label className={ui.stack}>
        <span className={ui.fieldLabel}>Наименование препарата и дозировка</span>
        <FormInput
          name="medication"
          value={value.medication}
          onChange={(event) => onChange({ medication: event.target.value })}
        />
      </label>
      <div>
        <div className={ui.fieldLabel}>Способ введения</div>
        <SavedOptionsField
          name="administrationRoute"
          label="Способ введения"
          category="ordersAdministrationRoute"
          fixedOptions={administrationRoutes}
          value={value.route}
          onChange={(route) => onChange({ route })}
        />
      </div>
      <div className={ui.formGrid}>
        <label>
          Фамилия и инициалы назначившего
          <FormInput
            name="prescriber"
            value={value.prescriber}
            onChange={(event) => onChange({ prescriber: event.target.value })}
          />
        </label>
        <label>
          Фамилия и инициалы исполнителя
          <FormInput
            name="administrator"
            value={value.administrator}
            onChange={(event) => onChange({ administrator: event.target.value })}
          />
        </label>
      </div>
      <label className={ui.stack}>
        <span className={ui.fieldLabel}>Примечания</span>
        <FormTextarea
          name="notes"
          value={value.notes}
          onChange={(event) => onChange({ notes: event.target.value })}
        />
      </label>
    </div>
  </Modal>
);
