import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { content } from '../src/data/content';

describe('landing content', () => {
  it('exposes all required data collections', () => {
    expect(content.services).toHaveLength(8);
    expect(content.promotions).toHaveLength(3);
    expect(content.masters).toHaveLength(8);
    expect(content.reviews.length).toBeGreaterThanOrEqual(4);
  });

  it('uses the new approved line-art asset in the hero and the previous one in the facts section', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain('heroArt');
    expect(page).toContain('/images/hero-woman-brow-contour.png');
    expect(page).toContain('factsArt');
    expect(page).toContain('/images/hero-woman-contour.png');
    expect(page).not.toContain('/salon/hero.jpg');
  });

  it('presents the future AI assistant as a teaser rather than a disabled control', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain('assistantTeaser');
    expect(page).not.toContain('<button type="button" disabled>Спросить консультанта</button>');
  });

  it('keeps the desktop layout compact without changing the hero artwork', () => {
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    expect(css).toContain('min-height: 640px');
    expect(css).toContain('padding: 64px var(--page-gutter)');
    expect(css).toContain('.heroArt');
  });

  it('delegates master details to the interactive masters section', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain("import { MastersSection } from '../components/MastersSection';");
    expect(page).toContain('<MastersSection masters={content.masters} />');
  });

  it('renders the compact navigation with booking and section anchors', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    const header = readFileSync(new URL('../components/Header.tsx', import.meta.url), 'utf8');
    expect(page).toContain('<Header bookingUrl={bookingUrl} />');
    expect(header).toContain("href: '#prices'");
    expect(header).toContain("label: 'Цены'");
    expect(header).toContain("href: '#promotions'");
    expect(header).toContain("href: '#masters'");
    expect(header).toContain("href: '#reviews'");
    expect(header).toContain("href: '#contacts'");
    expect(header).toContain('Записаться');
  });

  it('uses the text brand block as the home link', () => {
    const header = readFileSync(new URL('../components/Header.tsx', import.meta.url), 'utf8');

    expect(header).toContain('aria-label="На главную — Пинцет и кушетка"');
    expect(header).toContain('Пинцет');
    expect(header).toContain('Кушетка');
    expect(header).toContain('студия эстетики');
    expect(header).not.toContain("from 'next/image'");
  });

  it('passes the confirmed HTTPS DIKIDI price list to the compact price cards', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain('const fullPriceUrl =');
    expect(page).toContain("import { PriceCards } from '../components/PriceCards';");
    expect(page).toContain('<PriceCards categories={priceCategories} bookingUrl={fullPriceUrl} />');
  });

  it('uses HTTPS for every public DIKIDI booking link', () => {
    expect(content.contacts.bookingUrl).toBe('https://dikidi.net/ru/profile/pincetkushetka_1714808');
    expect(content.faq.filter((item) => item.answer).every((item) => !item.answer?.includes('http://dikidi.net'))).toBe(true);
  });

  it('keeps the contacts block ready for Telegram and Max without publishing the removed VK link', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');

    expect(content.contacts.telegramUrl).toBeNull();
    expect(content.contacts.maxUrl).toBeNull();
    expect(page).toContain("import { ContactLinks } from '../components/ContactLinks';");
    expect(page).toContain('<ContactLinks phone={content.contacts.phone} telegramUrl={content.contacts.telegramUrl} maxUrl={content.contacts.maxUrl} />');
    expect(page).not.toContain('content.contacts.socials.map');
  });

  it('publishes the six approved pre-procedure FAQ questions in order', () => {
    const publicFaq = content.faq.filter((item) => item.status === 'confirmed');

    expect(publicFaq.map((item) => item.question)).toEqual([
      'Нужно ли как-то готовиться к процедуре?',
      'Есть ли противопоказания?',
      'Нужен ли тест на аллергию?',
      'Как долго держится результат?',
      'Что нельзя делать после процедуры?',
      'Можно ли подобрать естественный результат?',
    ]);
    expect(publicFaq.every((item) => Boolean(item.answer))).toBe(true);
  });

  it('splits the FAQ into two columns above the mobile breakpoint', () => {
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');

    expect(css).toContain('.faq { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));');
    expect(css).toContain('.faq > details { grid-column: auto;');
    expect(css).toContain('.faq { grid-template-columns: 1fr; }');
  });

  it('uses the four-point gold sparkle instead of the browser disclosure triangle in the FAQ', () => {
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');

    expect(css).toContain('.faq > details summary::-webkit-details-marker { display: none; }');
    expect(css).toContain('.faq > details summary::before {');
    expect(css).toContain('clip-path: polygon(50% 0, 59% 41%, 100% 50%, 59% 59%, 50% 100%, 41% 59%, 0 50%, 41% 41%);');
  });

  it('replaces services and expandable prices with three compact price cards', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain('<Section id="prices" title="Цены"><PriceCards categories={priceCategories} bookingUrl={fullPriceUrl} /></Section>');
    expect(page).not.toContain('<Section id="services" title="Услуги">');
    expect(page).not.toContain('styles.priceCategories');
    expect(page).not.toContain('styles.services');
  });

  it('uses the approved concise price names for the expanded price list', () => {
    const prices = readFileSync(new URL('../src/data/prices.ts', import.meta.url), 'utf8');

    expect(prices).toContain("['Аниме с нижними ресницами', '3 700–4 100 ₽']");
    expect(prices).toContain("['Коррекция', '500 ₽']");
    expect(prices).toContain("['Снятие ресниц, сделанных не у нас', '300 ₽']");
    expect(prices).toContain("['Снятие ресниц, сделанных у нас', '150 ₽']");
    expect(prices).toContain("['Снятие с последующим наращиванием', '0 ₽']");
    expect(prices).toContain("['Архитектура бровей', '800–1 000 ₽']");
  });

  it('uses consistent Russian typography for lash-extension service names', () => {
    const prices = readFileSync(new URL('../src/data/prices.ts', import.meta.url), 'utf8');
    expect(prices).toContain('Классический объём');
    expect(prices).toContain('Полуторный объём');
    expect(prices).toContain('Двойной объём');
    expect(prices).toContain('2–3D объём');
    expect(prices).toContain('Тройной объём');
    expect(prices).toContain('3–4D объём');
    expect(prices).toContain('4D объём');
    expect(prices).toContain('Голливудский объём');
  });

  it('keeps the approved public section order without the AI teaser', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    const positions = [
      'title="Цены"', 'title="Акции"', 'title="Наши работы"', 'title="Отзывы"', 'title="Мастера"', 'title="Почему мы"', 'title="Частые вопросы"', 'title="Контакты"', 'className={styles.finalCta}',
    ].map((marker) => page.indexOf(marker));

    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions.every((position, index) => index === 0 || position > positions[index - 1])).toBe(true);
    expect(page).toContain('const showAssistant = false;');
    expect(page).toContain('{showAssistant && <section id="assistant"');
  });

  it('uses a three-card price grid instead of the former service menu and price accordion', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain("import { PriceCards } from '../components/PriceCards';");
    expect(page).not.toContain('styles.serviceMeta');
    expect(page).not.toContain('styles.priceCategory');
  });

  it('keeps the mirrored hero contour, title and site icon without repeating the brand block', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');

    expect(page).not.toContain('className={styles.heroBrand}');
    expect(page).not.toContain('студия эстетики');
    expect(css).toContain('transform: scaleX(-1);');
    expect(layout).toContain('Студия эстетики «Пинцет и кушетка»');
    expect(() => readFileSync(new URL('../app/icon.png', import.meta.url))).not.toThrow();
  });

  it('provides social preview metadata without referencing an unapproved image', () => {
    const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');

    expect(layout).toContain("const description = 'Студия эстетики: брови и ресницы. Онлайн-запись через ДИКИДИ.'");
    expect(layout).toContain('openGraph:');
    expect(layout).toContain("type: 'website'");
    expect(layout).toContain('twitter:');
    expect(layout).not.toContain('images:');
  });

  it('centers the header brand and aligns the desktop hero copy with the illustration', () => {
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    const headerCss = readFileSync(new URL('../components/Header.module.css', import.meta.url), 'utf8');

    expect(css).toContain('padding: 16px var(--page-gutter) 48px;');
    expect(css).toContain('min-height: 0; padding: 16px var(--page-gutter) 40px;');
    expect(css).toContain('.heroCopy { grid-column: 1 / span 5; align-self: center;');
    expect(css).toContain('.heroCopy { grid-column: 1 / span 5; align-self: start; }');
    expect(css).toContain('grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr)); min-height: 0;');
    expect(headerCss).toContain('.brand { display: flex;');
    expect(headerCss).toContain('justify-content: center;');
  });

  it('uses a compact two-by-two facts grid with a visually connected illustration', () => {
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');

    expect(css).toContain('.facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));');
    expect(css).toContain('min-height: 160px;');
    expect(css).toContain('border: 1px solid #9A8C69;');
    expect(css).toContain('.factsArt { display: block; grid-column: 9 / -1; align-self: center;');
  });

  it('aligns public sections to the shared twelve-column grid', () => {
    const globalCss = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
    const pageCss = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    const headerCss = readFileSync(new URL('../components/Header.module.css', import.meta.url), 'utf8');
    const mastersCss = readFileSync(new URL('../components/MastersSection.module.css', import.meta.url), 'utf8');

    expect(globalCss).toContain('--container-max: 1200px');
    expect(globalCss).toContain('--grid-columns: 12');
    expect(globalCss).toContain('--grid-gap: 20px');
    expect(pageCss).toContain('repeat(var(--grid-columns), minmax(0, 1fr))');
    expect(headerCss).toContain('max-width: var(--container-max)');
    expect(mastersCss).toContain('grid-column: span 3');
  });

  it('uses leaflet-inspired decorative components for the promotion cards', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    const promoCss = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    const divider = readFileSync(new URL('../components/DecorativeDivider.tsx', import.meta.url), 'utf8');
    const sparkle = readFileSync(new URL('../components/Sparkle.tsx', import.meta.url), 'utf8');

    expect(page).toContain("import { DecorativeDivider } from '../components/DecorativeDivider';");
    expect(page).toContain("import { Sparkle } from '../components/Sparkle';");
    expect(page).toContain('<DecorativeDivider />');
    expect(page).toContain('<Sparkle');
    expect(promoCss).toContain('border: 1px solid #9A8C69;');
    expect(promoCss).toContain('border-radius: 20px;');
    expect(promoCss).toContain('.promoSparkles > :first-child { transform: scale(1.83);');
    expect(promoCss).toContain('.promoSparkles > :nth-child(2) { margin-top: 12px; transform: scale(1.25);');
    expect(promoCss).toContain('.promoSparkles > :nth-child(3) { margin-top: 4px; transform: scale(.92);');
    expect(divider).toContain('aria-hidden="true"');
    expect(sparkle).toContain('aria-hidden="true"');
  });

  it('uses the same soft background for promotion and review cards', () => {
    const pageCss = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    const reviewsCss = readFileSync(new URL('../components/ReviewsCarousel.module.css', import.meta.url), 'utf8');

    expect(pageCss).toMatch(/\.promotion\s*\{[^}]*background:\s*#F3EFE7/s);
    expect(reviewsCss).toMatch(/\.card\s*\{[^}]*background:\s*#F3EFE7/s);
  });

  it('uses the lighter rounded CTA system across the page and header', () => {
    const pageCss = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    const headerCss = readFileSync(new URL('../components/Header.module.css', import.meta.url), 'utf8');
    const mastersCss = readFileSync(new URL('../components/MastersSection.module.css', import.meta.url), 'utf8');

    expect(pageCss).toContain('border-radius: 20px;');
    expect(pageCss).toContain('.secondary {');
    expect(pageCss).toContain('border: 1px solid #9A8C69;');
    expect(headerCss).toContain('border-radius: 20px;');
    expect(mastersCss).toContain('border-radius: 20px;');
  });

  it('uses the gold CTA palette instead of graphite for primary actions', () => {
    const pageCss = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    const headerCss = readFileSync(new URL('../components/Header.module.css', import.meta.url), 'utf8');
    const mastersCss = readFileSync(new URL('../components/MastersSection.module.css', import.meta.url), 'utf8');

    expect(pageCss).toContain('.primary { background: #9A8C69; color: #FAF8F2;');
    expect(pageCss).toContain('.secondary:hover { border-color: #9A8C69;');
    expect(headerCss).toContain('.booking {');
    expect(headerCss).toContain('background: #9A8C69;');
    expect(mastersCss).toContain('.dialogBooking {');
    expect(mastersCss).toContain('background: #9A8C69;');
  });

  it('uses the stronger bronze heading scale across desktop, tablet, and mobile', () => {
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');

    expect(css).toContain('.hero h1 { margin: 0; color: #40382D; font-size: 66px; line-height: 1; }');
    expect(css).toContain('color: #40382D; font-size: 50px; line-height: 54px;');
    expect(css).toContain('.hero h1 { font-size: 56px; line-height: 1; }');
    expect(css).toContain('font-size: 44px; line-height: 1;');
    expect(css).toContain('font-size: 36px; line-height: 42px;');
  });
});
