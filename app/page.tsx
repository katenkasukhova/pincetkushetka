import Image from 'next/image';
import type { ReactNode } from 'react';
import { Header } from '../components/Header';
import { MastersSection } from '../components/MastersSection';
import { content } from '../src/data/content';
import { works } from '../src/data/works';
import styles from './page.module.css';

const bookingUrl = content.contacts.bookingUrl;
const fullPriceUrl = bookingUrl.replace(/^http:/, 'https:');
const showAssistant = false;
const facts = ['8 подтверждённых специалистов в DIKIDI.', 'Несколько направлений: ресницы, брови, макияж и перманент.', 'Онлайн-запись через DIKIDI.', 'Реальные отзывы посетителей DIKIDI.'];
const priceCategories = [
  {
    title: 'Наращивание ресниц',
    services: [
      ['Эффект Маскара', '2 000–2 200 ₽'], ['Классический объём', '2 400–2 900 ₽'], ['Полуторный объём', '2 800–3 200 ₽'], ['Двойной объём', '2 900–3 300 ₽'], ['2–3D объём', '3 000–3 400 ₽'], ['Тройной объём', '3 300–3 700 ₽'], ['3–4D объём', '3 400–4 100 ₽'], ['4D объём', '3 600–4 200 ₽'], ['Голливудский объём', '3 800–4 400 ₽'], ['Аниме', '3 200–3 600 ₽'], ['Аниме с нижними ресницами', '3 700–4 100 ₽'], ['Коррекция', '500 ₽'], ['Снятие ресниц, сделанных не у нас', '300 ₽'], ['Снятие ресниц, сделанных у нас', '150 ₽'], ['Снятие с последующим наращиванием', '0 ₽'], ['Эффект мокрых ресниц', '600 ₽'], ['Лучики', '600 ₽'],
    ],
  },
  {
    title: 'Оформление бровей и ресниц',
    services: [
      ['Окрашивание ресниц', '500 ₽'], ['Архитектура бровей', '800–1 000 ₽'], ['Окрашивание бровей хной', '900–1 100 ₽'], ['Архитектура + окрашивание', '1 400–1 500 ₽'], ['Счастье для бровей', '300 ₽'], ['Мужская коррекция бровей', '1 000 ₽'], ['Воск верхняя губа', '300 ₽'],
    ],
  },
  {
    title: 'Ламинирование бровей и ресниц',
    services: [
      ['Ламинирование ресниц', '2 700 ₽'], ['Ламинирование + коррекция + окрашивание', '2 700–3 000 ₽'], ['Ламинирование бровей', '1 700–1 900 ₽'],
    ],
  },
] as const;
const formatPrice = (price: number) => new Intl.NumberFormat('ru-RU').format(price);

function Section({ id, title, children, accent = false }: { id?: string; title: string; children: ReactNode; accent?: boolean }) {
  return <section id={id} className={styles.section}>{accent && <div className={styles.rule} aria-hidden="true"><span /></div>}<h2>{title}</h2>{children}</section>;
}

export default function Home() {
  const publicFaq = content.faq.filter((item) => item.status === 'confirmed');
  const featuredReviews = content.reviews.slice(0, 3);
  const moreReviews = content.reviews.slice(3);
  return <main id="top">
    <Header bookingUrl={bookingUrl} />
    <section className={styles.hero}>
      <div className={styles.heroCopy}><h1>Брови. Ресницы.<br />Отдых.</h1><p className={styles.lead}>Онлайн-запись на услуги студии.</p><div className={styles.heroActions}><a className={styles.primary} href={bookingUrl}>Записаться онлайн</a><a className={styles.secondary} href="#services">Подобрать процедуру</a></div></div>
      <Image className={styles.heroArt} src="/images/hero-woman-brow-contour.png" alt="Тонкий графический абрис девушки с рукой у брови" width={1024} height={1536} priority sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 42vw, 500px" />
    </section>
    <Section id="services" title="Услуги"><div className={styles.services}>{content.services.map((service) => <article className={styles.service} key={service.id}><h3>{service.name}</h3>{service.description && <p>{service.description}</p>}<div className={styles.serviceMeta}><b className={styles.price}>от {formatPrice(service.priceFrom)} ₽</b><a href={bookingUrl}>Записаться <span aria-hidden="true">→</span></a></div></article>)}</div></Section>
    <Section id="promotions" title="Акции"><div className={styles.promos}>{content.promotions.map((promotion) => <article className={styles.promotion} key={promotion.id}><b className={styles.discount}>{promotion.benefit}</b><h3>{promotion.title}</h3><p>{promotion.condition}</p><span className={styles.promoLine} aria-hidden="true" /><a href={promotion.bookingUrl}>Записаться <span aria-hidden="true">→</span></a></article>)}</div></Section>
    <Section title="Наши работы"><div className={styles.works}>{works.map((work) => <div className={styles.workPhoto} key={work}><Image fill src={`/works/${work}`} alt="Пример работы салона" sizes="(max-width: 767px) 50vw, (max-width: 1023px) 50vw, 25vw" /></div>)}</div></Section>
    <Section id="reviews" title="Отзывы"><div className={styles.reviews}>{featuredReviews.map((review) => <blockquote key={review.id}><p>«{review.text}»</p><cite>{review.author}, {review.source}</cite></blockquote>)}</div>{moreReviews.length > 0 && <details className={styles.moreReviews}><summary>Ещё отзывы</summary><div className={styles.reviews}>{moreReviews.map((review) => <blockquote key={review.id}><p>«{review.text}»</p><cite>{review.author}, {review.source}</cite></blockquote>)}</div></details>}</Section>
    <Section title="Цены" accent><div className={styles.priceCategories}>{priceCategories.map((category) => <details className={styles.priceCategory} key={category.title}><summary>{category.title}</summary><div className={styles.priceRows}>{category.services.map(([service, price]) => <p className={styles.priceRow} key={service}><span>{service}</span><b>{price}</b></p>)}</div><a className={styles.priceCategoryLink} href={fullPriceUrl}>Смотреть полный прайс в ДИКИДИ <span aria-hidden="true">→</span></a></details>)}</div></Section>
    <Section id="masters" title="Мастера"><MastersSection masters={content.masters} /></Section>
    <Section title="Почему мы"><div className={styles.factsLayout}><div className={styles.facts}>{facts.map((fact, index) => <article key={fact}><span>{String(index + 1).padStart(2, '0')}</span><p>{fact}</p></article>)}</div><Image className={styles.factsArt} src="/images/hero-woman-contour.png" alt="" width={1086} height={1448} sizes="(max-width: 767px) 220px, (max-width: 1023px) 240px, 280px" /></div></Section>
    {showAssistant && <section id="assistant" className={styles.assistant}><h2>ИИ-консультант</h2><p>Скоро поможет выбрать услугу, мастера и подходящую акцию.</p><p className={styles.assistantTeaser}><span aria-hidden="true" />Скоро</p></section>}
    <Section title="Частые вопросы"><div className={styles.faq}>{publicFaq.map((item) => <details key={item.id}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></Section>
    <Section id="contacts" title="Контакты"><div className={styles.contacts}><p>{content.contacts.address}</p><p>{content.contacts.workingHours}</p><a href={`tel:${content.contacts.phone.replace(/[^+\d]/g, '')}`}>{content.contacts.phone}</a>{content.contacts.socials.map((social) => <a key={social.url} href={social.url}>{social.network}</a>)}</div></Section>
    <section className={styles.finalCta}><h2>Выберите удобное время для записи</h2><a className={styles.primary} href={bookingUrl}>Записаться онлайн</a></section>
    <footer className={styles.footer}>Пинцет &amp; Кушетка · <a href={bookingUrl}>DIKIDI</a></footer>
  </main>;
}
