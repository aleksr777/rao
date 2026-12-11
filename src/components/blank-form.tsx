import { layouts } from './form-layouts';
import { GroupedPaper } from './grouped-paper/grouped-paper';
import { OrderEditor } from './orders/order-editor';
import { isOrderEditorGroup } from './orders/order-editor-group';
import { useControlledMedications } from './orders/use-controlled-medications';
import { useInvestigations } from './orders/use-investigations';
import { usePrescriptions } from './orders/use-prescriptions';
import { usePatientDetails } from './orders/use-patient-details';
import { useState } from 'react';
import {
  adoptCurrentRecipientFromValues,
  readCurrentRecipient,
} from '../storage/repositories/current-recipient';
import { PrintActions } from './print-actions';
import { RecipientToolbar } from './site-navigation/recipient-toolbar';
import type { AppPage } from './site-navigation/site-navigation';
import { RecipientDatabaseModal } from './transfusion-protocol/recipient-database-modal';
import { usePagePrint } from './use-page-print';
import { isBoolean, useSessionState } from './workspace-session/use-session-state';

export const BlankForm = ({ page }: { page: AppPage }) => {
  const [activeGroup, setActiveGroup] = useSessionState<string | null>(
    `rao:ui:${page}:active-group`,
    null,
    (value): value is string | null =>
      value === null || (typeof value === 'string' && isOrderEditorGroup(value)),
  );
  const [recipient, setRecipient] = useState(readCurrentRecipient);
  const patient = usePatientDetails(recipient);
  const prescriptions = usePrescriptions(recipient, patient.values.date);
  const controlled = useControlledMedications(recipient, patient.values.date);
  const investigations = useInvestigations(recipient, patient.values.date);
  const { title, pages, orientation } = layouts(patient.values, prescriptions.values, {
    controlled: controlled.values,
    investigations: investigations.values,
  })[page];
  const { printPageNumber, printPage } = usePagePrint(orientation);
  const [registryOpen, setRegistryOpen] = useSessionState(
    `rao:ui:${page}:registry`,
    false,
    isBoolean,
  );
  const refreshRecipient = () => setRecipient(readCurrentRecipient());

  return (
    <main className="app-shell" aria-label={title}>
      <style>{`@page { size: A4 ${printPageNumber !== null && orientation === 'landscape' ? 'portrait' : orientation}; margin: 0; }`}</style>
      <header className="app-header">
        <div className="toolbar-wrap">
          <RecipientToolbar
            recipientName={recipient?.fullName}
            recipientAbo={recipient?.profile.recipientAbo}
            recipientRh={recipient?.profile.recipientRh}
            currentRecipientAvailable={Boolean(recipient)}
            onOpenCurrentRecipient={() => setRegistryOpen(true)}
            onOpenRecipients={() => setRegistryOpen(true)}
          />
          <PrintActions pageCount={pages.length} onPrint={printPage} />
        </div>
      </header>
      <GroupedPaper
        className="blank-sheets"
        readOnly={page !== 'orders'}
        printPageNumber={printPageNumber}
        orientation={orientation}
        onOpenGroup={(group) => {
          if (page === 'orders' && isOrderEditorGroup(group)) setActiveGroup(group);
        }}
      >
        {pages.map((content, index) => (
          <section
            key={index}
            aria-label={`${title}, страница ${index + 1}`}
            data-print-hidden={
              printPageNumber !== null && printPageNumber !== index + 1 ? true : undefined
            }
            className={page === 'orders' ? 'orders-paper' : undefined}
          >
            {content}
          </section>
        ))}
      </GroupedPaper>
      {page === 'orders' && (
        <OrderEditor
          group={activeGroup}
          patient={patient}
          prescriptions={prescriptions}
          controlled={controlled}
          investigations={investigations}
          onClose={() => setActiveGroup(null)}
        />
      )}
      {registryOpen && (
        <RecipientDatabaseModal
          initialRecipientId={recipient?.id}
          onClose={() => setRegistryOpen(false)}
          onUseRecipient={(record) => {
            const selected = adoptCurrentRecipientFromValues({
              ...record.profile,
              recipientId: String(record.id),
              recipientName: record.fullName,
            });
            setRecipient(selected);
            return Boolean(selected);
          }}
          onRecipientDeleted={refreshRecipient}
          onRecipientDisconnected={refreshRecipient}
        />
      )}
    </main>
  );
};
