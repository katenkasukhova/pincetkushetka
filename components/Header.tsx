'use client';
import { useEffect, useState } from 'react';

import styles from './Header.module.css';

const links = [
  { href: '#promotions', label: 'Акции' },
  { href: '#prices', label: 'Цены' },
  { href: '#masters', label: 'Мастера' },
  { href: '#reviews', label: 'Отзывы' },
  { href: '#why-us', label: 'Почему мы' },
  { href: '#faq', label: 'Частые вопросы' },
  { href: '#contacts', label: 'Контакты' },
];

export function Header({ bookingUrl }: { bookingUrl: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateScrolled = () => setIsScrolled(window.scrollY > 8);
    updateScrolled();
    window.addEventListener('scroll', updateScrolled, { passive: true });
    return () => window.removeEventListener('scroll', updateScrolled);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
      <div className={styles.inner}>
        <a className={styles.brand} href="#top" aria-label="На главную — Пинцет и кушетка" onClick={closeMenu}>
          <span className={styles.brandTitle}>Пинцет <span>&amp;</span> Кушетка</span>
          <span className={styles.brandSubtitle}><i aria-hidden="true" />студия эстетики<i aria-hidden="true" /></span>
        </a>
        <nav className={styles.desktopNav} aria-label="Основная навигация">
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
        <a className={styles.booking} href={bookingUrl}>Записаться</a>
        <button
          className={styles.menuButton}
          type="button"
          aria-label={isOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span /><span />
        </button>
      </div>
      {isOpen && (
        <nav id="mobile-navigation" className={styles.mobileNav} aria-label="Мобильная навигация">
          {links.map((link) => <a key={link.href} href={link.href} onClick={closeMenu}>{link.label}</a>)}
          <a className={styles.mobileBooking} href={bookingUrl} onClick={closeMenu}>Записаться</a>
        </nav>
      )}
    </header>
  );
}
