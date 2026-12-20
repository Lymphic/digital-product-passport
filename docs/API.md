# Контракт API

Фронтенд отправляет два запроса к бэкенду. Базовый адрес и пути настраиваются переменными окружения:

```bash
NEXT_PUBLIC_DATA_MODE=api
NEXT_PUBLIC_API_URL=https://api.example.ru
NEXT_PUBLIC_API_PASSPORT_PATH=/api/passport
NEXT_PUBLIC_API_AI_PATH=/api/passport/{id}/ai-conclusion
```

Запросы идут без авторизации и с `credentials: omit`. Для ответов нужен CORS.

## Создание паспорта

```http
POST /api/passport
Content-Type: application/json
Accept: application/json
```

Тело запроса:

```json
{
  "repositoryUrl": "https://github.com/acme/product",
  "branch": "main"
}
```

Поле `branch` передаётся, только если пользователь вставил ссылку вида `https://github.com/acme/product/tree/main`.

Ответ может быть сразу объектом паспорта или быть обёрнут в `data`, `passport` или `result`.

Минимальный пример:

```json
{
  "id": "acme-product-1-2-0",
  "schemaVersion": "1.0",
  "product": {
    "name": "Продукт",
    "tagline": "Краткое описание продукта",
    "version": "1.2.0",
    "build": "2026.12.14",
    "owner": "ООО «Пример»",
    "license": "Проприетарная",
    "repositoryUrl": "https://github.com/acme/product",
    "branch": "main",
    "commit": "8c1f4d2",
    "environment": "On-premise",
    "updatedAt": "2026-12-19T11:20:00.000Z"
  },
  "overview": {
    "completeness": 86
  },
  "ai": {
    "preview": "Краткий вывод по паспорту.",
    "highlights": [
      "Первое наблюдение",
      "Второе наблюдение"
    ],
    "generatedAt": "2026-12-19T11:24:00.000Z"
  },
  "sections": [
    {
      "id": "identification",
      "summary": "Наименование, версия и правообладатель.",
      "completeness": 94,
      "fields": [
        {
          "id": "owner",
          "label": "Правообладатель",
          "value": "ООО «Пример»",
          "source": {
            "label": "README.md",
            "type": "docs",
            "path": "README.md"
          },
          "aiGenerated": false,
          "verified": true
        },
        {
          "id": "purpose",
          "label": "Назначение",
          "value": "Автоматизация расчётов.",
          "source": {
            "label": "README.md",
            "type": "docs"
          },
          "aiGenerated": true,
          "verified": false
        }
      ]
    }
  ],
  "generatedAt": "2026-12-19T11:24:00.000Z"
}
```

Полный пример ответа лежит в [public/demo/passport.json](../public/demo/passport.json). Его можно использовать как эталон при разработке бэкенда.

### Разделы

Приложение всегда показывает шесть канонических разделов в фиксированном порядке. Раздел из ответа сопоставляется по `id`, `key`, `slug`, `code` или названию.

| `id` | Название в интерфейсе | Синонимы идентификатора |
| --- | --- | --- |
| `identification` | Идентификация | `identity`, `ident`, `общие сведения` |
| `technical` | Технические сведения | `tech`, `technology`, `технические` |
| `operations` | Эксплуатационные сведения | `operation`, `ops`, `эксплуатация` |
| `legal` | Правовые сведения | `law`, `license`, `правовые` |
| `documentation` | Документационные сведения | `docs`, `documents`, `документация` |
| `development` | Процессы разработки | `dev`, `processes`, `development-processes` |

`sections` можно передать массивом или объектом, где ключ является идентификатором раздела. Если в ответе есть нестандартный раздел с полями, он будет показан дополнительной карточкой после шести основных.

### Поля раздела

`fields` можно передать массивом или объектом.

```json
{
  "fields": {
    "stack": {
      "label": "Стек",
      "value": ["TypeScript", "Python", "PostgreSQL"],
      "source": {
        "label": "package.json",
        "type": "file"
      }
    }
  }
}
```

Поддерживаемые свойства поля:

| Свойство | Назначение |
| --- | --- |
| `id` | Стабильный идентификатор поля |
| `label` | Подпись. Если не передана, берётся из ключа |
| `value` | Значение. Массив, объект, число и логическое значение приводятся к читаемому виду |
| `href` или `url` | Ссылка, если значение нужно сделать кликабельным |
| `hint` | Пояснение под значением |
| `source` | Строка или объект с `label`, `type`, `path`, `url`, `commit`, `date` |
| `aiGenerated` | Значение заполнено автоматически |
| `verified` | Значение подтверждено человеком |

Если `aiGenerated` не передан, но `source.type` равен `ai`, значение считается автоматически заполненным. Автоматически заполненное поле без `verified: true` попадает в счётчик «На проверке».

Типы источников: `repo`, `file`, `sbom`, `scanner`, `docs`, `ci`, `ai`, `manual`, `registry`, `other`.

### Полнота и статус

- `completeness` раздела и `overview.completeness` принимают число от 0 до 100, число от 0 до 1 или строку вида `86%`.
- Если полнота раздела не передана, она считается по доле заполненных полей.
- Если общая полнота не передана, берётся среднее по разделам.
- Без явного `product.status` статус определяется по полноте: от 85% это «Готов к передаче», от 60% это «Требует доработки», ниже «Черновик».

### Названия полей продукта

Вложенный объект `product` необязателен. Поля можно передать в корне ответа. Допустимые варианты имён:

| Поле | Варианты |
| --- | --- |
| Название | `name`, `productName`, `title` |
| Описание | `tagline`, `description`, `summary` |
| Версия | `version`, `release` |
| Сборка | `build`, `buildNumber` |
| Правообладатель | `owner`, `vendor`, `rightsHolder` |
| Лицензия | `license`, `licenseName` |
| Репозиторий | `repositoryUrl`, `repository`, `repo`, `githubUrl` |
| Ветка | `branch`, `defaultBranch` |
| Коммит | `commit`, `commitSha`, `sha` |
| Среда поставки | `environment`, `delivery` |
| Дата обновления | `updatedAt`, `lastUpdated` |

Если репозиторий не передан в ответе, используется ссылка из запроса. Если название продукта отсутствует, показывается «Программный продукт».

## Получение полного текста заключения

```http
GET /api/passport/{id}/ai-conclusion
Accept: application/json
```

`{id}` означает значение `id` из ответа паспорта. Если бэкенд не вернул `id`, приложение формирует его из названия и версии продукта. Для стабильного маршрута лучше всегда возвращать `id`.

Ответ может содержать готовые блоки:

```json
{
  "title": "Обзор готовности продукта к передаче",
  "generatedAt": "2026-12-19T11:24:00.000Z",
  "model": "Локальная модель",
  "blocks": [
    { "type": "paragraph", "text": "Вводный абзац." },
    { "type": "heading", "text": "Общая оценка" },
    { "type": "paragraph", "text": "Текст раздела." },
    { "type": "list", "items": ["Первый пункт", "Второй пункт"] },
    { "type": "callout", "text": "Важное замечание." }
  ],
  "sources": [
    { "label": "README.md", "type": "docs" }
  ]
}
```

Или обычный текст в поле `content`, `text`, `fullText` или `markdown`:

```json
{
  "title": "Заключение",
  "content": "## Общая оценка\n\nТекст вывода.\n\n- Первый пункт\n- Второй пункт\n\n> Важное замечание"
}
```

Поддерживаемые типы блоков: `heading`, `paragraph`, `list`, `callout`. Для списка используйте `items`, для остальных блоков `text`. Ответ можно обернуть в `data`, `conclusion`, `aiConclusion`, `ai` или `result`.

Если полный текст ещё не загружен, экспорт PDF сам запрашивает этот маршрут. При ошибке заключения PDF всё равно формируется из краткого вывода и разделов паспорта.

## Ошибки

Сервер может вернуть ошибку в одном из форматов:

```json
{
  "message": "Сервис сбора временно недоступен."
}
```

Также поддерживаются поля `detail`, `error`, `title` и вложенный `error.message`.

Приложение обрабатывает:

- сетевую ошибку и недоступный адрес;
- таймаут 30 секунд;
- коды 401, 403, 404, 413, 429 и 5xx;
- ответ не в формате JSON;
- ответ без текста заключения.

При ошибке обновления уже открытый паспорт остаётся на экране. Пользователь видит сообщение и может повторить запрос.

## CORS

Для сайта на GitHub Pages бэкенд должен разрешить origin опубликованной страницы:

```http
Access-Control-Allow-Origin: https://username.github.io
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Accept
```

Если используется собственный домен, укажите его origin. Для локальной разработки достаточно разрешить `http://localhost:3000` или временно `*` для публичного демо-стенда.

Предварительный запрос `OPTIONS` должен возвращать 204 без тела.

## Проверка через curl

```bash
curl -X POST http://localhost:4010/api/passport \
  -H "Content-Type: application/json" \
  -d '{"repositoryUrl":"https://github.com/acme/product"}'
```

```bash
curl http://localhost:4010/api/passport/acme-product-1-2-0/ai-conclusion
```

## Где менять интеграцию

- `lib/api.ts`: адреса, методы, заголовки, таймауты, разбор ошибок.
- `lib/normalize.ts`: сопоставление полей и разделов ответа с моделью интерфейса.
- `lib/types.ts`: типы паспорта, раздела, поля и заключения.
- `components/PassportWorkspace.tsx`: сценарии загрузки, повтора, модального окна и PDF.

Если фактический контракт бэкенда отличается от описанного, достаточно адаптировать ответ в `lib/normalize.ts` или изменить имена маршрутов в переменных окружения.
