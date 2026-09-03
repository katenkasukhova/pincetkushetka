// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Header } from '../components/Header';

afterEach(cleanup);

describe('Header', () => {
  it('uses one page-order navigation for desktop and mobile', () => {
    render(<Header bookingUrl="https://dikidi.net/ru/profile/pincetkushetka_1714808" />);

    const expectedLabels = ['Цены', 'Акции', 'Отзывы', 'Мастера', 'Почему мы', 'Частые вопросы', 'Контакты'];
    const desktopLinks = within(screen.getByRole('navigation', { name: 'Основная навигация' })).getAllByRole('link');
    expect(desktopLinks.map((link) => link.textContent)).toEqual(expectedLabels);
    expect(desktopLinks.map((link) => link.getAttribute('href'))).toEqual(['#prices', '#promotions', '#reviews', '#masters', '#why-us', '#faq', '#contacts']);

    fireEvent.click(screen.getByRole('button', { name: 'Открыть меню' }));
    const mobileLinks = within(screen.getByRole('navigation', { name: 'Мобильная навигация' })).getAllByRole('link');
    expect(mobileLinks.slice(0, -1).map((link) => link.textContent)).toEqual(expectedLabels);
    expect(mobileLinks.at(-1)?.textContent).toBe('Записаться');
  });
});
