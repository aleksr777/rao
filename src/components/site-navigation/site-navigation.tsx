import { useEffect, useRef, useState } from 'react';
import { isWardPage, transfusionPages, wardPages, type AppPage } from './form-pages';
import { NavigationSection } from './navigation-section';
import styles from './site-navigation.module.css';

type Section = 'ward' | 'transfusion';

export const SiteNavigation = ({ current }: { current: AppPage }) => {
  const [open, setOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<Section | null>(() =>
    isWardPage(current) ? 'ward' : 'transfusion',
  );
  const panel = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setExpandedSection(isWardPage(current) ? 'ward' : 'transfusion');
  }, [current]);

  const toggleSection = (section: Section) =>
    setExpandedSection((expanded) => (expanded === section ? null : section));

  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: Event) => {
      if (event.target instanceof Node && !panel.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <nav ref={panel} className={styles.panel} aria-label="Бланки">
      <div className={styles.brand}>
        <img
          src={`${import.meta.env.BASE_URL}favicon.svg?v=6`}
          width="44"
          height="44"
          alt="Логотип приложения"
        />
      </div>
      <button
        ref={trigger}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="form-links"
        onClick={() => setOpen(!open)}
      >
        Меню бланков
      </button>
      <div id="form-links" className={styles.links} data-open={open}>
        <NavigationSection
          id="ward"
          label="Реанимация"
          current={current}
          pages={wardPages}
          expanded={expandedSection === 'ward'}
          onToggle={() => toggleSection('ward')}
          onNavigate={() => setOpen(false)}
        />
        <NavigationSection
          id="transfusion"
          label="Трансфузия"
          current={current}
          pages={transfusionPages}
          expanded={expandedSection === 'transfusion'}
          onToggle={() => toggleSection('transfusion')}
          onNavigate={() => setOpen(false)}
        />
      </div>
    </nav>
  );
};
