import { describe, expect, it } from 'vitest';

import { getKnowledgeSnapshot } from '../src/lib/assistant/knowledge';

describe('База знаний помощника', () => {
  it('собирает подтверждённые данные проекта без отдельной копии прайса', () => {
    const knowledge = getKnowledgeSnapshot();

    expect(knowledge.prices[2].services).toContainEqual(['Ламинирование ресниц', '2 700 ₽']);
    expect(knowledge.masters).toHaveLength(8);
    expect(knowledge.rules.contacts.telegram).toBe('https://t.me/pincetkyshetka');
    expect(knowledge.rules.requiresConfirmation).toHaveLength(4);
  });
});
