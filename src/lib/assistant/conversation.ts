import { findMastersForIntent, normalizeAssistantText } from './retrieval';
import type { AssistantAction, AssistantHistoryItem, AssistantReply, KnowledgeSnapshot } from './types';

type AssistantIntent = 'lashes' | 'brows' | 'lamination' | 'permanent' | 'makeup';

export type ConversationState = {
  intent: AssistantIntent | null;
  procedure: string | null;
  excludedMasterIds: string[];
};

const intentTerms: Record<AssistantIntent, string[]> = {
  lashes: ['ресниц', 'наращив', 'маскара', 'аниме', 'лучики'],
  brows: ['бров', 'архитектур', 'хна'],
  lamination: ['ламинирован', 'лами'],
  permanent: ['перманент', 'татуаж'],
  makeup: ['макияж', 'визаж'],
};

function includesAny(message: string, terms: readonly string[]) {
  return terms.some((term) => message.includes(term));
}

function wantsNoExtension(message: string) {
  return message.includes('наращ') && includesAny(message, ['без', 'не хочу']);
}

function getIntent(message: string): AssistantIntent | null {
  if (wantsNoExtension(message) && includesAny(message, intentTerms.lashes)) return 'lamination';
  return (Object.keys(intentTerms) as AssistantIntent[]).find((intent) => includesAny(message, intentTerms[intent])) ?? null;
}

function getProcedure(message: string, knowledge: KnowledgeSnapshot): string | null {
  if (wantsNoExtension(message) && includesAny(message, intentTerms.lashes)) {
    return 'Ламинирование ресниц';
  }

  for (const category of knowledge.prices) {
    for (const [service] of category.services) {
      const normalizedService = normalizeAssistantText(service);
      if (normalizedService.length > 4 && message.includes(normalizedService)) return service;
    }
  }

  if (message.includes('ламинирование ресниц')) return 'Ламинирование ресниц';
  if (message.includes('ламинирование бровей')) return 'Ламинирование бровей';
  return null;
}

function getExcludedMasterIds(message: string, knowledge: KnowledgeSnapshot): string[] {
  if (!includesAny(message, ['не хочу', 'другой', 'другая', 'кто еще', 'кто ещё'])) return [];

  return knowledge.masters
    .filter((master) => message.includes(normalizeAssistantText(master.name)))
    .map((master) => master.id);
}

export function deriveConversationState(
  history: AssistantHistoryItem[],
  message: string,
  knowledge: KnowledgeSnapshot,
): ConversationState {
  const transcript = [...history, { role: 'user' as const, content: message }];
  let intent: AssistantIntent | null = null;
  let procedure: string | null = null;
  const excludedMasterIds = new Set<string>();

  for (const item of transcript) {
    const normalized = normalizeAssistantText(item.content);
    intent = getIntent(normalized) ?? intent;
    procedure = getProcedure(normalized, knowledge) ?? procedure;
    if (item.role === 'user') getExcludedMasterIds(normalized, knowledge).forEach((id) => excludedMasterIds.add(id));
  }

  if (procedure?.includes('Ламинирование')) intent = 'lamination';
  return { intent, procedure, excludedMasterIds: [...excludedMasterIds] };
}

function masterActions(masterIds: string[], knowledge: KnowledgeSnapshot): AssistantAction[] {
  return masterIds.map((masterId) => {
    const master = knowledge.masters.find(({ id }) => id === masterId);
    return {
      type: 'master-booking',
      label: `Записаться к ${master?.name ?? 'мастеру'}`,
      href: master?.bookingUrl ?? knowledge.contacts.bookingUrl,
      masterId,
    };
  });
}

function mastersForState(state: ConversationState, knowledge: KnowledgeSnapshot) {
  const procedure = state.procedure && normalizeAssistantText(state.procedure);
  const matchesProcedure = procedure
    ? knowledge.masters.filter((master) =>
      master.keyServices.some((service) => normalizeAssistantText(service).includes(procedure)),
    )
    : null;

  return (matchesProcedure ?? (state.intent ? findMastersForIntent(state.intent, knowledge) : []))
    .filter((master) => !state.excludedMasterIds.includes(master.id));
}

function priceForProcedure(procedure: string, knowledge: KnowledgeSnapshot): string | null {
  for (const category of knowledge.prices) {
    const entry = category.services.find(([service]) => service === procedure);
    if (entry) return entry[1];
  }
  return null;
}

export function getConversationReply(
  message: string,
  state: ConversationState,
  knowledge: KnowledgeSnapshot,
): AssistantReply | null {
  const normalized = normalizeAssistantText(message);

  if (normalized === 'что мне сделать' || normalized === 'что мне сделать мне') {
    return {
      answer: 'Какая зона вас интересует: ресницы, брови, ламинирование, перманентный макияж или макияж?',
      actions: [],
    };
  }

  if (includesAny(normalized, ['сколько', 'цен', 'стоим', 'прайс']) && state.procedure) {
    const price = priceForProcedure(state.procedure, knowledge);
    if (price) {
      return {
        answer: `${state.procedure} — ${price}. Могу перевести вас к записи в ДИКИДИ.`,
        actions: [{ type: 'booking', label: 'Перейти к записи', href: knowledge.contacts.bookingUrl }],
      };
    }
  }

  if (wantsNoExtension(normalized) && includesAny(normalized, intentTerms.lashes)) {
    const masters = mastersForState(state, knowledge);
    return {
      answer: `Для такого результата подойдёт ламинирование ресниц. Его делают ${masters.map(({ name }) => name).join(', ')}. Показать стоимость или перейти к записи?`,
      actions: masterActions(masters.map(({ id }) => id), knowledge),
    };
  }

  if (state.intent && includesAny(normalized, ['кто делает', 'к кому', 'кто еще', 'кто ещё', 'другой', 'не хочу к'])) {
    const masters = mastersForState(state, knowledge);
    if (masters.length === 0) {
      return {
        answer: 'Других подтверждённых мастеров по этому направлению сейчас нет. Лучше уточнить у менеджера салона.',
        actions: [{ type: 'telegram', label: 'Написать менеджеру в Telegram', href: knowledge.rules.contacts.telegram }],
      };
    }

    return {
      answer: `По этому направлению подойдут: ${masters.map(({ name }) => name).join(', ')}.`,
      actions: masterActions(masters.map(({ id }) => id), knowledge),
    };
  }

  if (normalized === 'хочу ресницы') {
    return {
      answer: 'Хотите наращивание или эффект на своих ресницах без наращивания?',
      actions: [],
    };
  }

  if (normalized === 'хочу брови') {
    return {
      answer: 'Что хочется изменить: форму, цвет или укладку волосков?',
      actions: [],
    };
  }

  return null;
}
