import Image from 'next/image';
import type { ReactNode } from 'react';
import { AssistantWidget } from '../components/AssistantWidget';
import { BackToTop } from '../components/BackToTop';
import { ContactLinks } from '../components/ContactLinks';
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
  { title: 'Устраивайтесь поудобнее', text: 'Мягкие кушетки, отдельные рабочие зоны со шторами. Пока мастер занимается вашими ресницами или бровями, можно расслабиться и отдохнуть.' },
  { title: 'Так, как нравится именно вам', text: 'Любите естественные ресницы или предпочитаете заметный объём? Хотите подчеркнуть форму бровей или немного её изменить? Обсудим ваши пожелания перед процедурой.' },
  { title: 'У каждого мастера своя специализация', text: 'Брови, ресницы, макияж, перманент. Выбирайте специалиста по нужной вам процедуре и знакомьтесь с его работами.' },
];
const addressMapUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(content.contacts.address)}`;
function Section({ id, title, children, accent = false }: { id?: string; title: ReactNode; children: ReactNode; accent?: boolean }) {
  return <section id={id} className={styles.section}>{accent && <div className={styles.rule} aria-hidden="true"><span /></div>}<h2>{title}</h2>{children}</section>;
}

export default function Home() {
  const publicFaq = content.faq.filter((item) => item.status === 'confirmed');
  return <main id="top">
    <Header bookingUrl={bookingUrl} />
    <section className={styles.hero}>
      <div className={styles.heroCopy}><h1>Брови. Ресницы. Отдых.</h1><p className={styles.lead}>Студия эстетики на Соколиной Горе. Оформление бровей, наращивание и ламинирование ресниц, макияж и перманент.</p><div className={styles.heroActions}><a className={styles.primary} href={bookingUrl}>Записаться онлайн</a><a className={styles.secondary} href="#prices">Услуги и цены</a></div></div>
      <Image className={styles.heroArt} src="/images/hero-woman-brow-contour-new.png" alt="Тонкий графический абрис девушки с рукой у брови" width={1122} height={1402} priority sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 42vw, 500px" />
    </section>
    <Section id="promotions" title="Акции"><div className={styles.promos}>{content.promotions.map((promotion, index) => <article className={styles.promotion} key={promotion.id}><span className={styles.promoLabel}>Акция</span><div className={styles.discountRow}><b className={styles.discount}>{promotion.benefit}</b><span className={styles.promoSparkles}>{Array.from({ length: [3, 1, 2][index] }).map((_, sparkleIndex) => <Sparkle key={sparkleIndex} />)}</span></div><h3>{promotion.title}</h3><p>{promotion.condition}</p><div className={styles.promoDivider}><DecorativeDivider /></div><a href={promotion.bookingUrl}>Записаться</a></article>)}</div></Section>
    <Section id="prices" title="Услуги и цены"><PriceCards categories={priceCategories} bookingUrl={fullPriceUrl} /></Section>
    <Section id="works" title="Наши работы"><WorksGallery works={works} /></Section>
    <Section id="masters" title={<>Познакомьтесь<br />с нашими мастерами</>}><MastersSection masters={content.masters} /></Section>
    <Section id="reviews" title="Отзывы"><ReviewsCarousel reviews={content.reviews} /></Section>
    <Section id="why-us" title="Красота без суеты">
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
          <p className={styles.entranceNote}><strong>Как нас найти</strong><br />Ориентируйтесь на вывеску «Пинцет &amp; Кушетка», как на фотографии. Если не получается нас найти, позвоните — подскажем дорогу.</p>
        </div>
        <figure className={styles.entrancePhoto}><Image src="/salon/hero.jpg" alt="Дверь студии с вывеской «Пинцет & Кушетка»" width={768} height={1024} sizes="(max-width: 767px) calc(100vw - 40px), 380px" /><figcaption>Дверь студии</figcaption></figure>
      </div>
    </Section>
    <section className={styles.finalCta}>
      <h2>Запланируем ваш визит?</h2>
      <div className={styles.finalCtaLayout}>
        <div className={styles.finalCtaCopy}>
          <p>Выберите процедуру, мастера и свободное время в расписании студии.</p>
          <a className={styles.primary} href={bookingUrl}>Записаться онлайн</a>
          <p>Не знаете, какую процедуру выбрать? Позвоните нам, поможем определиться.</p>
        </div>
      </div>
    </section>
    <footer className={styles.footer}>Пинцет &amp; Кушетка</footer>
    <BackToTop />
    <AssistantWidget phone={content.contacts.phone} />
  </main>;
}
