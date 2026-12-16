import { AnimatedReveal } from '../animated-reveal/animated-reveal';
import { formHref, type AppPage } from './form-pages';
import styles from './site-navigation.module.css';

type Props = {
  id: string;
  label: string;
  current: AppPage;
  pages: readonly { id: AppPage; label: string }[];
  expanded: boolean;
  onToggle: () => void;
  onNavigate: () => void;
};

export const NavigationSection = ({
  id,
  label,
  current,
  pages,
  expanded,
  onToggle,
  onNavigate,
}: Props) => {
  return (
    <div className={styles.section}>
      <button
        type="button"
        className={`${styles.link} ${styles.sectionToggle}`}
        aria-expanded={expanded}
        aria-controls={`${id}-links`}
        onClick={onToggle}
      >
        {label}
      </button>
      <AnimatedReveal id={`${id}-links`} open={expanded}>
        <div className={styles.submenu}>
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
      </AnimatedReveal>
    </div>
  );
};
