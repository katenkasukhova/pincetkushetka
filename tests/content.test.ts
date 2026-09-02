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
    expect(header).toContain("href: '#services'");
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

  it('offers the confirmed HTTPS DIKIDI price list below the short price list', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain('const fullPriceUrl =');
    expect(page).toContain('Смотреть полный прайс');
    expect(page).toContain('href={fullPriceUrl}');
  });

  it('uses HTTPS for every public DIKIDI booking link', () => {
    expect(content.contacts.bookingUrl).toBe('https://dikidi.net/ru/profile/pincetkushetka_1714808');
    expect(content.faq.filter((item) => item.answer).every((item) => !item.answer?.includes('http://dikidi.net'))).toBe(true);
  });

  it('renders the three confirmed expandable price categories', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain('Наращивание ресниц');
    expect(page).toContain('Оформление бровей и ресниц');
    expect(page).toContain('Ламинирование бровей и ресниц');
    expect(page).toContain('Лучики');
    expect(page).toContain('2 000–2 200 ₽');
    expect(page).toContain('Смотреть полный прайс в ДИКИДИ');
  });

  it('uses the approved concise price names for the expanded price list', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');

    expect(page).toContain("['Аниме с нижними ресницами', '3 700–4 100 ₽']");
    expect(page).toContain("['Коррекция', '500 ₽']");
    expect(page).toContain("['Снятие ресниц, сделанных не у нас', '300 ₽']");
    expect(page).toContain("['Снятие ресниц, сделанных у нас', '150 ₽']");
    expect(page).toContain("['Снятие с последующим наращиванием', '0 ₽']");
    expect(page).toContain("['Архитектура бровей', '800–1 000 ₽']");
  });

  it('uses consistent Russian typography for lash-extension service names', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    expect(page).toContain('Классический объём');
    expect(page).toContain('Полуторный объём');
    expect(page).toContain('Двойной объём');
    expect(page).toContain('2–3D объём');
    expect(page).toContain('Тройной объём');
    expect(page).toContain('3–4D объём');
    expect(page).toContain('4D объём');
    expect(page).toContain('Голливудский объём');
  });

  it('keeps the approved public section order without the AI teaser', () => {
    const page = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
    const positions = [
      'title="Услуги"', 'title="Акции"', 'title="Наши работы"', 'title="Отзывы"', 'title="Цены"', 'title="Мастера"', 'title="Почему мы"', 'title="Частые вопросы"', 'title="Контакты"', 'className={styles.finalCta}',
    ].map((marker) => page.indexOf(marker));

    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions.every((position, index) => index === 0 || position > positions[index - 1])).toBe(true);
    expect(page).toContain('const showAssistant = false;');
    expect(page).toContain('{showAssistant && <section id="assistant"');
  });

  it('uses a two-column service menu with dividers instead of service cards', () => {
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');
    expect(css).toContain('grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr));');
    expect(css).toContain('.service { grid-column: span 6; display: flex;');
    expect(css).toContain('border-bottom: 1px solid #D7D0C1;');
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

  it('uses editorial review and fact layouts instead of repeated equal card grids', () => {
    const css = readFileSync(new URL('../app/page.module.css', import.meta.url), 'utf8');

    expect(css).toContain('.reviews { display: grid;');
    expect(css).toContain('.facts { display: grid;');
    expect(css).toContain('.facts article:nth-child(1) { grid-column: span 4; }');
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
});
