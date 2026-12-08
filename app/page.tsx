import Image from 'next/image';
import type { ReactNode } from 'react';
import { AssistantWidget } from '../components/AssistantWidget';
import { ContactLinks } from '../components/ContactLinks';
import { BookingForm } from '../components/BookingForm';
import { DecorativeDivider } from '../components/DecorativeDivider';
import { Header } from '../components/Header';
import { MastersSection } from '../components/MastersSection';
import { PriceCards } from '../components/PriceCards';
import { ReviewsCarousel } from '../components/ReviewsCarousel';
import { WorksGallery } from '../components/WorksGallery';
import { Sparkle } from '../components/Sparkle';
import { content } from '../src/data/content';
import { priceCategories } from '../src/data/prices';
import { works } from '../src/data/works';
import styles from './page.module.css';

const bookingUrl = content.contacts.bookingUrl;
const fullPriceUrl = bookingUrl.replace(/^http:/, 'https:');
const showAssistant = false;
const facts = [
  { title: 'Время для себя', text: 'Мягкие кушетки и рабочие места со шторами — посмотрите, как устроена наша студия.' },
  { title: 'Результат по вашим пожеланиям', text: 'Перед процедурой можно обсудить форму, оттенок и эффект, а также показать мастеру понравившиеся примеры.' },
  { title: 'Мастер под вашу задачу', text: 'В студии работают специалисты по бровям, ресницам, макияжу и перманенту. Выберите своё направление и познакомьтесь с мастерами.' },
];
const addressMapUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(content.contacts.address)}`;
function Section({ id, title, children, accent = false }: { id?: string; title: string; children: ReactNode; accent?: boolean }) {
  return <section id={id} className={styles.section}>{accent && <div className={styles.rule} aria-hidden="true"><span /></div>}<h2>{title}</h2>{children}</section>;
}

export default function Home() {
  const publicFaq = content.faq.filter((item) => item.status === 'confirmed');
  return <main id="top">
    <Header bookingUrl={bookingUrl} />
    <section className={styles.hero}>
      <div className={styles.heroCopy}><h1>Брови. Ресницы.<br />Отдых.</h1><p className={styles.lead}>Студия эстетики в Москве,<br />на 8-й улице Соколиной Горы.</p><div className={styles.heroActions}><a className={styles.primary} href={bookingUrl}>Записаться онлайн</a><a className={styles.secondary} href="#prices">Услуги и цены</a></div></div>
      <span className={styles.heroBridge} aria-hidden="true"><i /></span>
      <Image className={styles.heroArt} src="/images/hero-woman-brow-contour.png" alt="Тонкий графический абрис девушки с рукой у брови" width={1024} height={1536} priority sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 42vw, 500px" />
    </section>
    <Section id="promotions" title="Акции"><div className={styles.promos}>{content.promotions.map((promotion, index) => <article className={styles.promotion} key={promotion.id}><span className={styles.promoLabel}>Акция</span><div className={styles.discountRow}><b className={styles.discount}>{promotion.benefit}</b><span className={styles.promoSparkles}>{Array.from({ length: [3, 1, 2][index] }).map((_, sparkleIndex) => <Sparkle key={sparkleIndex} />)}</span></div><h3>{promotion.title}</h3><p>{promotion.condition}</p><div className={styles.promoDivider}><DecorativeDivider /></div><a href={promotion.bookingUrl}>Записаться</a></article>)}</div></Section>
    <Section id="prices" title="Цены"><PriceCards categories={priceCategories} bookingUrl={fullPriceUrl} /></Section>
    <Section id="works" title="Наши работы"><WorksGallery works={works} /></Section>
    <Section id="masters" title="Мастера"><MastersSection masters={content.masters} /></Section>
    <Section id="reviews" title="Отзывы"><ReviewsCarousel reviews={content.reviews} /></Section>
    <Section id="why-us" title="Почему мы">
      <div className={styles.factsLayout}>
        <div className={styles.facts}>{facts.map((fact) => <article key={fact.title}><h3>{fact.title}</h3><p>{fact.text}</p></article>)}</div>
        <figure className={styles.salonPhoto}><Image src="/salon/interior.jpg" alt="Мягкие кушетки и шторы между рабочими местами в студии" width={768} height={1024} sizes="(max-width: 767px) calc(100vw - 40px), 460px" /><figcaption>Пространство «Пинцет &amp; Кушетка»</figcaption></figure>
      </div>
    </Section>
    {showAssistant && <section id="assistant" className={styles.assistant}><h2>ИИ-консультант</h2><p>Скоро поможет выбрать услугу, мастера и подходящую акцию.</p><p className={styles.assistantTeaser}><span aria-hidden="true" />Скоро</p></section>}
    <Section id="faq" title="Частые вопросы"><div className={styles.faq}>{publicFaq.map((item) => <details key={item.id}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></Section>
    <Section id="contacts" title="Контакты">
      <div className={styles.contactsLayout}>
        <div className={styles.contacts}>
          <p className={styles.contactAddress}>{content.contacts.address}</p>
          <p>{content.contacts.workingHours}</p>
          <a href={`tel:${content.contacts.phone.replace(/[^+\d]/g, '')}`}>{content.contacts.phone}</a>
          <ContactLinks phone={content.contacts.phone} telegramUrl={content.contacts.telegramUrl} maxUrl={content.contacts.maxUrl} />
          <a className={styles.mapLink} href={addressMapUrl} target="_blank" rel="noopener noreferrer">Открыть адрес на карте ↗</a>
          <p className={styles.entranceNote}>Ищите дверь с вывеской «Пинцет &amp; Кушетка», как на фото. Если нужна помощь, позвоните нам.</p>
        </div>
        <figure className={styles.entrancePhoto}><Image src="/salon/hero.jpg" alt="Дверь студии с вывеской «Пинцет & Кушетка»" width={768} height={1024} sizes="(max-width: 767px) calc(100vw - 40px), 380px" /><figcaption>Дверь студии</figcaption></figure>
      </div>
    </Section>
    <section className={styles.finalCta}>
      <h2>Выберите удобное время для<br />записи</h2>
      <div className={styles.finalCtaLayout}>
        <div className={styles.finalCtaCopy}>
          <p>Не знаете, с чего начать? Выберите мастера и процедуру, а дальше останется только подобрать удобное время в DIKIDI.</p>
          <p>Если сомневаетесь в выборе, мастер поможет уточнить детали перед записью.</p>
        </div>
        <BookingForm masters={content.masters} categories={priceCategories} bookingUrl={bookingUrl} />
      </div>
    </section>
    <footer className={styles.footer}>Пинцет &amp; Кушетка · <a href={bookingUrl}>DIKIDI</a></footer>
    <AssistantWidget phone={content.contacts.phone} />
  </main>;
}
