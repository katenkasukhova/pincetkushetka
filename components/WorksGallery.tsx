'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './WorksGallery.module.css';

export function WorksGallery({ works }: { works: readonly string[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selected === null) return;
    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
      // The close button is the dialog's only interactive element.
      if (event.key === 'Tab') {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
      trigger?.focus();
    };
  }, [selected]);

  return <>
    <div className={styles.works}>
      {works.map((work, index) => <button className={styles.workPhoto} key={work} type="button" aria-label={`Увеличить фото ${index + 1}`} onClick={(event) => {
        triggerRef.current = event.currentTarget;
        setSelected(index);
      }}>
        <Image fill src={`/works/${work}`} alt={`Работа студии — фото ${index + 1}`} sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 50vw" />
      </button>)}
    </div>
    {selected !== null && createPortal(<div className={styles.overlay} onClick={(event) => {
      if (event.target === event.currentTarget) setSelected(null);
    }}>
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-label={`Работа студии — фото ${selected + 1}`}>
        <button className={styles.close} ref={closeRef} type="button" aria-label="Закрыть фото" onClick={() => setSelected(null)}>×</button>
        <div className={styles.enlargedPhoto}>
          <Image fill src={`/works/${works[selected]}`} alt={`Работа студии — фото ${selected + 1}`} sizes="(max-width: 1000px) 92vw, 960px" />
        </div>
      </div>
    </div>, document.body)}
  </>;
}
