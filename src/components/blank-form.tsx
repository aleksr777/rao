import { useEffect, useRef, useState } from 'react';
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

const layouts = {
  diaries: { title: 'Дневники', pages: [1], orientation: 'portrait' },
  orders: { title: 'Назначения', pages: [1, 2], orientation: 'landscape' },
};

export const BlankForm = ({ page }: { page: AppPage }) => {
  const { title, pages, orientation } = layouts[page];
  const paper = useRef<HTMLDivElement>(null);
  const [recipient, setRecipient] = useState(readCurrentRecipient);
  const [registryOpen, setRegistryOpen] = useSessionState(
    `rao:ui:${page}:registry`,
    false,
    isBoolean,
  );
  useEffect(() => {
    const resetPrint = () => {
      if (paper.current) delete paper.current.dataset.printPage;
    };
    window.addEventListener('afterprint', resetPrint);
    return () => window.removeEventListener('afterprint', resetPrint);
  }, []);
  const printPage = (number: number) => {
    if (paper.current) paper.current.dataset.printPage = String(number);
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
            {pages.map((number) => (
              <button
                key={number}
                type="button"
                className={`${ui.primaryButton} ${ui.toolbarButton} print-button`}
                onClick={() => printPage(number)}
              >
                {printPageLabel(number, pages.length)}
              </button>
            ))}
          </div>
        </div>
      </header>
      <div
        className="blank-sheets"
        ref={paper}
        data-document-paper=""
        data-orientation={orientation}
      >
        {pages.map((number) => (
          <section key={number} aria-label={`${title}, страница ${number}`} />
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
