# ARCHITECTURE

Next.js + React + TypeScript. Главная страница — `app/page.tsx`; серверный маршрут — `POST /api/assistant`; UI — `components/`; подтверждённые контентные данные — `src/data/`; логика помощника — `src/lib/assistant/`. Запись передана внешнему DIKIDI, собственной booking-системы нет.

## Расхождение

`docs/ARCHITECTURE.md` описывает ИИ-консультанта как скрытый будущий блок, но текущий `app/page.tsx` безусловно рендерит `AssistantWidget`. Код принят за фактическое текущее состояние; исправлений не выполнялось.
