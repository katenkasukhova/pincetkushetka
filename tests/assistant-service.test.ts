import { describe, expect, it, vi } from 'vitest';

import { getKnowledgeSnapshot } from '../src/lib/assistant/knowledge';
import { createAssistantProvider } from '../src/lib/assistant/provider';
import { answerAssistant } from '../src/lib/assistant/service';
import type { AssistantProvider } from '../src/lib/assistant/types';

describe('Сервис помощника', () => {
  it('не создаёт провайдер без двух серверных переменных', () => {
    expect(createAssistantProvider({})).toBeNull();
    expect(createAssistantProvider({ OPENAI_API_KEY: 'only-key' })).toBeNull();
  });

  it('возвращает fallback без ключа и не вызывает провайдер', async () => {
    const provider: AssistantProvider = { answer: vi.fn() };

    const reply = await answerAssistant('Какая у вас оплата?', [], null);

    expect(reply.answer).toBe(getKnowledgeSnapshot().rules.escalation.unavailable);
    expect(provider.answer).not.toHaveBeenCalled();
    expect(reply.actions[0]).toMatchObject({ type: 'telegram' });
  });

  it('передаёт модели только релевантный контекст для свободного вопроса', async () => {
    const provider: AssistantProvider = {
      answer: vi.fn().mockResolvedValue('Перед процедурой лучше прийти без макияжа.'),
    };

    const reply = await answerAssistant('Как подготовиться к ламинированию?', [], provider);

    expect(provider.answer).toHaveBeenCalledOnce();
    expect(reply.answer).toBe('Перед процедурой лучше прийти без макияжа.');
    expect(provider.answer).toHaveBeenCalledWith(expect.objectContaining({
      context: expect.arrayContaining([expect.stringContaining('без макияжа')]),
    }));
  });
});
