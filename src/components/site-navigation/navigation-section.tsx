import { useEffect, useState } from 'react';
import { formHref, type AppPage } from './form-pages';
import styles from './site-navigation.module.css';

type Props = {
  id: string;
  label: string;
  current: AppPage;
  pages: readonly { id: AppPage; label: string }[];
  onNavigate: () => void;
};

export const NavigationSection = ({ id, label, current, pages, onNavigate }: Props) => {
  const active = pages.some((page) => page.id === current);
  const [expanded, setExpanded] = useState(active);

  useEffect(() => {
    if (active) setExpanded(true);
  }, [active, current]);

  return (
    <>
      <button
        type="button"
        className={`${styles.link} ${styles.sectionToggle}`}
        aria-expanded={expanded}
        aria-controls={`${id}-links`}
        onClick={() => setExpanded((value) => !value)}
      >
        {label}
      </button>
      <div id={`${id}-links`} className={styles.submenu} hidden={!expanded}>
        {pages.map((page) => (
          <a
            key={page.id}
            href={formHref(page.id)}
            className={styles.link}
            aria-current={page.id === current ? 'page' : undefined}
            onClick={onNavigate}
          >
            {page.label}
          </a>
        ))}
      </div>
    </>
  );
};
