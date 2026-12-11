import styles from './BackToTop.module.css';

export function BackToTop() {
  return <a className={styles.button} href="#top" aria-label="Наверх">↑</a>;
}
