import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Клиентская безопасность помощника', () => {
  it('не содержит ключ OpenAI или серверный SDK в клиентском компоненте', () => {
    const widget = readFileSync(resolve('components/AssistantWidget.tsx'), 'utf8');

    expect(widget).not.toContain('OPENAI_API_KEY');
    expect(widget).not.toContain("from 'openai'");
    expect(widget).not.toContain('NEXT_PUBLIC_');
  });
});
