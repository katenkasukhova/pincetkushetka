import 'server-only';

import { getKnowledgeSnapshot } from './knowledge';
import { createAssistantProvider } from './provider';
import { deriveConversationState, getConversationReply } from './conversation';
import { findRelevantContext, limitAssistantContext, normalizeAssistantText } from './retrieval';
import { getDeterministicReply, getNetworkReply, getUnavailableReply, getUnknownReply } from './rules';
import type { AssistantAction, AssistantHistoryItem, AssistantProvider, AssistantReply, KnowledgeSnapshot } from './types';

function actionsForMessage(message: string, knowledge: KnowledgeSnapshot): AssistantAction[] {
  const normalized = normalizeAssistantText(message);
  const actions: AssistantAction[] = [];

  if (['цен', 'стоим', 'прайс'].some((term) => normalized.includes(term))) {
    actions.push({ type: 'prices', label: 'Посмотреть цены', href: '#prices' });
  }

  if (['запис', 'дикди', 'dikidi'].some((term) => normalized.includes(term))) {
    actions.push({
      type: 'booking',
      label: 'Открыть запись в ДИКИДИ',
      href: knowledge.contacts.bookingUrl,
    });
  }

  return actions;
}

export async function answerAssistant(
  message: string,
  history: AssistantHistoryItem[],
  injectedProvider?: AssistantProvider | null,
): Promise<AssistantReply> {
  const knowledge = getKnowledgeSnapshot();
  const deterministicReply = getDeterministicReply(message, knowledge);

  if (deterministicReply) {
    return deterministicReply;
  }

  const provider = injectedProvider === undefined ? createAssistantProvider() : injectedProvider;
  if (!provider) {
    return getUnavailableReply(knowledge);
  }

  const conversationState = deriveConversationState(history, message, knowledge);
  const conversationReply = getConversationReply(message, conversationState, knowledge);
  if (conversationReply) {
    return conversationReply;
  }

  const context = limitAssistantContext(
    findRelevantContext(`${conversationState.procedure ?? ''} ${message}`, knowledge),
  );
  if (context.length === 0) {
    return getUnknownReply(knowledge);
  }

  try {
    const answer = await provider.answer({ message, history, context });
    if (!answer) {
      return getUnknownReply(knowledge);
    }

    return { answer, actions: actionsForMessage(message, knowledge) };
  } catch (error) {
    console.error('Assistant provider request failed', {
      code: error instanceof Error ? error.name : 'unknown',
    });
    return getNetworkReply(knowledge);
  }
}
