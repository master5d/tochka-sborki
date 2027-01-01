# mamaev.coach — blog

Блог Александра Мамаева (эссе/лонгриды об AI, практике и агентском инжиниринге) —
**отдельный Next.js App Router апп** (`output: 'export'`, `assetPrefix: '/blog'`).
Служит смысловой мета-обвязкой для всех проектов, не только курса.

Деплоится **не сам по себе**: при сборке его вывод (`out/blog`, `out/ru/blog`,
`out/_next`) вкладывается в вывод лендинга (`hub/out`) скриптом
`scripts/merge-blog.mjs`, и весь сайт едет одним CF Pages проектом
`mamaev-coach-hub`. Поэтому URL — `mamaev.coach/blog/*` (EN) и `/ru/blog/*` (RU)
(модель B). См. `docs/superpowers/specs/2026-06-02-blog-split-design.md`.

## Структура

- **Реестр постов:** `lib/posts.ts` — единственный источник правды (`Post[]` + `getAllPosts`/`getPost`/`formatDate`/`postUrl` + `SITE`).
- **Индекс:** `/blog` (`app/blog/page.tsx` + `components/blog/blog-index.tsx`); это английский; RU — `app/ru/blog/`.
- **Пост:** `/blog/<slug>/` обёрнут в `components/blog/post-layout.tsx` (мастхед + «По теме» + JSON-LD). Тело поста — bespoke-компонент (как `components/prologue/`). Для Markdown из Logos Foundry используй `components/blog/published-markdown-post.tsx`: адаптер сохраняет canonical Markdown, но убирает совпадающий первый заголовок, который уже рендерит `PostLayout`.
- **Манифест для hub:** `app/posts-manifest.json/route.ts` эмитит `out/posts-manifest.json` — лендинг читает его для whole-site sitemap/llms (данные, не импорт исходников). Не мёржится в публичный сайт.
- **Общий chrome** (`app/layout.tsx`, `components/site-header.tsx`, `theme-*`, `lang-suggest-banner`, `lib/dictionaries.ts`, `lib/theme-pref.ts`, `app/globals.css`, `themes/model-kit.css`) — **копии из `hub/`**, помеченные `// SHARED CHROME — mirror of hub/...`. Меняешь шапку/тему — синхронь обе копии.

## Оболочка (индекс и пост, с 2026-12-01)
- **Поля реестра** (`lib/posts.ts`, все необязательные): `category` (`ai|agents|infra|practice|inner`; подписи — `lib/blog-strings.ts`), `takeaways` (3–4 пункта «Главное»; EN — `en.takeaways`), `cover` (путь к обложке; нет — типографская 16:9).
- **Индекс:** `components/blog/blog-index.tsx` (сервер) → `index-grid.tsx` (клиент: фильтр тем, `?topic=`, «Latest» + сетка). Чистая логика — `lib/blog-shell.ts` (+ тесты).
- **Пост:** `post-layout.tsx` — тема, мета, обложка, «Главное», «На странице» (`post-toc.tsx`, ≥2 `h2`), тело в `#post-body`, «Обсудить», `author-box.tsx`, «По теме» (`relatedCards`: явные `related`, затем та же тема). Подписка — `BlogFooter` → `SubscribeBlock`.
- Стили оболочки — `components/blog/blog-shell.module.css` на токенах темы. Общий chrome и `hub/` не трогаются; подписи оболочки живут в `lib/blog-strings.ts`, а не в `lib/dictionaries.ts` (тот — копия hub).

### Две колонки, FAQ, автор, меню «О нас» (с 2026-12-01)
- **Пост ≥1024px** — две колонки (`.postGrid` в `blog-shell.module.css`): текст 680px + липкая колонка «На странице» (подсветка активного раздела, `activeSectionId`) и «Обсудить». Ниже 1024px — одна колонка.
- **FAQ:** `Post.faq?: {q,a}[]` (EN — `en.faq`, RU-вопросы в EN не попадают); секция `post-faq.tsx` стоит внутри `#post-body` (входит в «На странице»), `FAQPage` JSON-LD — `buildFaqJsonLd`. Пусто — ничего не выводится. У трёх новейших постов черновые FAQ (`// DRAFT FAQ`) — владелец ревьюит.
- **Автор:** заголовок «Об авторе / About the author», имя — ссылка на `/about/` (`/ru/about/`), страница живёт в `hub/`.
- **Меню «О нас»:** shared chrome — `components/about-menu.tsx`, `about-menu.module.css`, `lib/about-menu.ts` идентичны копиям в `hub/` (тест `hub/lib/about-menu.test.ts` ловит расхождение). Страницы `/about/`, `/contact/`, `/book/` (+ `/ru/`) — в `hub/` (`lib/about.ts`, `components/about-pages.tsx`).
- **/book/:** запись — Google Calendar appointment schedule в iframe (`BOOKING.embedUrl`, форма `?gv=true`; короткая ссылка `calendar.app.google` отдаёт `X-Frame-Options: SAMEORIGIN` и не встраивается). Notion Calendar не используется: его страница запрещает встраивание. Отзывы — заглушка до наполнения владельцем.
- **Favicon:** `metadata.icons.icon = '/icon.svg'` (файл отдаёт hub после merge-blog).
- **Оглавление:** скроллится только список пунктов (`.postAside .tocList`: `max-height`, тонкий скроллбар в токенах), колонка целиком не скроллится; активный пункт `post-toc.tsx` прокручивает в видимую часть списка.
- **Шрифт портала (с 2026-12-01):** Medeo Sans / Serif / Mono (SIL OFL, npm `medeo-font@1.1.0`), локальные woff2 в `app/fonts/` (копии в `hub/app/fonts/` и `blog/app/fonts/`, лицензия рядом) через `next/font/local`: `--font-medeo-sans` (body), `--font-display` (тот же Medeo Sans, вес 900), `--font-serif`, `--font-medeo-mono` (в `--font-mono`). Geist, Unbounded и PT Serif убраны; гвард — `hub/lib/fonts.test.ts`. Письма (`newsletter/`) на веб-шрифты не переходят: почтовые клиенты их не грузят.

## Письмо из постов (listmonk, с 2026-12-01)
Выпуск = `newsletter/issue.<ru|en>.json` (номер, дата, прехедер, лид-пост, до 3 цифр, 4 «ещё из блога», приписка) + реестр постов. Все slug проверяются по `lib/posts.ts`; для EN у поста обязан быть `en`-блок.
```bash
npm run newsletter:build -- ru              # → newsletter/dist/issue-001.ru.html|.txt (посмотреть в браузере)
npm run newsletter:push -- ru --dry-run     # что будет создано; ничего не отправляется
npm run newsletter:push -- ru               # ЧЕРНОВИК кампании в listmonk (список «Synergify RU»/«Synergify EN»)
```
- Шаблон — `newsletter/build.mjs` (табличный HTML, инлайн-стили, без картинок; светлая база + `prefers-color-scheme`). Ссылки получают `utm_campaign=issue-NNN`.
- Доставка — `newsletter/push.mjs`: ssh на hetzner, креды из `/root/sovern/listmonk.env` читаются на узле, выпуск идёт через stdin. Имена списков и env-файл — `newsletter/config.json`.
- **Запуск кампании — только кнопкой владельца** в админке listmonk (`mail.mamaev.coach/admin`, за CF Access); скрипт кампанию не стартует и не планирует. Тест: в админке «Send test» себе, глазами Gmail/Outlook web.
- Новый выпуск: скопировать `issue.<lang>.json`, поднять `number`, поменять slug и тексты; цифры брать из самих постов.

### Добавить пост
1. Добавить запись в `posts` (`lib/posts.ts`). `draft: true` скрывает из индекса/sitemap/llms/RSS.
2. Создать тело поста и файл статьи `app/ru/blog/<slug>/post.tsx`, обернув в `<PostLayout post={getPost('<slug>')!}>…</PostLayout>` (+ EN под `app/blog/<slug>/`). Пост без EN: `scripts/merge-blog.mjs` сам добавит 302 с `/blog/<slug>/` на русскую страницу.
3. (Опц.) заполнить `tags`/`related` — `related` рендерит блок «По теме».

## Agent-ready слои (блог-овладельческие)
Всё дерёт из `lib/posts.ts`, поэтому не расходится:
- **JSON-LD** `BlogPosting`/`Blog` — `components/blog/json-ld.tsx`.
- **`/blog/rss.xml`** — русская лента (адрес прежний, подписчики не теряются), **`/blog/feed.xml`** — английская. `guid` = адрес первой публикации (`firstUrl`, граница `LANGUAGE_SWAP` в `lib/posts.ts`), иначе читалки показали бы старые посты как новые.
- Whole-site `sitemap.xml` / `llms.txt` / `robots.txt` / `.well-known` живут в `hub/` и читают `posts-manifest.json`.

**Правило:** агент пишет черновик (`draft: true` / PR), человек ревьюит и публикует. Агент не публикует и не удаляет контент сам.

## Разработка
```bash
npm install
npm run dev     # http://localhost:3000 (локально без /blog-префикса в дев-режиме)
npm run build   # static export → out/
npm test        # vitest (lib/posts.test.ts, lib/ai-prompt.test.ts)
```
Полная сборка сайта: собрать blog, затем hub, затем `node ../scripts/merge-blog.mjs` из корня репо.

## Движение (с 2026-12-01)

Токены `--motion-*` — `themes/motion.css` (идентичная копия hub). В блоге двигаются только заголовок поста и блок «Главное» (`.rise`, старт с opacity .35), текст статьи — нет. Переход hub↔blog — cross-document view-transition (`@view-transition`), шапка названа `site-header` и остаётся на месте. Под `prefers-reduced-motion: reduce` — без анимаций.
