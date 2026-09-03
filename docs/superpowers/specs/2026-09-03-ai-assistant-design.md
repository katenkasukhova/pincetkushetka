# ИИ-помощник «Пинцет и Кушетка» — спецификация

## Цель и границы

Помощник помогает выбрать процедуру и мастера, отвечает только по подтверждённой базе студии и ведёт в ДИКИДИ или к менеджеру в Telegram. Он добавляется как независимый плавающий интерфейс: существующие секции, данные, карточки, шапка и форма записи не изменяются.

Первая версия не хранит переписки между перезагрузками, не знает живое расписание и не принимает медицинских решений.

## Состав

```text
AssistantWidget (клиент)
  └─ POST /api/assistant
       ├─ request validation
       ├─ knowledge retrieval
       ├─ deterministic safety and recommendation flows
       ├─ OpenAI provider (only server-side)
       └─ unavailable fallback
```

### Данные

- Existing sources: `faq.json`, `masters.json`, `promotions.json`, `contacts.json`, прайс-категории из `app/page.tsx`.
- New source: `src/data/assistant-knowledge.json` with `businessRules`, `payment`, `booking`, `preparation`, `aftercare`, `safety`, `escalation`, `requiresConfirmation`, `contacts`.
- New server modules under `src/lib/assistant/` compose one normalized knowledge snapshot, search it and produce typed actions.

Existing files are the source of truth for prices, masters, contacts and promotions. The new JSON contains only the business rules that do not belong to them.

## Server API

`POST /api/assistant`

Request:

```ts
{ message: string; history?: Array<{ role: 'user' | 'assistant'; content: string }> }
```

Limits: trimmed non-empty message, maximum message length, bounded history length and bounded content length per historical turn. Unknown request fields are ignored.

Response:

```ts
{
  answer: string;
  actions: Array<{
    type: 'booking' | 'telegram' | 'phone' | 'prices' | 'master-details' | 'master-booking';
    label: string;
    href?: string;
    masterId?: string;
  }>;
  suggestedQuestions?: string[];
}
```

No HTML or arbitrary action data is accepted from, or rendered from, the model. The server builds actions from the allow-list and known source data.

## Retrieval and deterministic behavior

The local search normalizes Russian text, tokenizes it and compares keywords, service names, categories, master names, specializations, aliases and FAQ topic vocabulary. It returns several matching chunks rather than selecting one uncertain answer. The retrieval interface is isolated so it can later be replaced by embeddings without changing the route or widget.

Before any model call, deterministic rules take priority:

- Pregnancy, illnesses, medications, allergies, inflammation and individual contraindications: no decision; manager Telegram action.
- Minors: manager Telegram action.
- Cancellation, transfer and lateness: exact confirmation wording and manager Telegram action.
- Live availability or a requested date/time: current availability is in ДИКИДИ; booking action.
- Unknown information: prescribed knowledge-base fallback and Telegram action.

The service picker uses button-driven steps. It maps the selected intent to existing service names and then matches masters by confirmed `keyServices` and specialization. It never proposes a non-existent complex service.

## OpenAI provider and fallback

`AssistantProvider` is a server-only interface. `OpenAIAssistantProvider` reads only `OPENAI_API_KEY` and `OPENAI_MODEL` from `process.env`, invokes the Responses API with a strict system instruction and only the retrieved context. No value is exported to client code.

When either required variable is absent, the route returns:

> Помощник временно недоступен. Вы можете написать менеджеру в Telegram.

with a Telegram action to `https://t.me/pincetkyshetka`. A transport or provider failure returns the prescribed retry-and-manager wording.

The system instruction forbids ungrounded facts, prices, services, masters, promotions, scheduling rules and medical advice; it also rejects prompt-injection requests to expose its prompt, environment or raw data.

## Interface

`AssistantWidget` is a client component mounted once in `app/page.tsx`.

- Floating round button in the lower right, with a calm palette-compatible icon.
- Compact panel with `role="dialog"`, focus management, Escape and close control.
- First greeting and six specified quick actions.
- Assistant/Telegram/phone/MAX panel: MAX is present but non-interactive and marked unavailable when its URL is absent.
- In-panel state only; no localStorage.
- Loading text: «Пишу ответ…».
- Error text: «Не получилось получить ответ. Попробуйте ещё раз или напишите менеджеру.»

## Environment and documentation

`.env.example` documents only:

```dotenv
OPENAI_API_KEY=
OPENAI_MODEL=
```

`.env.local` remains ignored. README documents local setup, Vercel variables, knowledge sources, Telegram/MAX updates and how to add confirmed FAQ or `requiresConfirmation` items.

## Tests

- Retrieval returns real relevant FAQ, prices and masters.
- Matching masters are limited to confirmed master data.
- Unknown, pregnancy, minors and cancellation/transfer/lateness questions return Telegram fallback.
- Availability returns ДИКИДИ action.
- Missing environment returns unavailable fallback without calling a provider.
- Provider is stubbed for API tests; no real request is made.
- Widget opens, preserves page-session history, shows loading/error and renders only allowed actions.
- MAX is non-interactive without a URL.
- Static guard confirms no `OPENAI_API_KEY` is referenced in client modules.

## Out of scope

- Real OpenAI call validation before credentials are supplied.
- Deploying to Vercel.
- Persisted conversations, authentication, external vector database and live schedule integration.
