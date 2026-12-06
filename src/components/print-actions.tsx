import ui from '../styles/ui';
import { printPageLabel } from '../domain/print-page-label';

export const PrintActions = ({
  pageCount,
  onPrint,
}: {
  pageCount: number;
  onPrint: (pageNumber: number) => void;
}) => (
  <div className="print-actions" aria-label="Панель действий">
    <button type="button" className={`${ui.dangerButton} ${ui.toolbarButton}`} disabled>
      Очистить бланк
    </button>
    <button type="button" className={`${ui.successButton} ${ui.toolbarButton}`} disabled>
      Сохранить
    </button>
    {Array.from({ length: pageCount }, (_, index) => (
      <button
        key={index}
        type="button"
        className={`${ui.primaryButton} ${ui.toolbarButton} print-button`}
        onClick={() => onPrint(index + 1)}
      >
        {printPageLabel(index + 1, pageCount)}
      </button>
    ))}
  </div>
);
