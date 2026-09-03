import rules from '../../data/assistant-knowledge.json';
import { content } from '../../data/content';
import { priceCategories } from '../../data/prices';
import type {
  AssistantRules,
  Contacts,
  FaqItem,
  KnowledgeSnapshot,
  Master,
  Promotion,
} from './types';

export function getKnowledgeSnapshot(): KnowledgeSnapshot {
  return {
    faq: (content.faq as FaqItem[]).filter(({ status }) => status === 'confirmed'),
    prices: priceCategories,
    masters: content.masters as Master[],
    promotions: content.promotions as Promotion[],
    contacts: content.contacts as Contacts,
    rules: rules as AssistantRules,
  };
}
