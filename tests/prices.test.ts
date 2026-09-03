import { describe, expect, it } from 'vitest';

import { priceCategories } from '../src/data/prices';

describe('Единый источник цен', () => {
  it('экспортирует подтверждённые категории и цены для страницы и помощника', () => {
    expect(priceCategories.map(({ title }) => title)).toEqual([
      'Наращивание ресниц',
      'Оформление бровей и ресниц',
      'Ламинирование бровей и ресниц',
    ]);
    expect(priceCategories[0].services).toContainEqual(['Эффект Маскара', '2 000–2 200 ₽']);
  });
});
