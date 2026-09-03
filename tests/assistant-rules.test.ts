import { describe, expect, it } from 'vitest';

import { getKnowledgeSnapshot } from '../src/lib/assistant/knowledge';
import { getDeterministicReply } from '../src/lib/assistant/rules';

const knowledge = getKnowledgeSnapshot();

describe('Безопасные правила помощника', () => {
  it('направляет вопросы о беременности к менеджеру', () => {
    expect(getDeterministicReply('Можно ли беременным?', knowledge)?.actions[0].type).toBe('telegram');
  });

  it('не придумывает правила отмены записи', () => {
    expect(getDeterministicReply('За сколько часов отменить запись?', knowledge)?.answer).toContain(
      'Точные условия отмены',
    );
  });

  it('направляет к ДИКИДИ при вопросе о свободном времени', () => {
    expect(getDeterministicReply('Есть свободное время завтра?', knowledge)?.actions[0].type).toBe('booking');
  });
});
