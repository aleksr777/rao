import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

export const usePagePrint = (orientation: string) => {
  const [printPageNumber, setPrintPageNumber] = useState<number | null>(null);

  useEffect(() => {
    const resetPrint = () => {
      delete document.documentElement.dataset.raoPrintRotated;
      setPrintPageNumber(null);
    };
    window.addEventListener('afterprint', resetPrint);
    return () => {
      window.removeEventListener('afterprint', resetPrint);
      delete document.documentElement.dataset.raoPrintRotated;
    };
  }, []);

  const printPage = (number: number) => {
    if (orientation === 'landscape') document.documentElement.dataset.raoPrintRotated = 'true';
    flushSync(() => setPrintPageNumber(number));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try {
          window.print();
        } catch (error) {
          delete document.documentElement.dataset.raoPrintRotated;
          setPrintPageNumber(null);
          throw error;
        }
      });
    });
  };

  return { printPageNumber, printPage };
};
