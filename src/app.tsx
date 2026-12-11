import { BlankForm } from './components/blank-form';
import { useEffect, useRef, useState } from 'react';
import CustomScrollbar from './components/scrollbar/custom-scrollbar';
import { installPrintKeyboardGuard } from './domain/print-keyboard-guard';
import { SiteNavigation, type AppPage } from './components/site-navigation/site-navigation';

type TransitionPhase = 'idle' | 'leaving' | 'entering';

const TRANSITION_DURATION_MS = 160;

const getPage = (): AppPage =>
  !window.location.hash || window.location.hash === '#/orders' ? 'orders' : 'diaries';

const App = () => {
  useEffect(() => installPrintKeyboardGuard(), []);
  const [page, setPage] = useState<AppPage>(getPage);
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('idle');
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTransitionTimer = () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
    };

    const handleHashChange = () => {
      const nextPage = getPage();
      clearTransitionTimer();
      if (nextPage === page) {
        setTransitionPhase('idle');
        return;
      }

      setTransitionPhase('leaving');

      transitionTimerRef.current = window.setTimeout(() => {
        setPage(nextPage);
        setTransitionPhase('entering');

        requestAnimationFrame(() => {
          requestAnimationFrame(() => setTransitionPhase('idle'));
        });
      }, TRANSITION_DURATION_MS);
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      clearTransitionTimer();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [page]);

  useEffect(() => {
    document.documentElement.dataset.appPage = page;
    return () => {
      delete document.documentElement.dataset.appPage;
    };
  }, [page]);

  return (
    <>
      <SiteNavigation current={page} />
      <div
        className="app-page-transition"
        data-transition-phase={transitionPhase}
        aria-live="polite"
      >
        <BlankForm key={page} page={page} />
      </div>
      <CustomScrollbar />
    </>
  );
};

export default App;
