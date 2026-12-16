import { useLayoutEffect, useRef, useState, type PropsWithChildren, type RefObject } from 'react';
import './grouped-paper.css';

type Props = PropsWithChildren<{
  className: string;
  readOnly: boolean;
  paperRef?: RefObject<HTMLDivElement>;
  printPageNumber?: number | null;
  orientation?: string;
  onOpenGroup?: (group: string) => void;
  canOpenGroup?: (group: string) => boolean;
}>;

export const GroupedPaper = ({
  children,
  className,
  readOnly,
  paperRef,
  printPageNumber,
  orientation,
  onOpenGroup,
  canOpenGroup,
}: Props) => {
  const localRef = useRef<HTMLDivElement>(null);
  const ref = paperRef ?? localRef;
  const [group, setGroup] = useState<string | null>(null);

  const highlight = (target: EventTarget | null) => {
    const paper = ref.current;
    let node = target instanceof Element ? target : null;
    if (!readOnly && paper && paper.contains(node)) {
      while (node && node !== paper) {
        const name = node.getAttribute('data-cell-group');
        if (name && (!canOpenGroup || canOpenGroup(name))) {
          setGroup(name);
          return;
        }
        node = node.parentElement;
      }
    }
    setGroup(null);
  };

  useLayoutEffect(() => {
    const cells = ref.current?.querySelectorAll('[data-cell-group]');
    if (!cells) return;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      if (!readOnly && group && cell.getAttribute('data-cell-group') === group)
        cell.setAttribute('data-group-highlight', '');
      else cell.removeAttribute('data-group-highlight');
    }
    if (readOnly) setGroup(null);
  }, [children, group, readOnly, ref]);

  return (
    <div
      ref={ref}
      className={className}
      data-print-page={printPageNumber ?? undefined}
      data-orientation={orientation}
      data-document-paper
      data-read-only={readOnly || undefined}
      onClick={(event) => {
        if (readOnly || !onOpenGroup) return;
        const node =
          event.target instanceof Element ? event.target.closest('[data-cell-group]') : null;
        const name = node?.getAttribute('data-cell-group');
        if (name && ref.current?.contains(node) && (!canOpenGroup || canOpenGroup(name)))
          onOpenGroup(name);
      }}
      onKeyDown={(event) => {
        if (readOnly || !onOpenGroup || (event.key !== 'Enter' && event.key !== ' ')) return;
        const node =
          event.target instanceof Element ? event.target.closest('[data-cell-group]') : null;
        const name = node?.getAttribute('data-cell-group');
        if (name && ref.current?.contains(node) && (!canOpenGroup || canOpenGroup(name))) {
          event.preventDefault();
          onOpenGroup(name);
        }
      }}
      onMouseOver={(event) => highlight(event.target)}
      onMouseMove={(event) => highlight(event.target)}
      onMouseLeave={() => setGroup(null)}
      onFocus={(event) => highlight(event.target)}
      onBlur={(event) => highlight(event.relatedTarget)}
    >
      {children}
    </div>
  );
};
