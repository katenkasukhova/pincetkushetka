import type { KnowledgeSnapshot, Master } from './types';

type AssistantIntent = 'lashes' | 'brows' | 'lamination' | 'permanent' | 'makeup';

const intentKeywords: Record<AssistantIntent, string[]> = {
  lashes: ['ресниц', 'ресницы', 'наращив', 'маскара', 'классическ', 'аниме', 'лучики'],
  brows: ['бров', 'архитектур', 'хна', 'окрашиван'],
  lamination: ['ламинирован', 'лами'],
  permanent: ['перманент', 'татуаж'],
  makeup: ['макияж', 'визаж'],
};

const topicKeywords = {
  preparation: ['готов', 'подготов', 'макияж', 'красить', 'косметик'],
  allergy: ['аллерги', 'чувствительн', 'реакц'],
  aftercare: ['после', 'уход', 'вода', 'саун', 'пар'],
  natural: ['естествен', 'натуральн', 'неярк'],
  duration: ['держ', 'сколько', 'долго', 'срок'],
  contraindications: ['противопоказ', 'воспален', 'инфекц'],
};

export function normalizeAssistantText(value: string): string {
  return value
    .toLocaleLowerCase('ru-RU')
    .replace(/ё/g, 'е')
    .replace(/[^а-яa-z0-9]+/giu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function includesAny(value: string, keywords: readonly string[]): boolean {
  return keywords.some((keyword) => value.includes(keyword));
}

function matchesIntent(master: Master, keywords: readonly string[]): boolean {
  const source = normalizeAssistantText(
    `${master.specialization} ${master.keyServices.join(' ')}`,
  );

  return includesAny(source, keywords);
}

export function findMastersForIntent(intent: AssistantIntent, knowledge: KnowledgeSnapshot): Master[] {
  return knowledge.masters
    .filter((master) => matchesIntent(master, intentKeywords[intent]))
    .sort((left, right) => left.name.localeCompare(right.name, 'ru-RU'));
}

function formatPrices(message: string, knowledge: KnowledgeSnapshot): string[] {
  return knowledge.prices.flatMap((category) => {
    const categoryMatches = normalizeAssistantText(category.title);
    const matchedServices = category.services.filter(([service]) => {
      const normalizedService = normalizeAssistantText(service);
      return normalizedService.split(' ').some((word) => word.length > 3 && message.includes(word));
    });

    if (!message.includes('цен') && !message.includes('стоим') && !message.includes('прайс') && !categoryMatches.split(' ').some((word) => message.includes(word))) {
      return [];
    }

    const services = matchedServices.length > 0 ? matchedServices : category.services;
    return [`${category.title}: ${services.map(([service, price]) => `${service} — ${price}`).join('; ')}`];
  });
}

export function findRelevantContext(message: string, knowledge: KnowledgeSnapshot): string[] {
  const normalizedMessage = normalizeAssistantText(message);
  const chunks: string[] = [];

  knowledge.faq.forEach((item) => {
    const normalizedQuestion = normalizeAssistantText(item.question);
    const idKeywords = topicKeywords[item.id as keyof typeof topicKeywords] ?? [];
    if (
      includesAny(normalizedMessage, idKeywords) ||
      normalizedQuestion.split(' ').some((word) => word.length > 4 && normalizedMessage.includes(word))
    ) {
      chunks.push(`${item.question} ${item.answer}`);
    }
  });

  chunks.push(...formatPrices(normalizedMessage, knowledge));

  if (includesAny(normalizedMessage, ['оплат', 'карт', 'наличн', 'перевод', 'предоплат'])) {
    chunks.push(knowledge.rules.payment.answer);
  }

  if (includesAny(normalizedMessage, ['запис', 'дикди', 'dikidi'])) {
    chunks.push(knowledge.rules.booking.answer);
  }

  (Object.keys(intentKeywords) as AssistantIntent[]).forEach((intent) => {
    if (includesAny(normalizedMessage, intentKeywords[intent])) {
      const masters = findMastersForIntent(intent, knowledge);
      if (masters.length > 0) {
        chunks.push(
          `Мастера по направлению: ${masters
            .map((master) => `${master.name} — ${master.specialization}: ${master.keyServices.join(', ')}`)
            .join('; ')}`,
        );
      }
    }
  });

  if (includesAny(normalizedMessage, ['акци', 'скидк'])) {
    chunks.push(
      `Акции: ${knowledge.promotions
        .map((promotion) => `${promotion.title}: ${promotion.condition}`)
        .join('; ')}`,
    );
  }

  if (includesAny(normalizedMessage, ['адрес', 'где', 'работаете', 'график', 'телефон'])) {
    chunks.push(
      `Контакты: ${knowledge.contacts.address}; ${knowledge.contacts.workingHours}; ${knowledge.contacts.phone}.`,
    );
  }

  return [...new Set(chunks)];
}

export function limitAssistantContext(chunks: string[], maxChunks = 6, maxLength = 6_000): string[] {
  const result: string[] = [];
  let totalLength = 0;

  for (const chunk of chunks) {
    if (result.length >= maxChunks || totalLength + chunk.length > maxLength) break;
    result.push(chunk);
    totalLength += chunk.length;
  }

  return result;
}
