import { answerAssistant } from '../../../src/lib/assistant/service';
import { createRateLimiter } from '../../../src/lib/assistant/rate-limit';
import type { AssistantHistoryItem } from '../../../src/lib/assistant/types';

const maxMessageLength = 1_000;
const maxHistoryItems = 8;
const maxHistoryItemLength = 1_000;
const maxHistoryLength = 4_000;
const rateLimiter = createRateLimiter({ limit: 12, windowMs: 60_000 });

function getClientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

function isHistoryItem(value: unknown): value is AssistantHistoryItem {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const item = value as Record<string, unknown>;
  return (
    (item.role === 'user' || item.role === 'assistant') &&
    typeof item.content === 'string' &&
    item.content.length <= maxHistoryItemLength
  );
}

export async function POST(request: Request): Promise<Response> {
  const rateLimit = rateLimiter.consume(getClientIp(request));
  if (!rateLimit.allowed) {
    return Response.json(
      { error: 'Слишком много запросов. Попробуйте немного позже.' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: 'Некорректный запрос.' }, { status: 400 });
  }

  if (!payload || typeof payload !== 'object') {
    return Response.json({ error: 'Некорректный запрос.' }, { status: 400 });
  }

  const { message, history } = payload as Record<string, unknown>;
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';

  if (!trimmedMessage || trimmedMessage.length > maxMessageLength) {
    return Response.json({ error: 'Некорректное сообщение.' }, { status: 400 });
  }

  if (
    history !== undefined &&
    (!Array.isArray(history) ||
      history.length > maxHistoryItems ||
      !history.every(isHistoryItem) ||
      history.reduce((length, item) => length + (item as AssistantHistoryItem).content.length, 0) > maxHistoryLength)
  ) {
    return Response.json({ error: 'Некорректная история диалога.' }, { status: 400 });
  }

  const reply = await answerAssistant(trimmedMessage, history ?? []);
  return Response.json(reply);
}
