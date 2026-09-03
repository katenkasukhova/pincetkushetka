// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AssistantWidget, getHistoryForRequest } from '../components/AssistantWidget';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Окно помощника', () => {
  it('передаёт не больше восьми последних сообщений текущей сессии', () => {
    const messages = Array.from({ length: 11 }, (_, index) => ({
      role: index % 2 === 0 ? 'assistant' as const : 'user' as const,
      content: `Сообщение ${index}`,
    }));

    expect(getHistoryForRequest(messages).map(({ content }) => content)).toEqual([
      'Сообщение 3',
      'Сообщение 4',
      'Сообщение 5',
      'Сообщение 6',
      'Сообщение 7',
      'Сообщение 8',
      'Сообщение 9',
      'Сообщение 10',
    ]);
  });

  it('открывает диалог с приветствием и закрывается клавишей Escape', () => {
    render(<AssistantWidget phone="+7 (999) 965-17-77" />);

    const launcher = screen.getByRole('button', { name: 'Открыть помощника' });
    fireEvent.click(launcher);

    expect(screen.getByRole('dialog', { name: 'Помощник студии' })).not.toBeNull();
    expect(screen.getByText('Здравствуйте. Я помогу подобрать процедуру, мастера или отвечу на вопросы о студии.')).not.toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(launcher);
  });

  it('сохраняет историю сессии и выводит только разрешённое действие API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          answer: 'Актуальная цена есть в разделе цен.',
          actions: [
            { type: 'prices', label: 'Посмотреть цены', href: '#prices' },
            { type: 'unknown', label: 'Не показывать' },
          ],
        }),
      }),
    );
    render(<AssistantWidget phone="+7 (999) 965-17-77" />);

    fireEvent.click(screen.getByRole('button', { name: 'Открыть помощника' }));
    fireEvent.change(screen.getByLabelText('Сообщение помощнику'), { target: { value: 'Какие цены?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Отправить сообщение' }));

    await waitFor(() => expect(screen.getByText('Актуальная цена есть в разделе цен.')).not.toBeNull());
    expect(screen.getByRole('link', { name: 'Посмотреть цены' }).getAttribute('href')).toBe('#prices');
    expect(screen.queryByText('Не показывать')).toBeNull();
    expect(screen.getByText('Какие цены?')).not.toBeNull();
  });

  it('показывает Max как недоступный канал без ссылки', () => {
    render(<AssistantWidget phone="+7 (999) 965-17-77" />);
    fireEvent.click(screen.getByRole('button', { name: 'Открыть помощника' }));

    expect(screen.getByLabelText('Max: ссылка уточняется').getAttribute('aria-disabled')).toBe('true');
  });
});
