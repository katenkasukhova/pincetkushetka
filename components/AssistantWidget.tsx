'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

import styles from './AssistantWidget.module.css';

type AssistantAction = {
  type: 'booking' | 'telegram' | 'phone' | 'prices' | 'master-details' | 'master-booking';
  label: string;
  href?: string;
  masterId?: string;
};

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  actions?: AssistantAction[];
};

export function getHistoryForRequest(messages: ChatMessage[]) {
  return messages.slice(1).slice(-8).map(({ role, content }) => ({ role, content }));
}

type AssistantWidgetProps = {
  phone: string;
};

const greeting = 'Здравствуйте. Я помогу подобрать процедуру, мастера или отвечу на вопросы о студии.';
const telegramUrl = 'https://t.me/pincetkyshetka';
const quickQuestions = [
  'Помочь выбрать услугу',
  'Цены',
  'Мастера',
  'Подготовка',
  'Как записаться',
  'Другой вопрос',
];
const pickerOptions = ['Ресницы', 'Брови', 'Ламинирование', 'Перманентный макияж', 'Макияж', 'Пока не знаю'];
const allowedActionTypes = new Set<AssistantAction['type']>([
  'booking',
  'telegram',
  'phone',
  'prices',
  'master-details',
  'master-booking',
]);

function phoneHref(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

export function AssistantWidget({ phone }: AssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', content: greeting }]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const launcher = launcherRef.current;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
      launcher?.focus();
    };
  }, [isOpen]);

  const sendMessage = async (rawMessage: string) => {
    const message = rawMessage.trim();
    if (!message || isLoading) return;

    const nextMessages = [...messages, { role: 'user' as const, content: message }];
    setMessages(nextMessages);
    setDraft('');
    setShowPicker(false);
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history: getHistoryForRequest(nextMessages.slice(0, -1)),
        }),
      });
      if (!response.ok) throw new Error('Assistant request failed');
      const payload = await response.json() as { answer?: unknown; actions?: unknown };
      const actions = Array.isArray(payload.actions)
        ? payload.actions.filter((action): action is AssistantAction => {
          if (!action || typeof action !== 'object') return false;
          const candidate = action as AssistantAction;
          return allowedActionTypes.has(candidate.type) && typeof candidate.label === 'string';
        })
        : [];
      const answer = typeof payload.answer === 'string'
        ? payload.answer
        : 'Не получилось получить ответ. Попробуйте ещё раз или напишите менеджеру.';
      setMessages((current) => [...current, { role: 'assistant', content: answer, actions }]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: 'Не получилось получить ответ. Попробуйте ещё раз или напишите менеджеру.',
          actions: [{ type: 'telegram', label: 'Написать менеджеру в Telegram', href: telegramUrl }],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(draft);
  };

  const handleQuickQuestion = (question: string) => {
    if (question === 'Помочь выбрать услугу') {
      setShowPicker(true);
      return;
    }
    if (question === 'Другой вопрос') {
      setDraft('');
      return;
    }
    void sendMessage(question);
  };

  return <>
    <button ref={launcherRef} className={styles.launcher} type="button" aria-label="Открыть помощника" onClick={() => setIsOpen(true)}>
      <span aria-hidden="true">✦</span>
    </button>
    {isOpen && <div className={styles.overlay} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsOpen(false); }}>
      <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="assistant-title">
        <header className={styles.dialogHeader}>
          <div><p>Пинцет &amp; Кушетка</p><h2 id="assistant-title">Помощник студии</h2></div>
          <button ref={closeRef} className={styles.close} type="button" aria-label="Закрыть помощника" onClick={() => setIsOpen(false)}>×</button>
        </header>
        <div className={styles.channels} aria-label="Другие способы связи">
          <span>Помощник</span><a href={telegramUrl}>Telegram</a><a href={phoneHref(phone)}>Телефон</a><span aria-label="Max: ссылка уточняется" aria-disabled="true">Max</span>
        </div>
        <div className={styles.messages} aria-live="polite">
          {messages.map((message, index) => <div className={message.role === 'user' ? styles.userMessage : styles.assistantMessage} key={`${message.role}-${index}`}>
            <p>{message.content}</p>
            {message.actions && <div className={styles.messageActions}>{message.actions.map((action, actionIndex) => action.href
              ? <a key={`${action.type}-${actionIndex}`} href={action.href}>{action.label}</a>
              : <a key={`${action.type}-${actionIndex}`} href={action.type === 'master-details' ? '#masters' : '#prices'}>{action.label}</a>)}</div>}
          </div>)}
          {isLoading && <p className={styles.loading}>Пишу ответ…</p>}
        </div>
        <div className={styles.quickQuestions} aria-label="Быстрые вопросы">
          {quickQuestions.map((question) => <button key={question} type="button" onClick={() => handleQuickQuestion(question)}>{question}</button>)}
        </div>
        {showPicker && <div className={styles.picker}><p>Какое направление вас интересует?</p><div>{pickerOptions.map((option) => <button key={option} type="button" onClick={() => void sendMessage(`Помогите выбрать услугу: ${option}`)}>{option}</button>)}</div></div>}
        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.srOnly} htmlFor="assistant-message">Сообщение помощнику</label>
          <input id="assistant-message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Напишите вопрос" maxLength={1000} />
          <button type="submit" aria-label="Отправить сообщение" disabled={!draft.trim() || isLoading}>Отправить</button>
        </form>
      </section>
    </div>}
  </>;
}
