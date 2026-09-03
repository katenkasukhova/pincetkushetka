# Структура будущих контент-данных

На этом этапе файлы содержат только пустые коллекции или пустой объект контактов. Это исключает вымышленные значения и не привязывает проект к технологическому стеку.

| Файл | Одна запись в будущем |
| --- | --- |
| `services.json` | `id`, `name`, `description`, `priceFrom`, `bookingUrl`, `image` |
| `promotions.json` | `id`, `title`, `condition`, `benefit`, `validUntil`, `bookingUrl`, `image` |
| `masters.json` | `id`, `name`, `specialization`, `keyServices`, `shortBio`, `photo`, `bookingUrl` |
| `reviews.json` | `id`, `author`, `text`, `source`, `publishedAt` |
| `faq.json` | `id`, `question`, `answer` |
| `contacts.json` | `address`, `landmarkOrMetro`, `workingHours`, `phone`, `telegramUrl`, `maxUrl`, `mapUrl`, `directionsUrl`, `bookingUrl` |

Перед заполнением все фактические значения должны быть утверждены владельцем проекта и сверены с `docs/CONTENT.md`.
