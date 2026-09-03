// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import Home from '../app/page';

afterEach(cleanup);

describe('Отзывы', () => {
  it('позволяет перейти к следующему подтверждённому отзыву через доступную стрелку', () => {
    render(<Home />);

    expect(screen.getByRole('region', { name: 'Отзывы клиентов' })).not.toBeNull();
    expect(screen.getByText('01 / 05')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Следующий отзыв' }));

    expect(screen.getByText('02 / 05')).not.toBeNull();
  });

  it('циклически переходит между отзывами и показывает звёздочку рядом с подписью автора', () => {
    render(<Home />);

    const next = screen.getByRole('button', { name: 'Следующий отзыв' });
    for (let index = 0; index < 5; index += 1) fireEvent.click(next);

    expect(screen.getByText('01 / 05')).not.toBeNull();
    expect(next.hasAttribute('disabled')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Предыдущий отзыв' }));
    expect(screen.getByText('05 / 05')).not.toBeNull();

    const carousel = screen.getByRole('region', { name: 'Отзывы клиентов' });
    const firstReview = within(carousel).getByRole('article', { name: 'Отзыв 1 из 5' });
    expect(within(firstReview).getByText(/Александра, DIKIDI, 14 июня 2026/).querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});
