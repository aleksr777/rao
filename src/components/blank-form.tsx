import { layouts } from './form-layouts';
import { GroupedPaper } from './grouped-paper/grouped-paper';
import { isOrderGroup } from './orders/order-group-titles';
import { OrderGroupModal } from './orders/order-group-modal';
import { PrescriptionChart } from './orders/prescription-chart';
import { PrescriptionModal } from './orders/prescription-modal';
import { getPrescriptionRow } from './orders/prescription-model';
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
  const { title, pages, orientation } = layouts[page];
  const { printPageNumber, printPage } = usePagePrint(orientation);
  const [activeGroup, setActiveGroup] = useSessionState<string | null>(
    `rao:ui:${page}:active-group`,
    null,
    (value): value is string | null =>
      value === null || isOrderGroup(value) || getPrescriptionRow(value) !== null,
  );
  const [recipient, setRecipient] = useState(readCurrentRecipient);
  const { values: patientDetails, change: changePatientDetails } = usePatientDetails(recipient);
  const { values: prescriptions, change: changePrescription } = usePrescriptions(
    recipient,
    patientDetails.date,
  );
  const activePrescription = getPrescriptionRow(activeGroup);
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
          if (page === 'orders' && (isOrderGroup(group) || getPrescriptionRow(group) !== null))
            setActiveGroup(group);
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
            {page === 'orders' && index === 0 ? (
              <PrescriptionChart values={patientDetails} prescriptions={prescriptions} />
            ) : (
              content
            )}
          </section>
        ))}
      </GroupedPaper>
      {page === 'orders' && activePrescription !== null ? (
        <PrescriptionModal
          key={activePrescription}
          row={activePrescription}
          value={prescriptions[activePrescription]}
          onChange={(patch) => changePrescription(activePrescription, patch)}
          onClose={() => setActiveGroup(null)}
        />
      ) : isOrderGroup(activeGroup) ? (
        <OrderGroupModal
          group={activeGroup}
          values={patientDetails}
          onChange={changePatientDetails}
          onClose={() => setActiveGroup(null)}
        />
      ) : null}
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
