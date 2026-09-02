'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import styles from './MastersSection.module.css';

type Master = {
  id: string;
  name: string;
  specialization: string;
  keyServices: string[];
  photo: string;
  bookingUrl: string;
};

export function MastersSection({ masters }: { masters: Master[] }) {
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement>(null);

  const closeModal = () => setSelectedMaster(null);

  useEffect(() => {
    if (!selectedMaster) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };
    const keepFocusInDialog = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('keydown', keepFocusInDialog);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('keydown', keepFocusInDialog);
      lastTriggerRef.current?.focus();
    };
  }, [selectedMaster]);

  return (
    <div className={styles.masters}>
      {masters.map((master) => (
        <article className={styles.master} key={master.id}>
          <button
            className={styles.detailsTrigger}
            type="button"
            aria-label={`Подробнее о ${master.name}`}
            onClick={(event) => {
              lastTriggerRef.current = event.currentTarget;
              setSelectedMaster(master);
            }}
          >
            <div className={styles.masterPhoto}>
              <Image fill src={`/${master.photo}`} alt={`Мастер ${master.name}`} sizes="(max-width: 767px) 96px, 108px" />
            </div>
            <div className={styles.masterInfo}>
              <span className={styles.masterMark} aria-hidden="true" />
              <h3>{master.name}</h3>
              <p className={styles.specialization}>{master.specialization}</p>
              <span className={styles.masterServices}>{master.keyServices.slice(0, 2).map((service) => <span key={service}>{service}</span>)}</span>
              <span className={styles.detailsLabel}>Подробнее <span aria-hidden="true">→</span></span>
            </div>
          </button>
          <a className={styles.bookingLink} href={master.bookingUrl}>Записаться <span aria-hidden="true">→</span></a>
        </article>
      ))}

      {selectedMaster && (
        <div className={styles.overlay} onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
          <div className={styles.dialog} ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={`master-dialog-title-${selectedMaster.id}`}>
            <button className={styles.closeButton} ref={closeButtonRef} type="button" aria-label="Закрыть подробности мастера" onClick={closeModal}>×</button>
            <div className={styles.dialogPhoto}>
              <Image fill src={`/${selectedMaster.photo}`} alt={`Мастер ${selectedMaster.name}`} sizes="(max-width: 767px) 160px, 220px" />
            </div>
            <div className={styles.dialogContent}>
              <p className={styles.dialogRole}>{selectedMaster.specialization}</p>
              <h3 id={`master-dialog-title-${selectedMaster.id}`}>{selectedMaster.name}</h3>
              <p className={styles.servicesLabel}>Основные услуги</p>
              <ul>{selectedMaster.keyServices.map((service) => <li key={service}>{service}</li>)}</ul>
              <a className={styles.dialogBooking} href={selectedMaster.bookingUrl}>Записаться к мастеру</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
