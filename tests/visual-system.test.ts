import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('Единая визуальная система записи', () => {
  it('сохраняет молочно-льняной фон и радиус 20px у формы и окна мастера', () => {
    const pageCss = read('../app/page.module.css');
    const bookingCss = read('../components/BookingForm.module.css');
    const mastersCss = read('../components/MastersSection.module.css');

    expect(pageCss).toContain('background: #F0ECE3;');
    expect(bookingCss).toMatch(/\.field input, \.field select\s*\{[^}]*border-radius:\s*20px/s);
    expect(mastersCss).toMatch(/\.dialog\s*\{[^}]*border-radius:\s*20px/s);
    expect(mastersCss).toMatch(/\.dialogPhoto\s*\{[^}]*border-radius:\s*20px/s);
  });

  it('связывает увеличенную иллюстрацию с центром сетки преимуществ', () => {
    const pageCss = read('../app/page.module.css');

    expect(pageCss).toMatch(/\.factsArt\s*\{[^}]*align-self:\s*center[^}]*width:\s*min\(100%, 350px\)[^}]*translateY\(-32px\)/s);
    expect(pageCss).toContain('.factsArt { grid-column: 10 / -1; width: min(100%, 250px); }');
    expect(pageCss).toContain('.factsArt { width: min(100%, 245px); margin: 0 auto; transform: scaleX(-1); }');
  });
});
