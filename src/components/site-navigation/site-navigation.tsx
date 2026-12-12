import { useEffect, useRef, useState } from 'react';
import { formHref, isWardPage, transfusionPages, wardPages, type AppPage } from './form-pages';
import styles from './site-navigation.module.css';

export const SiteNavigation = ({ current }: { current: AppPage }) => {
  const [open, setOpen] = useState(false);
  const [transfusionOpen, setTransfusionOpen] = useState(() => !isWardPage(current));
  const panel = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isWardPage(current)) setTransfusionOpen(true);
  }, [current]);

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

  const pageLink = ({ id, label }: { id: AppPage; label: string }) => (
    <a
      key={id}
      href={formHref(id)}
      className={styles.link}
      aria-current={id === current ? 'page' : undefined}
      onClick={() => setOpen(false)}
    >
      {label}
    </a>
  );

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
        {wardPages.map(pageLink)}
        <button
          type="button"
          className={`${styles.link} ${styles.sectionToggle}`}
          aria-expanded={transfusionOpen}
          aria-controls="transfusion-links"
          onClick={() => setTransfusionOpen((expanded) => !expanded)}
        >
          Трансфузия
        </button>
        <div id="transfusion-links" className={styles.submenu} hidden={!transfusionOpen}>
          {transfusionPages.map(pageLink)}
        </div>
      </div>
    </nav>
  );
};
