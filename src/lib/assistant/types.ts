import type { PriceCategory } from '../../data/prices';

export type AssistantActionType =
  | 'booking'
  | 'telegram'
  | 'phone'
  | 'prices'
  | 'master-details'
  | 'master-booking';

export type AssistantAction = {
  type: AssistantActionType;
  label: string;
  href?: string;
  masterId?: string;
};

export type AssistantHistoryItem = {
  role: 'user' | 'assistant';
  content: string;
};

export type AssistantReply = {
  answer: string;
  actions: AssistantAction[];
  suggestedQuestions?: string[];
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  status: 'confirmed';
};

export type Master = {
  id: string;
  name: string;
  specialization: string;
  keyServices: string[];
  shortBio: string | null;
  photo: string;
  bookingUrl: string;
};

export type Promotion = {
  id: string;
  title: string;
  condition: string;
  benefit: string;
  validUntil: string;
  bookingUrl: string;
  image: string | null;
};

export type Contacts = {
  address: string;
  landmarkOrMetro: string | null;
  workingHours: string;
  phone: string;
  telegramUrl: string | null;
  maxUrl: string | null;
  mapUrl: string | null;
  directionsUrl: string | null;
  bookingUrl: string;
};

export type AssistantRules = {
  businessRules: {
    paymentMethods: string[];
    prepaymentRequired: boolean;
  };
  payment: { answer: string };
  booking: { answer: string };
  preparation: { answer: string };
  aftercare: { answer: string };
  safety: {
    pregnancy: string;
    minors: string;
    health: string;
  };
  escalation: {
    unknown: string;
    requiresConfirmation: string;
    unavailable: string;
    network: string;
  };
  requiresConfirmation: string[];
  contacts: {
    telegram: string;
    max: string | null;
  };
};

export type KnowledgeSnapshot = {
  faq: FaqItem[];
  prices: readonly PriceCategory[];
  masters: Master[];
  promotions: Promotion[];
  contacts: Contacts;
  rules: AssistantRules;
};

export type AssistantProvider = {
  answer(input: {
    message: string;
    history: AssistantHistoryItem[];
    context: string[];
  }): Promise<string>;
};
