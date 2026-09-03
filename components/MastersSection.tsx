'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { Sparkle } from './Sparkle';
import styles from './MastersSection.module.css';

type Master = {
  id: string;
  name: string;
  specialization: string;
  keyServices: string[];
  photo: string;
  bookingUrl: string;
};

const specializationLabels: Record<string, string> = {
  'BROW MASTER': 'Мастер по бровям',
  'EXPRESS MASTER': 'Мастер по ресницам',
  'LAMI MASTER': 'Мастер по ламинированию',
  'PERMANENT MASTER': 'Мастер перманентного макияжа',
};

const getSpecializationLabel = (specialization: string) => specializationLabels[specialization] ?? specialization;

export function MastersSection({ masters }: { masters: Master[] }) {
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement>(null);

  const closeModal = () => setSelectedMaster(null);
  const orderedMasters = [...masters].sort((left, right) => left.name.localeCompare(right.name, 'ru'));

  const openMaster = (master: Master, trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setSelectedMaster(master);
  };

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
      {orderedMasters.map((master) => (
        <article className={styles.master} key={master.id}>
          <div className={styles.masterContent}>
            <div className={styles.masterPhoto}>
              <Image fill src={`/${master.photo}`} alt={`Мастер ${master.name}`} sizes="(max-width: 767px) 96px, 108px" />
            </div>
            <div className={styles.masterInfo}>
              <div className={styles.nameRow}><span className={styles.nameSparkle}><Sparkle /></span><h3>{master.name}</h3></div>
              <p className={styles.specialization}>{getSpecializationLabel(master.specialization)}</p>
              <button className={styles.detailsLabel} type="button" aria-label={`Подробнее о ${master.name}`} onClick={(event) => openMaster(master, event.currentTarget)}>Подробнее</button>
            </div>
          </div>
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
              <p className={styles.dialogRole}>{getSpecializationLabel(selectedMaster.specialization)}</p>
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
