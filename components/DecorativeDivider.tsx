import styles from './DecorativeDivider.module.css';

export function DecorativeDivider() {
  return <span className={styles.divider} aria-hidden="true"><i /><b /><i /></span>;
}
