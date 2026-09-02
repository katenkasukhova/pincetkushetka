// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { MastersSection } from '../components/MastersSection';
import { content } from '../src/data/content';

afterEach(cleanup);

describe('MastersSection', () => {
  it('shows a details trigger for every confirmed master', () => {
    render(<MastersSection masters={content.masters} />);

    expect(screen.getAllByRole('button', { name: /Подробнее о/i })).toHaveLength(8);
  });

  it('shows the first two confirmed key services in each master card', () => {
    render(<MastersSection masters={content.masters} />);

    for (const [index, trigger] of screen.getAllByRole('button', { name: /Подробнее о/i }).entries()) {
      const card = trigger.closest('article');
      const master = content.masters[index];
      expect(card).not.toBeNull();
      expect(within(card as HTMLElement).getByText(master.keyServices[0])).not.toBeNull();
      expect(within(card as HTMLElement).getByText(master.keyServices[1])).not.toBeNull();
      if (master.keyServices[2]) expect(within(card as HTMLElement).queryByText(master.keyServices[2])).toBeNull();
    }
  });

  it('opens the selected master with confirmed services and preserves personal DIKIDI booking', () => {
    render(<MastersSection masters={content.masters} />);

    fireEvent.click(screen.getByRole('button', { name: 'Подробнее о Елена' }));

    const dialog = screen.getByRole('dialog', { name: 'Елена' });
    expect(dialog).not.toBeNull();
    expect(within(dialog).getByText('Коррекция бровей воском')).not.toBeNull();
    expect(within(dialog).getByText('Ламинирование бровей')).not.toBeNull();
    expect(within(dialog).getByRole('link', { name: 'Записаться к мастеру' }).getAttribute('href')).toBe(
      'https://dikidi.net/ru/record/1714808?st_m=1&sm_m=3762851',
    );
  });

  it('closes with Escape and returns focus to the trigger', () => {
    render(<MastersSection masters={content.masters} />);
    const trigger = screen.getByRole('button', { name: 'Подробнее о Елена' });

    fireEvent.click(trigger);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Закрыть подробности мастера' }));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes from the close button and returns focus to the trigger', () => {
    render(<MastersSection masters={content.masters} />);
    const trigger = screen.getByRole('button', { name: 'Подробнее о Елена' });

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть подробности мастера' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
