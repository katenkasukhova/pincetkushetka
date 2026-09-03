# ИИ-помощник «Пинцет и Кушетка» Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Добавить безопасного ИИ-помощника с локальной базой знаний, серверным API OpenAI, fallback без env и плавающим интерфейсом связи.

**Architecture:** Все подтверждённые данные собираются на сервере в один нормализованный снимок. Детерминированный слой обрабатывает рисковые и неизвестные вопросы до модели; для остальных запросов локальный поиск передаёт модели только релевантный контекст. Клиент знает только публичный JSON-ответ API и разрешённые действия.

**Tech Stack:** Next.js App Router route handlers, React client component, TypeScript, CSS Modules, Vitest, Testing Library, официальный пакет `openai` для Responses API.

**Spec:** `docs/superpowers/specs/2026-09-03-ai-assistant-design.md`

## Global Constraints

- Работать только в ветке `design/palette-experiment`; не сливать изменения и не создавать коммиты без отдельного разрешения пользователя.
- Не менять утверждённые публичные секции, их порядок, Header, карточки, форму, цены и их тексты.
- API-ключ и модель читать только на сервере из `OPENAI_API_KEY` и `OPENAI_MODEL`; не использовать префикс `NEXT_PUBLIC_`.
- Не добавлять секреты в Git, `.env.local`, исходный код или README.
- Использовать существующие данные как единственный источник цен, мастеров, контактов, акций и FAQ.
- Модель не создаёт HTML и не выбирает произвольные действия: сервер возвращает только allow-list typed actions.
- Реальные сетевые вызовы OpenAI не выполняются в тестах; provider подменяется stub-реализацией.

---

## File Structure

| File | Responsibility |
| --- | --- |
| `src/data/prices.ts` | Единый экспорт трёх подтверждённых категорий цен и тип `PriceCategory`. |
| `src/data/assistant-knowledge.json` | Правила бизнеса, безопасные ответы, Telegram и вопросы `requiresConfirmation`. |
| `src/lib/assistant/types.ts` | Общие типы request/response, history, action, knowledge и provider. |
| `src/lib/assistant/knowledge.ts` | Собирает существующие JSON-данные и `prices` в нормализованный снимок. |
| `src/lib/assistant/retrieval.ts` | Нормализация, синонимы, поиск релевантных facts и подбор мастеров. |
| `src/lib/assistant/rules.ts` | Приоритетные безопасные детерминированные ответы и allow-list действий. |
| `src/lib/assistant/provider.ts` | Server-only adapter к OpenAI Responses API и unavailable состояние. |
| `src/lib/assistant/service.ts` | Оркестрация rules → retrieval → provider и финальная валидация ответа. |
| `app/api/assistant/route.ts` | POST endpoint, лимиты payload и безопасные HTTP ответы. |
| `components/AssistantWidget.tsx` | Клиентский floating launcher, диалог, quick actions, chat, picker flows. |
| `components/AssistantWidget.module.css` | Изолированные стили плавающей кнопки и окна в существующей системе. |
| `tests/assistant-*.test.ts[x]` | Unit/API/UI тесты помощника. |
| `.env.example`, `README.md` | Безопасная настройка локальной среды и Vercel. |

## Task 1: Изолировать прайс в едином источнике данных

**Files:**
- Create: `src/data/prices.ts`
- Modify: `app/page.tsx`
- Modify: `components/BookingForm.tsx`
- Test: `tests/prices.test.ts`

**Interfaces:**
- Produces:

```ts
export type PriceCategory = {
  title: string;
  services: readonly (readonly [service: string, price: string])[];
};
export const priceCategories: readonly PriceCategory[];
```

- Consumed by `PriceCards`, `BookingForm`, page and assistant knowledge builder.

- [ ] **Step 1: Write the failing test**

```ts
import { priceCategories } from '../src/data/prices';

it('exports the confirmed price categories used by the page', () => {
  expect(priceCategories.map(({ title }) => title)).toEqual([
    'Наращивание ресниц',
    'Оформление бровей и ресниц',
    'Ламинирование бровей и ресниц',
  ]);
  expect(priceCategories[0].services).toContainEqual(['Эффект Маскара', '2 000–2 200 ₽']);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/prices.test.ts`

Expected: FAIL because `src/data/prices.ts` does not exist.

- [ ] **Step 3: Create the shared source and replace page-local data**

Move the exact `priceCategories` literal from `app/page.tsx` unchanged to `src/data/prices.ts`. Import it in `app/page.tsx`, keep passing it as props to `PriceCards` and `BookingForm`, and replace the duplicated local `PriceCategory` declaration in `BookingForm.tsx` with `import type { PriceCategory } from '../src/data/prices'`.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- tests/prices.test.ts tests/booking-form.test.tsx tests/content.test.ts`

Expected: PASS; price values and booking form options remain unchanged.

## Task 2: Добавить подтверждённые правила и нормализованную базу помощника

**Files:**
- Create: `src/data/assistant-knowledge.json`
- Create: `src/lib/assistant/types.ts`
- Create: `src/lib/assistant/knowledge.ts`
- Test: `tests/assistant-knowledge.test.ts`

**Interfaces:**

```ts
export type AssistantActionType = 'booking' | 'telegram' | 'phone' | 'prices' | 'master-details' | 'master-booking';
export type AssistantAction = { type: AssistantActionType; label: string; href?: string; masterId?: string };
export type KnowledgeSnapshot = { faq: FaqItem[]; prices: readonly PriceCategory[]; masters: Master[]; promotions: Promotion[]; contacts: Contacts; rules: AssistantRules };
export function getKnowledgeSnapshot(): KnowledgeSnapshot;
```

- [ ] **Step 1: Write the failing test**

```ts
import { getKnowledgeSnapshot } from '../src/lib/assistant/knowledge';

it('combines confirmed project data without duplicating price data', () => {
  const knowledge = getKnowledgeSnapshot();
  expect(knowledge.prices[2].services).toContainEqual(['Ламинирование ресниц', '2 700 ₽']);
  expect(knowledge.masters).toHaveLength(8);
  expect(knowledge.rules.contacts.telegram).toBe('https://t.me/pincetkyshetka');
  expect(knowledge.rules.requiresConfirmation).toHaveLength(4);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/assistant-knowledge.test.ts`

Expected: FAIL because the knowledge module is absent.

- [ ] **Step 3: Add only approved static rules**

Create JSON sections `businessRules`, `payment`, `booking`, `preparation`, `aftercare`, `safety`, `escalation`, `requiresConfirmation`, `contacts`. Include cash/card/transfer, no prepayment, exact Telegram URL, pregnancy/minors response, cancellation/transfer/lateness response, unavailable fallback and no MAX URL. Do not copy prices, masters, promotions, FAQ or contacts from their existing source files.

Create typed `getKnowledgeSnapshot()` that imports current sources and `priceCategories`, filters FAQ to `status === 'confirmed'`, and returns the JSON rules plus references to existing data.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- tests/assistant-knowledge.test.ts tests/content.test.ts`

Expected: PASS; snapshot contains all existing confirmed facts and only approved supplemental rules.

## Task 3: Реализовать поиск, правила безопасности и подбор мастеров

**Files:**
- Create: `src/lib/assistant/retrieval.ts`
- Create: `src/lib/assistant/rules.ts`
- Test: `tests/assistant-rules.test.ts`
- Test: `tests/assistant-retrieval.test.ts`

**Interfaces:**

```ts
export function normalizeAssistantText(value: string): string;
export function findRelevantContext(message: string, knowledge: KnowledgeSnapshot): string[];
export function findMastersForIntent(intent: 'lashes' | 'brows' | 'lamination' | 'permanent' | 'makeup', knowledge: KnowledgeSnapshot): Master[];
export function getDeterministicReply(message: string, knowledge: KnowledgeSnapshot): AssistantReply | null;
```

- [ ] **Step 1: Write failing retrieval and rules tests**

```ts
it('finds the preparation FAQ from a paraphrased lamination question', () => {
  expect(findRelevantContext('Надо краситься перед ламинированием?', knowledge).join(' ')).toContain('без макияжа');
});

it('returns only confirmed lamination specialists', () => {
  expect(findMastersForIntent('lamination', knowledge).map((master) => master.name)).toEqual(['Ани', 'Дарья', 'Елена']);
});

it('sends pregnancy and cancellation questions to the manager without invented rules', () => {
  expect(getDeterministicReply('Можно ли беременным?', knowledge)?.actions[0].type).toBe('telegram');
  expect(getDeterministicReply('За сколько часов отменить запись?', knowledge)?.answer).toContain('Точные условия отмены');
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- tests/assistant-rules.test.ts tests/assistant-retrieval.test.ts`

Expected: FAIL because retrieval and rules modules are absent.

- [ ] **Step 3: Implement deterministic matching before model routing**

Normalize lower case, `ё/е`, punctuation and repeated spaces. Maintain concise internal synonym maps for lashes, brows, lamination, permanent, makeup, availability, pregnancy, minors, cancellation/transfer/lateness and FAQ preparation/allergy/aftercare/natural-effect wording.

`getDeterministicReply()` must take precedence for: risky health context, minors, `requiresConfirmation`, availability/date-time questions and no-match messages. It returns exact approved answers plus only `telegram` or `booking` actions. `findMastersForIntent()` must inspect confirmed `keyServices` and specialization only.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- tests/assistant-rules.test.ts tests/assistant-retrieval.test.ts`

Expected: PASS for paraphrased FAQ, real prices, specialist filtering, manager fallback and DIKIDI availability action.

## Task 4: Создать server-only provider, сервис и API endpoint

**Files:**
- Modify: `package.json`
- Create: `src/lib/assistant/provider.ts`
- Create: `src/lib/assistant/service.ts`
- Create: `app/api/assistant/route.ts`
- Test: `tests/assistant-service.test.ts`
- Test: `tests/assistant-api.test.ts`

**Interfaces:**

```ts
export type AssistantHistoryItem = { role: 'user' | 'assistant'; content: string };
export type AssistantReply = { answer: string; actions: AssistantAction[]; suggestedQuestions?: string[] };
export interface AssistantProvider { answer(input: { message: string; history: AssistantHistoryItem[]; context: string[] }): Promise<string>; }
export function createAssistantProvider(env: NodeJS.ProcessEnv): AssistantProvider | null;
export async function answerAssistant(message: string, history: AssistantHistoryItem[], provider?: AssistantProvider | null): Promise<AssistantReply>;
```

- [ ] **Step 1: Write failing API tests**

```ts
it('returns Telegram fallback without a configured key', async () => {
  const response = await POST(new Request('http://test/api/assistant', { method: 'POST', body: JSON.stringify({ message: 'Какая у вас оплата?' }) }));
  expect(response.status).toBe(200);
  expect((await response.json()).actions[0]).toMatchObject({ type: 'telegram', href: 'https://t.me/pincetkyshetka' });
});

it('rejects an empty or oversized request', async () => {
  expect((await POST(jsonRequest({ message: '' }))).status).toBe(400);
  expect((await POST(jsonRequest({ message: 'x'.repeat(2001) }))).status).toBe(400);
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- tests/assistant-service.test.ts tests/assistant-api.test.ts`

Expected: FAIL because endpoint and service are absent.

- [ ] **Step 3: Install server dependency and implement provider**

Run: `npm install openai`

Add `import 'server-only'` to the provider module. Use the official SDK Responses API only inside `OpenAIAssistantProvider`, passing `model: process.env.OPENAI_MODEL`, a strict instruction and retrieval context. Set `store: false`. Do not import the provider in client modules.

`createAssistantProvider()` returns `null` if key or model is missing. `answerAssistant()` evaluates deterministic rules first, uses fallback wording and Telegram action when provider is `null`, calls a passed stub provider in tests, and sanitizes all returned output into text plus server-built allowed actions.

`POST` accepts JSON only, limits message to 2,000 characters and history to 8 entries of 1,000 characters, returns JSON, and never serializes environment values.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- tests/assistant-service.test.ts tests/assistant-api.test.ts`

Expected: PASS for no-env fallback, stubbed provider, payload limits, unknown message fallback and no live network.

## Task 5: Добавить плавающий интерфейс и управляемый подбор

**Files:**
- Create: `components/AssistantWidget.tsx`
- Create: `components/AssistantWidget.module.css`
- Modify: `app/page.tsx`
- Test: `tests/assistant-widget.test.tsx`

**Interfaces:**

```ts
type ChatMessage = { id: string; role: 'assistant' | 'user'; text: string; actions?: AssistantAction[] };
export function AssistantWidget({ phone, telegramUrl, maxUrl }: { phone: string; telegramUrl: string; maxUrl: string | null }): JSX.Element;
```

- [ ] **Step 1: Write failing UI tests**

```tsx
it('opens the assistant and exposes the approved first message and quick actions', async () => {
  render(<AssistantWidget phone="+7 (999) 965-17-77" telegramUrl="https://t.me/pincetkyshetka" maxUrl={null} />);
  await user.click(screen.getByRole('button', { name: 'Открыть помощника' }));
  expect(screen.getByRole('dialog')).not.toBeNull();
  expect(screen.getByText('Здравствуйте. Я помогу подобрать процедуру, мастера или отвечу на вопросы о студии.')).not.toBeNull();
  expect(screen.getByRole('button', { name: 'Помочь выбрать услугу' })).not.toBeNull();
  expect(screen.getByRole('button', { name: 'MAX' }).getAttribute('aria-disabled')).toBe('true');
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npm test -- tests/assistant-widget.test.tsx`

Expected: FAIL because widget module is absent.

- [ ] **Step 3: Implement compact accessible widget**

Mount one `AssistantWidget` after `<main>` content in `app/page.tsx`. The component owns page-session-only history in React state, launches from a lower-right round button, uses `role="dialog"`, focuses a close button on opening, restores focus on closing and closes with Escape.

Render the exact greeting and quick actions: «Помочь выбрать услугу», «Цены», «Мастера», «Подготовка», «Как записаться», «Другой вопрос». Make a deterministic picker: choose an intent, show the approved second question/options for lashes or brows, then call the endpoint with a compact intent message. Render actions with normal anchor/button elements only from the typed allow-list. Telegram and `tel:` are live; MAX is a disabled `button` with `aria-disabled="true"` when `maxUrl` is null.

Use `fetch('/api/assistant')`, show «Пишу ответ…» during an in-flight request, and show the exact network error fallback with Telegram action if it rejects. Styles use the existing ivory, bronze and gold values, 20px panel radius and no heavy shadow.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- tests/assistant-widget.test.tsx`

Expected: PASS for open/close/Escape/focus, quick actions, disabled MAX, loading/error and rendering a server-supplied Telegram action.

## Task 6: Document environment setup and harden regression coverage

**Files:**
- Create: `.env.example`
- Modify: `README.md`
- Modify: `.gitignore` only if `.env.local` is not already ignored
- Test: `tests/assistant-security.test.ts`

**Interfaces:**
- Public configuration remains limited to phone and Telegram props; server environment is accessed only from `src/lib/assistant/provider.ts` and the route.

- [ ] **Step 1: Write failing security and configuration tests**

```ts
it('does not reference the API key from client components', () => {
  const clientSources = ['components/AssistantWidget.tsx', 'app/page.tsx'].map(readFile);
  expect(clientSources.join('\n')).not.toContain('OPENAI_API_KEY');
  expect(clientSources.join('\n')).not.toContain('OPENAI_MODEL');
});

it('keeps an env template without a secret value', () => {
  expect(readFile('.env.example')).toBe('OPENAI_API_KEY=\nOPENAI_MODEL=\n');
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npm test -- tests/assistant-security.test.ts`

Expected: FAIL because the template and security guard are absent.

- [ ] **Step 3: Add documentation and env template**

Create exactly two empty entries in `.env.example`. Add an `AI Assistant` README section: local `.env.local` values, Vercel Environment Variables names, model value format as a model identifier accepted by OpenAI (for example, the identifier chosen by the owner), the knowledge file, changing Telegram/MAX, adding confirmed FAQ and adding `requiresConfirmation`. Explicitly state no API key is committed and no live test runs until values are provided.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- tests/assistant-security.test.ts`

Expected: PASS; client modules have no server env references and the template has no secret.

## Task 7: Run end-to-end project verification

**Files:**
- Modify only if a verification result reveals a defect in the preceding tasks.

- [ ] **Step 1: Run all tests**

Run: `npm test`

Expected: every existing and assistant test passes; no external OpenAI request is made.

- [ ] **Step 2: Run static checks**

Run: `npm run lint && npm run typecheck`

Expected: exit code 0 for both.

- [ ] **Step 3: Run production build**

Run: `npm run build`

Expected: build succeeds and includes `/api/assistant` without exposing environment values.

- [ ] **Step 4: Verify fallback runtime manually**

Run: `npm run dev -- --hostname 127.0.0.1 --port 3001`

With no `.env.local`, open the launcher, send any non-deterministic question and verify the unavailable message plus Telegram action. Verify phone link is `tel:`, MAX has no `href`, Escape closes the dialog, and page scroll stays accessible after close.

- [ ] **Step 5: Record handoff facts**

Report the endpoint, all added files, test results and future configuration:

```dotenv
# .env.local and Vercel Environment Variables
OPENAI_API_KEY=your_server_secret
OPENAI_MODEL=your_openai_model_identifier
```

Explain that the first real provider check is a separate task after values exist; it consists of restarting the local server, opening the assistant and asking a known price question.
