import { describe, expect, it, vi } from 'vitest';

import { answerAssistant } from '../src/lib/assistant/service';
import type { AssistantProvider } from '../src/lib/assistant/types';

const provider: AssistantProvider = { answer: vi.fn().mockResolvedValue('Ответ из подтверждённого контекста.') };

describe('Сценарии диалога помощника', () => {
  it('предлагает только подтверждённых мастеров по ламинированию ресниц', async () => {
    const reply = await answerAssistant('Кто делает ламинирование ресниц?', [], provider);

    expect(reply.answer).toContain('Ани');
    expect(reply.answer).not.toContain('Дарья');
    expect(reply.actions).toHaveLength(1);
  });

  it('не обещает свободное время и ведёт в ДИКИДИ', async () => {
    const reply = await answerAssistant('Запиши меня завтра в 15', [], provider);

    expect(reply.answer).toBe('Актуальное свободное время можно посмотреть в ДИКИДИ.');
    expect(reply.actions[0]).toMatchObject({ type: 'booking' });
  });

  it('переводит вопрос о беременности к менеджеру', async () => {
    const reply = await answerAssistant('А беременным можно?', [], provider);

    expect(reply.actions[0]).toMatchObject({ type: 'telegram' });
  });

  it('не выдумывает ответ на неизвестный вопрос', async () => {
    const localProvider: AssistantProvider = { answer: vi.fn() };
    const reply = await answerAssistant('У вас есть кофе?', [], localProvider);

    expect(reply.answer).toBe('Этого нет в моей базе знаний. Лучше уточнить у менеджера салона.');
    expect(localProvider.answer).not.toHaveBeenCalled();
    expect(reply.actions[0]).toMatchObject({ type: 'telegram' });
  });
});
