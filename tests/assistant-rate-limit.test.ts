import { describe, expect, it } from 'vitest';

import { createRateLimiter } from '../src/lib/assistant/rate-limit';

describe('Ограничение частоты API помощника', () => {
  it('отклоняет тринадцатый запрос одного посетителя за минуту', () => {
    const limiter = createRateLimiter({ limit: 12, windowMs: 60_000, now: () => 1_000 });

    for (let index = 0; index < 12; index += 1) {
      expect(limiter.consume('198.51.100.10').allowed).toBe(true);
    }

    expect(limiter.consume('198.51.100.10')).toMatchObject({ allowed: false, retryAfterSeconds: 60 });
  });
});
