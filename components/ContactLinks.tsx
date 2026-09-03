import styles from './ContactLinks.module.css';

type ContactLinksProps = {
  phone: string;
  telegramUrl: string | null;
  maxUrl: string | null;
};

function PhoneIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.7 3.5h3l1.2 4.2-2 1.5c1 2.2 2.7 3.9 4.9 4.9l1.5-2 4.2 1.2v3c0 .8-.7 1.5-1.5 1.5C10.5 17.8 6.2 13.5 6.2 6c0-.8.7-1.5 1.5-1.5Z" /></svg>;
}

function TelegramIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4.2 11.1 14.6-6.2c.7-.3 1.3.4 1 1.1L14.5 19c-.2.6-1.1.7-1.4.2l-2.5-3.7-3.3-1.2c-.7-.2-.8-1.2-.2-1.5l8-5.2-6.4 5.8" /></svg>;
}

function MaxIcon() {
  return <svg className={styles.maxIcon} viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="15" textAnchor="middle">max</text></svg>;
}

export function ContactLinks({ phone, telegramUrl, maxUrl }: ContactLinksProps) {
  const phoneUrl = `tel:${phone.replace(/[^+\d]/g, '')}`;

  return <div className={styles.links} aria-label="Способы связи">
    <a className={styles.link} href={phoneUrl} aria-label="Позвонить"><PhoneIcon /></a>
    {telegramUrl
      ? <a className={styles.link} href={telegramUrl} aria-label="Написать в Telegram"><TelegramIcon /></a>
      : <span className={`${styles.link} ${styles.unavailable}`} aria-label="Telegram: ссылка уточняется"><TelegramIcon /></span>}
    {maxUrl
      ? <a className={styles.link} href={maxUrl} aria-label="Написать в Max"><MaxIcon /></a>
      : <span className={`${styles.link} ${styles.unavailable}`} aria-label="Max: ссылка уточняется"><MaxIcon /></span>}
  </div>;
}
