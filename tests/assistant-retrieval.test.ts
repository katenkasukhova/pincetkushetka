import { describe, expect, it } from 'vitest';

import { getKnowledgeSnapshot } from '../src/lib/assistant/knowledge';
import { findMastersForIntent, findRelevantContext } from '../src/lib/assistant/retrieval';

const knowledge = getKnowledgeSnapshot();

describe('Поиск данных помощника', () => {
  it('находит ответ о подготовке по вопросу о ламинировании', () => {
    expect(findRelevantContext('Надо краситься перед ламинированием?', knowledge).join(' ')).toContain(
      'без макияжа',
    );
  });

  it('подбирает только подтверждённых мастеров ламинирования', () => {
    expect(findMastersForIntent('lamination', knowledge).map(({ name }) => name)).toEqual([
      'Ани',
      'Дарья',
      'Елена',
    ]);
  });

  it('находит подтверждённые правила оплаты', () => {
    expect(findRelevantContext('Можно оплатить картой? Нужна предоплата?', knowledge).join(' ')).toContain(
      'Предоплата не требуется',
    );
  });
});
