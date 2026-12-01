# Blog shell and newsletter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Перестроить оболочку блога mamaev.coach (индекс с фильтром тем и «Latest», страница поста с «Главным», оглавлением, автором, «По теме») и добавить выпуск письма из постов через listmonk (скрипт строит HTML и создаёт ЧЕРНОВИК кампании).

**Architecture:** Новые поля реестра `lib/posts.ts` → чистая логика в `lib/blog-shell.ts` (фильтр, Latest, оглавление) → компоненты `BlogIndex`/`PostLayout` с локальным CSS-модулем. Письмо — `.mjs`-модули в `blog/newsletter/`, импортируют `../lib/posts.ts` напрямую (Node 26 снимает типы), payload в listmonk идёт по ssh через stdin на hetzner.

**Tech Stack:** Next 16 (static export), React 19, TypeScript 6, vitest 4, Node 26 (ESM `.mjs`), listmonk REST API. Новых зависимостей нет.

**Spec:** `docs/superpowers/specs/2026-12-01-blog-shell-and-newsletter-design.md` (раздел «Решения исполнителя» обязателен к прочтению).

## Global Constraints

- Тела постов и роуты `app/blog/<slug>/page.tsx` не менять; оболочка работает вокруг `children`.
- `hub/` и общий chrome (`app/layout.tsx`, `site-header`, `theme-*`, `app/globals.css`, `themes/model-kit.css`) НЕ менять; новые стили — только в `components/blog/blog-shell.module.css` на существующих токенах (`--text-primary`, `--text-secondary`, `--text-accent`, `--border-color`, `--font-mono`, `--font-display`, `--content-max`). Hex-цветов в разметке нет.
- Подписка идёт только через `SUBSCRIBE_URL` (`https://synergify.com/api/subscribe`); контракт `submitSubscribe` и `subscribe-block.test.tsx` не менять.
- URL постов, `/blog/rss.xml`, `posts-manifest.json` (существующие ключи) не менять; только добавлять.
- RU и EN идут вместе: каждая новая подпись — в `lib/dictionaries.ts` для обоих языков.
- Кампания listmonk — только статус `draft`; запуск (Start) кода нет. Секреты не в argv, не в репо, не в выводе.
- Коммиты — по именам файлов (`git add <файл>`), не `-A`. После каждой задачи: `cd blog && npm test`.
- Флаг `draft` у существующих постов в этом плане не меняем; агент ничего не публикует и не удаляет.

## Review Focus

1. Пост без `category`, `takeaways`, `cover` и `related` — страница и карточка рендерятся без пустых блоков (тест `blog-shell`, Task 2).
2. Фильтр темы без совпадений — строка «Нет текстов в этой теме», «Latest» нет (Task 2/3).
3. `?topic=` с неизвестным значением — как «Все» (Task 2).
4. Пост без `h2` — оглавление скрыто, без `id`-коллизий при одинаковых заголовках (Task 2).
5. `issue.*.json` с неизвестным slug, пустым `lead`, EN-выпуском на пост без `en`, чужим `<script>` в строках — сборка падает или экранирует (Task 6).
6. Отказ ssh/listmonk — rc ≠ 0 и строка «ничего не отправлено» (Task 7).

---

### Task 1: Поля реестра, темы и подписи

**Files:**
- Modify: `blog/lib/posts.ts` (тип `Post`, `ResolvedPost`, `localizedPost`, раскладка существующих постов)
- Modify: `blog/lib/dictionaries.ts` (тип `Dictionary.blog`, обе локали)
- Test: `blog/lib/posts.test.ts`

**Interfaces:**
- Produces: `export type Category = 'ai' | 'agents' | 'infra' | 'practice' | 'inner'`; `export const CATEGORIES: readonly Category[]` (в этом порядке); `Post.category?: Category`, `Post.takeaways?: string[]`, `Post.cover?: string`; `Localized.takeaways?: string[]`; `ResolvedPost` получает `category?: Category`, `takeaways: string[]` (всегда массив, пустой если нет; EN берёт `en.takeaways ?? []`), `cover?: string`; `Dictionary.blog` получает `categories: Record<Category, string>`, `allLabel: string`, `latestLabel: string`, `noTopicPosts: string`, `keyTakeaways: string`, `onThisPage: string`, `discussLabel: string`, `discussCta: string`, `aboutAuthor: { name: string; line: string }`.

- [ ] **Step 1: Failing tests** в `posts.test.ts`: `CATEGORIES` равен `['ai','agents','infra','practice','inner']`; `localizedPost(f('a'), 'ru').takeaways` — `[]`, а у поста с `takeaways: ['x']` — `['x']`; EN-пост берёт `en.takeaways`, без них — `[]`; `localizedPost` пробрасывает `category` и `cover`.
- [ ] **Step 2:** `cd blog && npx vitest run lib/posts.test.ts` → FAIL.
- [ ] **Step 3: Implement** поля и `localizedPost` как выше; тексты `dictionaries.ts` RU/EN (категории: ИИ/AI, Агенты/Agents, Инфраструктура/Infrastructure, Практика/Practice, Внутреннее/Inner; остальные строки на ваше усмотрение, кратко).
- [ ] **Step 4:** Расставить `category` существующим постам по смыслу `tags` и первым абзацам (`desops-hub`, `diagram-canvas`, `echo`, `second-brain`, `the-site-itself` и т. д.); `takeaways` добавить только двум-трём постам как образец. В отчёте таблицей перечислить раскладку — её проверяет владелец.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6: Commit** `git add blog/lib/posts.ts blog/lib/posts.test.ts blog/lib/dictionaries.ts` → `feat(blog): поля category/takeaways/cover в реестре и подписи оболочки`.

### Task 2: Чистая логика оболочки

**Files:**
- Create: `blog/lib/blog-shell.ts`
- Test: `blog/lib/blog-shell.test.ts`

**Interfaces:**
- Consumes: `Post`, `Category`, `CATEGORIES` (Task 1).
- Produces:
  - `parseTopic(raw: string | null | undefined): Category | 'all'` — неизвестное → `'all'`.
  - `filterByTopic(posts: Post[], topic: Category | 'all'): Post[]` — порядок сохраняется.
  - `splitLatest(posts: Post[]): { latest: Post | null; rest: Post[] }` — первый элемент и остальные.
  - `availableTopics(posts: Post[]): Category[]` — только темы, у которых есть посты, в порядке `CATEGORIES`.
  - `type TocItem = { id: string; text: string }`; `buildToc(headings: string[]): TocItem[]` — `id` = slug заголовка (кириллица допустима: нижний регистр, пробелы и пунктуация → `-`), дубликаты получают суффикс `-2`, `-3`; пустые заголовки отбрасываются.
  - `relatedCards(post: Post, all: Post[], limit = 3): Post[]` — сначала `post.related`, затем свежие посты с общей категорией; без самого поста, без дубликатов, не больше `limit`.

- [ ] **Step 1: Failing tests** (имена): `parseTopic('nonsense') === 'all'`, `parseTopic('infra') === 'infra'`; `filterByTopic` оставляет только нужную тему и `'all'` всё; `splitLatest([])` → `{latest:null, rest:[]}`; `availableTopics` не включает пустые темы; `buildToc(['Один','Один','Два тут'])` → ids `один`, `один-2`, `два-тут`; `buildToc(['', '  '])` → `[]`; `relatedCards` не включает сам пост и не больше 3.
- [ ] **Step 2:** `npx vitest run lib/blog-shell.test.ts` → FAIL.
- [ ] **Step 3:** Реализовать функции как в Interfaces (чистые, без DOM).
- [ ] **Step 4:** тесты → PASS; `npm test` → PASS.
- [ ] **Step 5: Commit** `git add blog/lib/blog-shell.ts blog/lib/blog-shell.test.ts` → `feat(blog): чистая логика фильтра, Latest, оглавления`.

### Task 3: Индекс (карточки, фильтр, Latest)

**Files:**
- Create: `blog/components/blog/blog-shell.module.css`, `blog/components/blog/post-cover.tsx`, `blog/components/blog/post-card.tsx`, `blog/components/blog/topic-filter.tsx`
- Modify: `blog/components/blog/blog-index.tsx`

**Interfaces:**
- Consumes: `localizedPost`, `ResolvedPost`, `parseTopic`, `filterByTopic`, `splitLatest`, `availableTopics`.
- Produces: `PostCover({ title: string; category?: Category; cover?: string; label?: string }): JSX` (картинка 16:9 при `cover`, иначе типографская: градиент из токенов + название темы + заголовок, `aria-hidden` для декоративной части); `PostCard({ post: Post; locale: Locale; featured?: boolean }): JSX` (ссылка на пост; поля — обложка, тема, дата, заголовок, описание, время чтения); `TopicFilter({ topics: Category[]; value: Category | 'all'; onChange(v): void; locale: Locale })` (кнопки-pill, `aria-pressed`).

- [ ] **Step 1:** Перенести `BlogIndex` в клиентский компонент (`'use client'`), состояние `topic`; при монтировании читать `new URLSearchParams(location.search).get('topic')` через `parseTopic`; при выборе — `history.replaceState` с `?topic=<v>` (для `all` — без параметра). Рендер: шапка (`d.blog.indexHeading`, подзаголовок строкой в словаре), `TopicFilter`, «Latest» (`PostCard featured`, подпись `d.blog.latestLabel`), сетка 3/2/1 колонки (CSS-модуль), пустой результат — `d.blog.noTopicPosts`, внизу `BlogFooter` как сейчас. `BlogLd`, ссылку на граф знаний и ссылку «назад на сайт» сохранить.
- [ ] **Step 2:** Стили только на токенах, брейкпоинты 768/1100; карточки фокусируемы (видимый `:focus-visible`), контраст не хуже текущего.
- [ ] **Step 3:** `npm run build` в `blog/` → успех; `npm test` → PASS.
- [ ] **Step 4:** Поднять `npm run dev`, снять индекс RU и EN в светлой и тёмной теме на 320/768/1280px (playwright headless, `channel=chrome`); положить снимки в `blog/design/notes/shell-index-*.png` (не в корень!). Проверить фильтр кликом.
- [ ] **Step 5: Commit** по именам → `feat(blog): индекс с фильтром тем, Latest и сеткой карточек`.

### Task 4: Страница поста

**Files:**
- Create: `blog/components/blog/post-toc.tsx`, `blog/components/blog/author-box.tsx`
- Modify: `blog/components/blog/post-layout.tsx`, `blog/components/blog/subscribe-block.tsx` (только вёрстка), `blog/components/blog/blog-shell.module.css`

**Interfaces:**
- Consumes: `buildToc`, `relatedCards`, `PostCover`, `PostCard`, `ResolvedPost.takeaways`.
- Produces: `PostToc({ containerId: string; label: string })` — после монтирования собирает `h2` внутри элемента `containerId`, проставляет им `id` (по `buildToc`), рисует список якорей; нет `h2` → `null`; `AuthorBox({ locale: Locale })` — имя, строка, ссылки на Telegram и курс из `SOCIALS` / `d.blog.courseUrl`.

- [ ] **Step 1:** `PostLayout` порядок: назад-ссылка → тема → H1 → мета (`дата · автор · время чтения`) → `PostCover` → блок «Главное» (если `takeaways.length`) → `PostToc` → `<div id="post-body">{children}</div>` → `ReadWithAI` → «Обсудить» (карточка со ссылкой на Telegram) → `AuthorBox` → «По теме» через `relatedCards` как `PostCard` (скрыт при 0) → назад-ссылка → `BlogFooter` (в нём уже стоит `SubscribeBlock`, второй не добавлять) → dock и selection-ask как сейчас. `BlogPostingLd` остаётся.
- [ ] **Step 2:** `SubscribeBlock`: только внешний вид (карточка с рамкой и заголовком), логику и тексты `done/already/error` не менять; `subscribe-block.test.tsx` обязан пройти без правок.
- [ ] **Step 3:** `npm run build`, `npm test` → PASS.
- [ ] **Step 4:** Снять два поста (с `takeaways` и без, с `h2` и без) RU/EN на 320/1280px; убедиться, что у поста без `takeaways` нет пустого блока, а EN-страница не ломается.
- [ ] **Step 5: Commit** по именам → `feat(blog): новая оболочка поста: Главное, оглавление, автор, По теме`.

### Task 5: Обвязка реестра и документы

**Files:**
- Modify: `blog/app/posts-manifest.json/route.ts`, `blog/components/blog/json-ld.tsx` (при необходимости `articleSection`), `blog/README.md`, `blog/DESIGN.md`, `blog/scripts/templates.mjs` (+ `templates.test.mjs`: registry-stub печатает новые необязательные поля), `AGENTS.md` (абзац про `blog/` в корне репо)

- [ ] **Step 1: Failing test** в `templates.test.mjs`: `registryStub(...)` содержит строки `category:` и `takeaways:` как закомментированные подсказки.
- [ ] **Step 2:** Реализовать; в манифест добавить `category` (необязательное), в JSON-LD — `articleSection` только при наличии категории; существующие ключи не менять.
- [ ] **Step 3:** README блога — раздел «Оболочка» (поля реестра, фильтр, оглавление) и «Письмо» (команды Task 7); `DESIGN.md` — строка в «Решения» (дата 2026-12-01); `AGENTS.md` — одна фраза про новые поля и каталог `blog/newsletter/`.
- [ ] **Step 4:** `npm test`, `npm run build` → PASS; `out/posts-manifest.json` существует и содержит прежние ключи.
- [ ] **Step 5: Commit** по именам → `feat(blog): category в манифесте и JSON-LD, доки оболочки`.

### Task 6: Сборка письма

**Files:**
- Create: `blog/newsletter/issue.ru.json`, `blog/newsletter/issue.en.json` (выпуск 001 на текущих постах, цифры берите из реальных постов, не выдумывайте), `blog/newsletter/build.mjs`
- Test: `blog/newsletter/build.test.mjs`

**Interfaces:**
- Consumes: `posts`, `getPost`, `localizedPost`, `SITE` из `../lib/posts.ts`.
- Produces: `validateIssue(issue: unknown, lang: 'ru'|'en'): Issue` — бросает `Error` с понятным текстом при: неизвестном `lead`/`more[]` slug, пустом `lead`, `more.length !== 4`, `numbers.length > 3`, посте без EN при `lang === 'en'`, `draft: true` посте; `buildIssue(issue: Issue, now?: Date): { subject: string; html: string; text: string }`; `Issue = { number: number; date: string; lang: 'ru'|'en'; preheader: string; lead: string; leadNote?: string; numbers: {value: string; label: string}[]; more: string[]; signoff: string }`.
- Поведение `buildIssue`: HTML — таблицы, инлайн-стили, ширина 600, 7 блоков (прехедер скрытым блоком, шапка с «Выпуск N · дата», лид с кнопкой, «По цифрам», «Ещё из блога» 01–04, приписка, футер с `{{ UnsubscribeURL }}` и ссылками); все внешние значения экранируются; все ссылки на `postUrl(...)` с `?utm_source=newsletter&utm_medium=email&utm_campaign=issue-NNN` (NNN — три цифры); нет `<img>`, `<script>`, `<link>`; цвета — нейтральные константы внутри `build.mjs` (шаблон письма — отдельный мир, токенов CSS там нет) и `@media (prefers-color-scheme: dark)` улучшение. `text` содержит те же ссылки.

- [ ] **Step 1: Failing tests** (имена): неизвестный slug → бросает с именем slug; `lead: ''` → бросает; EN-выпуск на пост без `en` → бросает; `more.length === 3` → бросает; HTML содержит `{{ UnsubscribeURL }}`, номер выпуска, ссылку с `utm_campaign=issue-001`; `<script>alert(1)</script>` в `signoff` попадает экранированным; в HTML нет `<img`; ссылки из `text` присутствуют и в `html`.
- [ ] **Step 2:** `npx vitest run newsletter/build.test.mjs` → FAIL (убедиться, что vitest подхватывает `newsletter/**/*.test.mjs`; при необходимости добавить `vitest.config.ts` с `include` на `lib/**`, `components/**`, `scripts/**`, `newsletter/**` — скопировать текущий состав из того, что vitest сейчас находит).
- [ ] **Step 3:** Реализовать `build.mjs`; CLI `node newsletter/build.mjs <ru|en> --out <каталог>` пишет `issue-NNN.<lang>.html` и `.txt` в UTF-8 без BOM; по умолчанию каталог — `blog/newsletter/dist/` (добавить в `.gitignore`).
- [ ] **Step 4:** Тесты → PASS; открыть собранный HTML через playwright и снять скриншот (светлая и тёмная схемы) в `blog/design/notes/newsletter-001-*.png`.
- [ ] **Step 5: Commit** по именам → `feat(blog): сборка письма из реестра (ru/en)`.

### Task 7: Черновик кампании в listmonk

**Files:**
- Create: `blog/newsletter/config.json`, `blog/newsletter/push.mjs`
- Test: `blog/newsletter/push.test.mjs`
- Modify: `blog/package.json` (скрипты `newsletter:build`, `newsletter:push`)

**Interfaces:**
- Consumes: `buildIssue`, `validateIssue` (Task 6).
- Produces: `createDraft({ lang, issue, run }: { lang: 'ru'|'en'; issue: Issue; run: (script: string, stdin: string) => Promise<{ code: number; stdout: string; stderr: string }> }): Promise<{ campaignId: number }>` — `run` исполняет shell-сниппет на узле (в проде это `ssh hetzner sh -s` со сниппетом и payload через stdin; в тестах — заглушка); `config.json` = `{ "host": "hetzner", "lists": { "ru": "<имя списка>", "en": "<имя списка>" }, "envFile": "<путь на узле, как в reference_listmonk_api_from_the_node>", "fromName": "..." }` — имена списков и путь env-файла взять из памяти `reference_listmonk_api_from_the_node` и `GET /api/lists` (одним чтением); значений кредов в файле нет.
- Поведение: узел читает кредиты из env-файла внутри сниппета (`LISTMONK_API_USER`/`LISTMONK_API_TOKEN`), ищет ID списка по имени, создаёт кампанию `POST /api/campaigns` с `content_type: "html"`, `body: <html>`, `altbody: <text>`, `subject`, `lists: [id]`, `type: "regular"`, без `send_at` и без вызова статуса `running`. В stdout сниппета — одна строка-сигнал `CAMPAIGN_DRAFT_ID=<n>` (rc ssh НЕ считать сигналом, AGENTS NAUTILUS); нет сигнала — ошибка.

- [ ] **Step 1: Failing tests** с заглушкой `run`: успех (stdout `CAMPAIGN_DRAFT_ID=42`) → `{campaignId: 42}`; stdout без сигнала при `code: 0` → бросает и сообщение содержит «ничего не отправлено»; `code: 255` → бросает; в `script` и `stdin` нет подстроки `LISTMONK_API_TOKEN=` со значением и нет слов `running`/`start`; payload (html) уходит в `stdin`, а не в `script`.
- [ ] **Step 2:** `npx vitest run newsletter/push.test.mjs` → FAIL.
- [ ] **Step 3:** Реализовать `createDraft` и CLI `node newsletter/push.mjs <ru|en> --issue newsletter/issue.<lang>.json [--dry-run]`; `--dry-run` печатает, что было бы создано (тема, список, размер), и ничего не отправляет. Любая ошибка — rc 1 и строка «ничего не отправлено».
- [ ] **Step 4:** Тесты → PASS; `npm test` целиком → PASS.
- [ ] **Step 5:** Живая проверка РУ: `node newsletter/push.mjs ru --issue newsletter/issue.ru.json --dry-run`, затем без `--dry-run` — создать черновик; в отчёте дать `campaignId` и напомнить владельцу, что запуск делает он (админка за CF Access с PIN владельца, из агента не открывается).
- [ ] **Step 6: Commit** по именам → `feat(blog): черновик кампании listmonk из выпуска`.

### Task 8: Финальная проверка

- [ ] `cd blog && npm test` → все зелёные; `npm run build` → успех; `git -C . status` чист по именам файлов плана.
- [ ] Из корня репо: сборка blog → hub → `node scripts/merge-blog.mjs`; в `hub/out/blog/index.html` есть новая оболочка, `hub/out/blog/rss.xml` и `posts-manifest.json` на месте.
- [ ] Lint дизайна из NAUTILUS (`lint-design`, `test-identity.ps1`) по правилам `AGENTS.md` репо; красное — чинить, не обходить.
- [ ] В отчёте владельцу: раскладка тем по постам (Task 1), снимки индекса/поста/письма, `campaignId` черновика, список «не проверено» (Gmail/Outlook web вручную — делает владелец тестовой отправкой из listmonk).
