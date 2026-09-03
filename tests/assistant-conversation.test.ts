import { describe, expect, it } from 'vitest';

import { deriveConversationState, getConversationReply } from '../src/lib/assistant/conversation';
import { getKnowledgeSnapshot } from '../src/lib/assistant/knowledge';

const knowledge = getKnowledgeSnapshot();

describe('Контекстный диалог помощника', () => {
  it('исключает отвергнутого мастера и предлагает подтверждённую альтернативу по общему направлению', () => {
    const history = [
      { role: 'user' as const, content: 'Кто делает ламинирование?' },
      { role: 'assistant' as const, content: 'По ламинированию работают Ани, Дарья и Елена.' },
    ];
    const state = deriveConversationState(history, 'Не хочу к Ани, кто ещё?', knowledge);
    const reply = getConversationReply('Не хочу к Ани, кто ещё?', state, knowledge);

    expect(state.excludedMasterIds).toContain('4562038');
    expect(reply?.answer).not.toContain('Ани');
    expect(reply?.answer).toContain('Дарья');
    expect(reply?.answer).toContain('Елена');
  });

  it('не выдаёт ламинирование бровей за ламинирование ресниц', () => {
    const state = deriveConversationState([], 'Кто делает ламинирование ресниц?', knowledge);
    const reply = getConversationReply('Кто делает ламинирование ресниц?', state, knowledge);

    expect(reply?.answer).toContain('Ани');
    expect(reply?.answer).not.toContain('Дарья');
    expect(reply?.answer).not.toContain('Елена');
  });

  it('предлагает ламинирование и затем использует его цену из контекста', () => {
    const firstState = deriveConversationState([], 'Хочу ресницы, но наращивать не хочу', knowledge);
    expect(getConversationReply('Хочу ресницы, но наращивать не хочу', firstState, knowledge)?.answer).toContain(
      'ламинирование ресниц',
    );

    const priceState = deriveConversationState(
      [
        { role: 'user', content: 'Хочу ресницы, но наращивать не хочу' },
        { role: 'assistant', content: 'Подойдёт ламинирование ресниц.' },
      ],
      'Сколько это стоит?',
      knowledge,
    );
    expect(getConversationReply('Сколько это стоит?', priceState, knowledge)?.answer).toContain('2 700 ₽');
  });

  it('задаёт короткий уточняющий вопрос для неопределённого запроса', () => {
    const state = deriveConversationState([], 'Что мне сделать?', knowledge);

    expect(getConversationReply('Что мне сделать?', state, knowledge)?.answer).toBe(
      'Какая зона вас интересует: ресницы, брови, ламинирование, перманентный макияж или макияж?',
    );
  });
});
