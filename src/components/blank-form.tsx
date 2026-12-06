import { layouts } from './form-layouts';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { printPageLabel } from '../domain/print-page-label';
import {
  adoptCurrentRecipientFromValues,
  readCurrentRecipient,
} from '../storage/repositories/current-recipient';
import ui from '../styles/ui';
import { RecipientToolbar } from './site-navigation/recipient-toolbar';
import type { AppPage } from './site-navigation/site-navigation';
import { RecipientDatabaseModal } from './transfusion-protocol/recipient-database-modal';
import { isBoolean, useSessionState } from './workspace-session/use-session-state';

export const BlankForm = ({ page }: { page: AppPage }) => {
  const { title, pages, orientation } = layouts[page];
  const [printPageNumber, setPrintPageNumber] = useState<number | null>(null);
  const [recipient, setRecipient] = useState(readCurrentRecipient);
  const [registryOpen, setRegistryOpen] = useSessionState(
    `rao:ui:${page}:registry`,
    false,
    isBoolean,
  );
  useEffect(() => {
    const resetPrint = () => setPrintPageNumber(null);
    window.addEventListener('afterprint', resetPrint);
    return () => window.removeEventListener('afterprint', resetPrint);
  }, []);
  const printPage = (number: number) => {
    flushSync(() => setPrintPageNumber(number));
    window.print();
  };
  const refreshRecipient = () => setRecipient(readCurrentRecipient());

  return (
    <main className="app-shell" aria-label={title}>
      <style>{`@page { size: A4 ${orientation}; margin: 0; }`}</style>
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
          <div className="print-actions" aria-label="Панель действий">
            <button type="button" className={`${ui.dangerButton} ${ui.toolbarButton}`} disabled>
              Очистить бланк
            </button>
            <button type="button" className={`${ui.successButton} ${ui.toolbarButton}`} disabled>
              Сохранить
            </button>
            {pages.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`${ui.primaryButton} ${ui.toolbarButton} print-button`}
                onClick={() => printPage(index + 1)}
              >
                {printPageLabel(index + 1, pages.length)}
              </button>
            ))}
          </div>
        </div>
      </header>
      <div
        className="blank-sheets"
        data-print-page={printPageNumber ?? undefined}
        data-document-paper=""
        data-orientation={orientation}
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
      </div>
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
