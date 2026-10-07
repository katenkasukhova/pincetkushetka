# API

`POST /api/assistant` принимает сообщение и ограниченную историю, использует локальный контекст и при наличии server environment variables вызывает внешний provider. Точные контракт и ошибки — `app/api/assistant/route.ts` и `src/lib/assistant/`; иных API не подтверждено.
