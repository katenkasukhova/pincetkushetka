import type { AssistantAction, AssistantReply, KnowledgeSnapshot } from './types';
import { normalizeAssistantText } from './retrieval';

function includesAny(message: string, terms: readonly string[]): boolean {
  return terms.some((term) => message.includes(term));
}

function telegramAction(knowledge: KnowledgeSnapshot): AssistantAction {
  return {
    type: 'telegram',
    label: 'Написать менеджеру в Telegram',
    href: knowledge.rules.contacts.telegram,
  };
}

function bookingAction(knowledge: KnowledgeSnapshot): AssistantAction {
  return {
    type: 'booking',
    label: 'Открыть запись в ДИКИДИ',
    href: knowledge.contacts.bookingUrl,
  };
}

export function getDeterministicReply(
  message: string,
  knowledge: KnowledgeSnapshot,
): AssistantReply | null {
  const normalized = normalizeAssistantText(message);

  if (includesAny(normalized, ['беремен', 'беременность'])) {
    return { answer: knowledge.rules.safety.pregnancy, actions: [telegramAction(knowledge)] };
  }

  if (includesAny(normalized, ['несовершеннолет', 'ребен', 'ребенк', 'подрост'])) {
    return { answer: knowledge.rules.safety.minors, actions: [telegramAction(knowledge)] };
  }

  if (includesAny(normalized, ['отмен', 'перенос', 'опоздан', 'возврат'])) {
    return {
      answer: knowledge.rules.escalation.requiresConfirmation,
      actions: [telegramAction(knowledge)],
    };
  }

  if (
    includesAny(normalized, [
      'свободн',
      'окно',
      'завтра',
      'сегодня',
      'дата',
      'время',
      'расписан',
    ])
  ) {
    return {
      answer: 'Актуальное свободное время можно посмотреть в ДИКИДИ.',
      actions: [bookingAction(knowledge)],
    };
  }

  return null;
}

export function getUnavailableReply(knowledge: KnowledgeSnapshot): AssistantReply {
  return {
    answer: knowledge.rules.escalation.unavailable,
    actions: [telegramAction(knowledge)],
  };
}

export function getUnknownReply(knowledge: KnowledgeSnapshot): AssistantReply {
  return {
    answer: knowledge.rules.escalation.unknown,
    actions: [telegramAction(knowledge)],
  };
}

export function getNetworkReply(knowledge: KnowledgeSnapshot): AssistantReply {
  return {
    answer: knowledge.rules.escalation.network,
    actions: [telegramAction(knowledge)],
  };
}
