import styles from './PriceCards.module.css';
import type { PriceCategory } from '../src/data/prices';

export function PriceCards({ categories, bookingUrl }: { categories: readonly PriceCategory[]; bookingUrl: string }) {
  return <div className={styles.cards}>
    {categories.map((category, index) => (
      <article className={styles.card} key={category.title}>
        <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
        <h3>{category.title}</h3>
        <div className={styles.rows}>
          {category.services.slice(0, 3).map(([service, price]) => <p key={service}><span>{service}</span><b>{price}</b></p>)}
        </div>
        <div className={styles.footer}><span className={styles.divider} aria-hidden="true" /><a href={bookingUrl}>Все услуги и цены в DIKIDI</a></div>
      </article>
    ))}
  </div>;
}
