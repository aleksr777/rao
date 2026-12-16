import { BlankForm } from './components/blank-form';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { LoadingIndicator } from './components/loading-indicator/loading-indicator';
import CustomScrollbar from './components/scrollbar/custom-scrollbar';
import { installPrintKeyboardGuard } from './domain/print-keyboard-guard';
import { SiteNavigation } from './components/site-navigation/site-navigation';
import { isWardPage, pageFromHash } from './components/site-navigation/form-pages';

type TransitionPhase = 'idle' | 'leaving' | 'entering';

const TRANSITION_DURATION_MS = 160;

const TransfusionForm = lazy(() => import('./components/transfusion-form'));
const getPage = () => pageFromHash(window.location.hash);

const App = () => {
  useEffect(() => installPrintKeyboardGuard(), []);
  const [page, setPage] = useState(getPage);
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
        {isWardPage(page) ? (
          <BlankForm key={page} page={page} />
        ) : (
          <Suspense fallback={<LoadingIndicator label="Открываем бланк…" />}>
            <TransfusionForm page={page} />
          </Suspense>
        )}
      </div>
      <CustomScrollbar />
    </>
  );
};

export default App;
