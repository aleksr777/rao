import type { RecipientMatchAction } from './recipient-action-button';
import { AnimatedMessage } from '../animated-reveal/animated-message';
import { useState } from 'react';
import { findRecipientsByName, type RecipientRecord } from '../../storage/repositories/recipients';
import Modal from '../modal/modal';
import { RecipientMatchList } from './recipient-match-list';
import { RecipientDataForm } from './recipient-data-form';
import { RecipientDuplicateNotice } from './recipient-duplicate-notice';
import { recipientCreationValues } from './recipient-creation-values';
import type { ProtocolValues } from './protocol-types';
import styles from './recipient-edit-modal.module.css';
import { isStringRecord, useSessionState } from '../workspace-session/use-session-state';

type Props = {
  onClose: () => void;
  onCreate: (fullName: string, values: ProtocolValues) => void | Promise<void>;
  onExisting: (recipient: RecipientRecord) => void | Promise<void>;
  existingAction?: RecipientMatchAction;
};

const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru-RU');
export const RecipientNewModal = ({
  onClose,
  onCreate,
  onExisting,
  existingAction = 'select',
}: Props) => {
  const sessionKey = `rao:ui:recipient-new:${window.location.hash}`;
  const [values, setValues] = useSessionState<ProtocolValues>(sessionKey, {}, isStringRecord);
  const close = () => {
    window.sessionStorage.removeItem(sessionKey);
    onClose();
  };
  const fullName = values.recipientName ?? '';
  const [matches, setMatches] = useState<RecipientRecord[] | null>(null);
  const [checkedName, setCheckedName] = useState('');
  const [viewing, setViewing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  const changeValues = (changes: ProtocolValues) => {
    setValues((current) => ({ ...current, ...changes }));
    if ('recipientName' in changes) {
      setMatches(null);
      setCheckedName('');
      setError('');
    }
  };

  const create = async () => {
    if (checking) return;
    const name = fullName.trim().replace(/\s+/g, ' ');
    if (!name) {
      setError('Введите ФИО пациента.');
      return;
    }
    setChecking(true);
    setError('');
    try {
      if (checkedName !== normalize(name)) {
        const candidates = await findRecipientsByName(name);
        setMatches(candidates);
        setCheckedName(normalize(name));
        if (candidates.length > 0) return;
      }
      await onCreate(name, recipientCreationValues(values, name));
      close();
    } catch (cause) {
      console.error('Не удалось создать пациента:', cause);
      setError(cause instanceof Error ? cause.message : 'Не удалось создать пациента.');
    } finally {
      setChecking(false);
    }
  };

  const selectExisting = async (recipient: RecipientRecord) => {
    if (checking) return;
    setChecking(true);
    setError('');
    try {
      await onExisting(recipient);
      close();
    } catch (cause) {
      console.error('Не удалось использовать пациента:', cause);
      setError('Не удалось использовать выбранного пациента.');
    } finally {
      setChecking(false);
    }
  };
  const modalActions = { onClose: close, onDone: viewing ? close : create, showCancel: true };

  return (
    <Modal title="Новый пациент" className={styles.modal} dismissible={!checking} {...modalActions}>
      {viewing && matches?.length ? (
        <>
          <RecipientMatchList
            matches={matches}
            busy={checking}
            action={existingAction}
            onBack={() => setViewing(false)}
            onUse={(recipient) => void selectExisting(recipient)}
          />
          <AnimatedMessage message={error} className={styles.error} role="alert" />
        </>
      ) : (
        <RecipientDataForm
          values={values}
          onChange={changeValues}
          onSubmit={() => void create()}
          busy={checking}
          error={error}
          showClinicalSections={false}
        >
          <RecipientDuplicateNotice
            count={matches?.length ?? 0}
            open={checkedName === normalize(fullName) && Boolean(matches?.length)}
            onView={() => setViewing(true)}
          />
        </RecipientDataForm>
      )}
    </Modal>
  );
};
