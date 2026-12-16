import { useRef, type PropsWithChildren, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import ui from '../../styles/ui';
import styles from './modal.module.css';
import { useModalAutoHeight } from './use-modal-auto-height';
import { useModalBehavior } from './use-modal-behavior';

const Modal = ({
  title,
  onClose,
  onDone,
  doneDisabled = false,
  children,
  className = '',
  dismissible = true,
  showCancel = false,
  footerAction,
}: PropsWithChildren<{
  title: string;
  onClose: () => void;
  onDone?: () => void;
  doneDisabled?: boolean;
  className?: string;
  dismissible?: boolean;
  showCancel?: boolean;
  footerAction?: ReactNode;
}>) => {
  const { ref, label, state, requestClose } = useModalBehavior(onClose, dismissible);
  const contentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  useModalAutoHeight(ref, contentRef, { headerRef, footerRef });

  return createPortal(
    <dialog
      ref={ref}
      tabIndex={-1}
      className={[styles.modal, className].filter(Boolean).join(' ')}
      data-state={state}
      aria-labelledby={label}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
    >
      <div ref={headerRef} className={styles.header}>
        {dismissible && (
          <button
            type="button"
            className={styles.close}
            aria-label="Закрыть"
            onClick={requestClose}
          >
            ×
          </button>
        )}
        <h2 className={styles.title} id={label}>
          {title}
        </h2>
      </div>
      <div className={styles.viewport} data-modal-scroll-viewport>
        <div ref={contentRef} className={styles.content}>
          {children}
        </div>
      </div>
      {dismissible && (
        <div ref={footerRef} className={styles.footer}>
          {footerAction}
          {showCancel && (
            <button type="button" className={ui.secondaryButton} onClick={requestClose}>
              Отмена
            </button>
          )}
          <button
            type="button"
            className={ui.primaryButton}
            disabled={doneDisabled}
            onClick={onDone ?? requestClose}
          >
            Готово
          </button>
        </div>
      )}
    </dialog>,
    document.body,
  );
};

export default Modal;
