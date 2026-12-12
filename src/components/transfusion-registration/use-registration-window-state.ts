import { isBoolean, useSessionState } from '../workspace-session/use-session-state';
import { useSavedDocumentList } from '../saved-document/saved-document-list';
import type { SavedDocumentReference } from '../saved-document/use-document-state';

export const useRegistrationWindowState = (record: SavedDocumentReference | null) => {
  const [registryOpen, setRegistryOpen] = useSessionState(
    'rao:ui:registration:registry',
    false,
    isBoolean,
  );
  const [returnToPatientDetails, setReturnToPatientDetails] = useSessionState(
    'rao:ui:registration:return-to-patient',
    false,
    isBoolean,
  );
  const [patientDetailsOpen, setPatientDetailsOpen] = useSessionState(
    'rao:ui:registration:patient',
    false,
    isBoolean,
  );
  const [tableEditorOpen, setTableEditorOpen] = useSessionState(
    'rao:ui:registration:table',
    false,
    isBoolean,
  );
  const savedList = useSavedDocumentList({
    kind: 'registration',
    record,
    open: registryOpen,
    onOpen: () => setRegistryOpen(true),
  });
  return {
    savedList,
    registryOpen,
    setRegistryOpen,
    returnToPatientDetails,
    setReturnToPatientDetails,
    patientDetailsOpen,
    setPatientDetailsOpen,
    tableEditorOpen,
    setTableEditorOpen,
  };
};
