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
import { Sparkle } from '../components/Sparkle';
import { content } from '../src/data/content';
import { priceCategories } from '../src/data/prices';
import { works } from '../src/data/works';
import styles from './page.module.css';

const bookingUrl = content.contacts.bookingUrl;
const fullPriceUrl = bookingUrl.replace(/^http:/, 'https:');
const showAssistant = false;
const facts = ['8 подтверждённых специалистов в DIKIDI.', 'Несколько направлений: ресницы, брови, макияж и перманент.', 'Онлайн-запись через DIKIDI.', 'Реальные отзывы посетителей DIKIDI.'];
function Section({ id, title, children, accent = false }: { id?: string; title: string; children: ReactNode; accent?: boolean }) {
  return <section id={id} className={styles.section}>{accent && <div className={styles.rule} aria-hidden="true"><span /></div>}<h2>{title}</h2>{children}</section>;
}

export default function Home() {
  const publicFaq = content.faq.filter((item) => item.status === 'confirmed');
  return <main id="top">
    <Header bookingUrl={bookingUrl} />
    <section className={styles.hero}>
      <div className={styles.heroCopy}><h1>Брови. Ресницы.<br />Отдых.</h1><p className={styles.lead}>Онлайн-запись на услуги студии.</p><div className={styles.heroActions}><a className={styles.primary} href={bookingUrl}>Записаться онлайн</a><a className={styles.secondary} href="#prices">Подобрать процедуру</a></div></div>
      <Image className={styles.heroArt} src="/images/hero-woman-brow-contour.png" alt="Тонкий графический абрис девушки с рукой у брови" width={1024} height={1536} priority sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 42vw, 500px" />
    </section>
    <Section id="prices" title="Цены"><PriceCards categories={priceCategories} bookingUrl={fullPriceUrl} /></Section>
    <Section id="promotions" title="Акции"><div className={styles.promos}>{content.promotions.map((promotion, index) => <article className={styles.promotion} key={promotion.id}><span className={styles.promoLabel}>Акция</span><div className={styles.discountRow}><b className={styles.discount}>{promotion.benefit}</b><span className={styles.promoSparkles}>{Array.from({ length: [3, 1, 2][index] }).map((_, sparkleIndex) => <Sparkle key={sparkleIndex} />)}</span></div><h3>{promotion.title}</h3><p>{promotion.condition}</p><div className={styles.promoDivider}><DecorativeDivider /></div><a href={promotion.bookingUrl}>Записаться</a></article>)}</div></Section>
    <Section title="Наши работы"><div className={styles.works}>{works.map((work) => <div className={styles.workPhoto} key={work}><Image fill src={`/works/${work}`} alt="Пример работы салона" sizes="(max-width: 767px) 50vw, (max-width: 1023px) 50vw, 25vw" /></div>)}</div></Section>
    <Section id="reviews" title="Отзывы"><ReviewsCarousel reviews={content.reviews} /></Section>
    <Section id="masters" title="Мастера"><MastersSection masters={content.masters} /></Section>
    <Section id="why-us" title="Почему мы"><div className={styles.factsLayout}><div className={styles.facts}>{facts.map((fact, index) => <article key={fact}><span>{String(index + 1).padStart(2, '0')}</span><p>{fact}</p></article>)}</div><Image className={styles.factsArt} src="/images/hero-woman-contour.png" alt="" width={1086} height={1448} sizes="(max-width: 767px) 220px, (max-width: 1023px) 240px, 280px" /></div></Section>
    {showAssistant && <section id="assistant" className={styles.assistant}><h2>ИИ-консультант</h2><p>Скоро поможет выбрать услугу, мастера и подходящую акцию.</p><p className={styles.assistantTeaser}><span aria-hidden="true" />Скоро</p></section>}
    <Section id="faq" title="Частые вопросы"><div className={styles.faq}>{publicFaq.map((item) => <details key={item.id}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></Section>
    <Section id="contacts" title="Контакты"><div className={styles.contacts}><p>{content.contacts.address}</p><p>{content.contacts.workingHours}</p><a href={`tel:${content.contacts.phone.replace(/[^+\d]/g, '')}`}>{content.contacts.phone}</a><ContactLinks phone={content.contacts.phone} telegramUrl={content.contacts.telegramUrl} maxUrl={content.contacts.maxUrl} /></div></Section>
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
