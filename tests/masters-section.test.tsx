// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { MastersSection } from '../components/MastersSection';
import { content } from '../src/data/content';

afterEach(cleanup);

describe('MastersSection', () => {
  const orderedNames = ['Ани', 'Ассель', 'Дарья', 'Дарья', 'Елена', 'Ирина', 'Кира', 'Ксения'];

  it('shows a details trigger for every confirmed master', () => {
    render(<MastersSection masters={content.masters} />);

    expect(screen.getAllByRole('button', { name: /Подробнее о/i })).toHaveLength(8);
  });

  it('uses light centered cards with round master photos', () => {
    const styles = readFileSync(resolve(process.cwd(), 'components/MastersSection.module.css'), 'utf8');

    expect(styles).toMatch(/\.master\s*\{[^}]*border:\s*1px solid #9A8C69[^}]*border-radius:\s*20px/s);
    expect(styles).toMatch(/\.masterPhoto\s*\{[^}]*width:\s*116px[^}]*height:\s*116px[^}]*border-radius:\s*50%/s);
  });

  it('sorts cards by name and shows confirmed services and personal booking in cards', () => {
    render(<MastersSection masters={content.masters} />);

    const triggers = screen.getAllByRole('button', { name: /Подробнее о/i });
    expect(triggers.map((trigger) => trigger.getAttribute('aria-label')?.replace('Подробнее о ', ''))).toEqual(orderedNames);

    const orderedMasters = [...content.masters].sort((left, right) => left.name.localeCompare(right.name, 'ru'));
    for (const [index, trigger] of triggers.entries()) {
      const card = trigger.closest('article');
      const master = orderedMasters[index];
      expect(card).not.toBeNull();
      expect(within(card as HTMLElement).getByText(master.keyServices[0])).not.toBeNull();
      expect(within(card as HTMLElement).getByRole('link', { name: 'Записаться' }).getAttribute('href')).toBe(master.bookingUrl);
    }
  });

  it('filters confirmed services, supports multiple directions and restores all masters', () => {
    render(<MastersSection masters={content.masters} />);
    const names = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    const filters = [
      ['Брови', ['Дарья', 'Елена', 'Кира']],
      ['Ресницы', ['Ани', 'Ассель', 'Ирина', 'Ксения']],
      ['Макияж', ['Дарья']],
      ['Перманент', ['Кира']],
    ] as const;

    for (const [label, expected] of filters) {
      const button = screen.getByRole('button', { name: label, exact: true });
      fireEvent.click(button);
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(screen.getByRole('button', { name: 'Все', exact: true }).getAttribute('aria-pressed')).toBe('false');
      expect(names()).toEqual(expected);
    }

    fireEvent.click(screen.getByRole('button', { name: 'Все', exact: true }));
    expect(names()).toEqual(orderedNames);
    expect(screen.getByRole('button', { name: 'Перманент', exact: true }).getAttribute('aria-pressed')).toBe('false');
  });

  it('uses Russian specializations in cards without changing the confirmed master data', () => {
    render(<MastersSection masters={content.masters} />);

    expect(screen.getByText('Мастер по бровям')).not.toBeNull();
    expect(screen.getAllByText('Мастер по ресницам')).toHaveLength(3);
    expect(screen.getAllByText('Мастер по ламинированию')).toHaveLength(2);
    expect(screen.getByText('Мастер перманентного макияжа')).not.toBeNull();
    expect(screen.getByText('Визажист')).not.toBeNull();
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
