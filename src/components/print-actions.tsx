import ui from '../styles/ui';
import { printPageLabel } from '../domain/print-page-label';

export const PrintActions = ({
  pageCount,
  onPrint,
  onSave,
  canSave = false,
  canPrint = true,
}: {
  pageCount: number;
  onPrint: (pageNumber: number) => void;
  onSave?: () => void;
  canSave?: boolean;
  canPrint?: boolean;
}) => (
  <div className="print-actions" aria-label="Панель действий">
    <button
      type="button"
      className={`${ui.successButton} ${ui.toolbarButton}`}
      disabled={!onSave || !canSave}
      onClick={onSave}
      title={!canSave ? 'Укажите дату назначений и данные пациента' : undefined}
    >
      Сохранить
    </button>
    {Array.from({ length: pageCount }, (_, index) => (
      <button
        key={index}
        type="button"
        className={`${ui.primaryButton} ${ui.toolbarButton} print-button`}
        disabled={!canPrint}
        onClick={() => onPrint(index + 1)}
      >
        {printPageLabel(index + 1, pageCount)}
      </button>
    ))}
  </div>
);
