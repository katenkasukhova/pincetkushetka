import { describe, expect, it } from 'vitest';

import { POST } from '../app/api/assistant/route';

describe('API помощника', () => {
  it('возвращает Telegram fallback без настроенного ключа', async () => {
    const response = await POST(
      new Request('http://test/api/assistant', {
        method: 'POST',
        body: JSON.stringify({ message: 'Какая у вас оплата?' }),
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      answer: 'Помощник временно недоступен. Вы можете написать менеджеру в Telegram.',
      actions: [{ type: 'telegram', href: 'https://t.me/pincetkyshetka' }],
    });
  });

  it('отклоняет пустое сообщение', async () => {
    const response = await POST(
      new Request('http://test/api/assistant', {
        method: 'POST',
        body: JSON.stringify({ message: '   ' }),
      }),
    );

    expect(response.status).toBe(400);
  });

  it('отклоняет историю длиннее восьми сообщений или 4 000 символов', async () => {
    const response = await POST(
      new Request('http://test/api/assistant', {
        method: 'POST',
        body: JSON.stringify({
          message: 'Цены',
          history: Array.from({ length: 9 }, () => ({ role: 'user', content: 'Вопрос' })),
        }),
      }),
    );

    expect(response.status).toBe(400);
  });

  it('отвечает 429 после 12 запросов с одного IP', async () => {
    const request = () => POST(
      new Request('http://test/api/assistant', {
        method: 'POST',
        headers: { 'x-forwarded-for': '198.51.100.77' },
        body: JSON.stringify({ message: 'Цены' }),
      }),
    );

    for (let index = 0; index < 12; index += 1) {
      expect((await request()).status).toBe(200);
    }

    const limited = await request();
    expect(limited.status).toBe(429);
    expect(limited.headers.get('Retry-After')).toBe('60');
  });
});
