import { layouts } from './form-layouts';
import { GroupedPaper } from './grouped-paper/grouped-paper';
import { OrderEditor } from './orders/order-editor';
import { isOrderPatientGroup } from './orders/order-group-titles';
import type { RecipientRecord } from '../storage/repositories/recipients';
import { isOrderEditorGroup } from './orders/order-editor-group';
import { useOrderWorkspace } from './orders/use-order-workspace';
import { switchCurrentRecipient } from '../storage/repositories/current-recipient';
import { PrintActions } from './print-actions';
import { RecipientToolbar } from './site-navigation/recipient-toolbar';
import type { WardPage } from './site-navigation/form-pages';
import { RecipientDatabaseModal } from './transfusion-protocol/recipient-database-modal';
import { usePagePrint } from './use-page-print';
import { isBoolean, useSessionState } from './workspace-session/use-session-state';

export const BlankForm = ({ page }: { page: WardPage }) => {
  const [activeGroup, setActiveGroup] = useSessionState<string | null>(
    `rao:ui:${page}:active-group`,
    null,
    (value): value is string | null =>
      value === null || (typeof value === 'string' && isOrderEditorGroup(value)),
  );
  const workspace = useOrderWorkspace(page === 'orders');
  const { recipient, patient, prescriptions, controlled, investigations, notes } = workspace;
  const { title, pages, orientation } = layouts(patient.values, prescriptions.values, {
    controlled: controlled.values,
    investigations: investigations.values,
    notes: notes.values,
    onToggleHour: page === 'orders' && workspace.canEdit ? prescriptions.toggleHour : undefined,
  })[page];
  const { printPageNumber, printPage } = usePagePrint(orientation);
  const [registryOpen, setRegistryOpen] = useSessionState(
    `rao:ui:${page}:registry`,
    false,
    isBoolean,
  );

  const openRecipients = () => setRegistryOpen(true);
  const selectRecipient = async (record: RecipientRecord) => {
    try {
      await switchCurrentRecipient(record);
      const { id, fullName, profile } = record;
      if (!isOrderPatientGroup(activeGroup)) setActiveGroup(null);
      workspace.selectRecipient({ id, fullName, profile });
      return true;
    } catch (error) {
      console.error('Не удалось выбрать пациента:', error);
      return false;
    }
  };
  const disconnectRecipient = () => {
    if (!isOrderPatientGroup(activeGroup)) setActiveGroup(null);
    workspace.selectRecipient(null);
  };
  const canOpenGroup = (group: string) =>
    page === 'orders' &&
    isOrderEditorGroup(group) &&
    (workspace.canEdit || (!recipient && isOrderPatientGroup(group)));

  if (page === 'orders' && !workspace.ready)
    return (
      <main className="app-shell" role="status">
        {workspace.error || 'Открываем назначения…'}
      </main>
    );

  return (
    <main className="app-shell" data-ward-form aria-label={title}>
      <style>{`@page { size: A4 ${printPageNumber !== null && orientation === 'landscape' ? 'portrait' : orientation}; margin: 0; }`}</style>
      <header className="app-header">
        <div className="toolbar-wrap">
          <RecipientToolbar
            recipientName={recipient?.fullName}
            recipientAbo={recipient?.profile.recipientAbo}
            recipientRh={recipient?.profile.recipientRh}
            currentRecipientAvailable={Boolean(recipient)}
            onOpenCurrentRecipient={openRecipients}
            onOpenRecipients={openRecipients}
          />
          <PrintActions
            pageCount={pages.length}
            onPrint={printPage}
            canPrint={!workspace.identityConflict || page !== 'orders'}
            onSave={page === 'orders' ? workspace.save : undefined}
            canSave={workspace.canSave && !workspace.saving}
          />
        </div>
      </header>
      {(workspace.error || workspace.saveStatus) && (
        <p role="status">{workspace.error || workspace.saveStatus}</p>
      )}
      {page === 'orders' && !recipient && (
        <p role="status">Выберите пациента из базы данных для заполнения назначений.</p>
      )}
      {page === 'orders' && workspace.identityConflict && (
        <p role="alert">
          Данные пациента в черновике не совпадают с карточкой. Просмотр, редактирование, сохранение
          и печать заблокированы.
        </p>
      )}
      <GroupedPaper
        className="blank-sheets"
        readOnly={page !== 'orders' || workspace.identityConflict}
        canOpenGroup={canOpenGroup}
        printPageNumber={printPageNumber}
        orientation={orientation}
        onOpenGroup={(group) => {
          if (canOpenGroup(group)) setActiveGroup(group);
        }}
      >
        {(!workspace.identityConflict || page !== 'orders') &&
          pages.map((content, index) => (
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
      {page === 'orders' && activeGroup && canOpenGroup(activeGroup) && (
        <OrderEditor
          group={activeGroup}
          recipient={recipient}
          onOpenRecipients={openRecipients}
          onSelectRecipient={selectRecipient}
          onRecipientDisconnected={disconnectRecipient}
          patient={patient}
          notes={notes}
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
          onUseRecipient={selectRecipient}
          onRecipientDeleted={(id) => {
            setActiveGroup(null);
            workspace.forgetRecipient(id);
          }}
          onRecipientDisconnected={disconnectRecipient}
        />
      )}
    </main>
  );
};
