# Пост в две колонки + FAQ + About-меню + /book Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Двухколоночная страница поста с sticky-содержанием, FAQ и ссылкой на автора; меню «О нас»; страницы `/about/`, `/about/team/`, `/contact/`, `/book/` (+ `/en/`) с записью через Google Calendar.

**Architecture:** Чистая логика (активный раздел, FAQ JSON-LD, ссылки меню, конфиг записи) — в `lib/*.ts` с vitest; UI — тонкие компоненты на токенах. Shared chrome (`site-header`, меню) правится в `hub/` и зеркалится в `blog/`.

**Tech Stack:** Next 16 static export, React, vitest 4, CSS-модули на токенах.

**Spec:** `docs/superpowers/specs/2026-12-01-post-layout-about-book-design.md` (предыдущий этап: `2026-12-01-blog-shell-and-newsletter-design.md`).

## Global Constraints
- Только токены (`var(--…)`), никаких hex в разметке/CSS (гейт `lint-design.ps1`).
- Shared chrome (`site-header`, `header-nav`/меню, `lib/dictionaries.ts`, `globals.css`, `themes/*`) — правка в обеих копиях (`hub/`, `blog/`), в одном коммите.
- Embed записи: `https://calendar.google.com/calendar/appointments/schedules/AcZssZ3auy4qiUriHFUPy-crroTsoEfs7-upfogZSO-2DovlB7KtQa6_1NItJSiFtYsbvC5Wwh5mjQ2T?gv=true`; fallback-ссылка `https://calendar.app.google/Wsfi92wSAxNBsfccA`. Notion Calendar не используется.
- Никаких выдуманных отзывов/цифр/регалий: отзывы — заглушка; team/about — только факты, уже публичные на сайте.
- Существующие URL постов, RSS, контракт `SubscribeBlock` не меняются. Агент не коммитит от имени делегатов; push — только в feature-ветку, merge через PR.
- Тексты RU+EN всегда парой.

## Review Focus
- Пост без h2 и без FAQ: правая колонка не пустая рамка (скрыта), раскладка не ломается.
- FAQ с пустым массивом/пустыми полями: секция и JSON-LD не выводятся.
- Меню: открывается с клавиатуры (focus-within), по тапу, закрывается по Esc; EN-ссылки идут в `/en/…`.
- `/book/` при пустом `BOOKING_EMBED_URL`: страница не ломается, показывает fallback.
- Узкий экран 320px: нет горизонтального скролла у поста, меню и /book.

---

### Task 1: Логика поста — FAQ в реестре, активный раздел, JSON-LD

**Files:** Modify `blog/lib/posts.ts`, `blog/lib/blog-shell.ts`, `blog/lib/blog-strings.ts`; Test `blog/lib/posts.test.ts`, `blog/lib/blog-shell.test.ts`, `blog/lib/blog-strings.test.ts`.

**Interfaces:**
- Produces: `Post.faq?: {q:string;a:string}[]`, `Localized.faq?`, `ResolvedPost.faq: {q,a}[]` (всегда массив, пустые пары отфильтрованы).
- Produces: `activeSectionId(tops: {id:string; top:number}[], offset: number): string | null` — последний id, у которого `top <= offset`; пусто → null.
- Produces: `buildFaqJsonLd(faq: {q,a}[]): object | null` — `FAQPage` schema.org, null при пустом.
- Produces: `getShellStrings(locale)` дополняется `faqLabel` («Частые вопросы» / «FAQ»), `aboutAuthor.heading` («Об авторе» / «About the author»), `authorPath` (`/about/team/` | `/en/about/team/`).

- [ ] Step 1: Тесты: `localizedPost` отдаёт `faq` (RU и EN, пустые пары отфильтрованы); `activeSectionId` (пусто→null, до первого→null, между, после последнего); `buildFaqJsonLd([])`→null, непустой → `@type: FAQPage`, `mainEntity[i].acceptedAnswer.text`; строки `faqLabel`/`aboutAuthor.heading`/`authorPath` для обеих локалей.
- [ ] Step 2: `npm test` в `blog/` → FAIL (нет функций/полей).
- [ ] Step 3: Реализовать перечисленные интерфейсы в указанных файлах.
- [ ] Step 4: `npm test` → PASS всё.
- [ ] Step 5: Commit `feat(blog): FAQ в реестре, activeSectionId, FAQPage JSON-LD, строки автора`.

### Task 2: Двухколоночный PostLayout + FAQ + автор

**Files:** Modify `blog/components/blog/post-layout.tsx`, `post-toc.tsx`, `author-box.tsx`, `json-ld.tsx`, `blog-shell.module.css`; Create `blog/components/blog/post-faq.tsx`.

**Interfaces:** Consumes Task 1. `PostFaq({faq, label})` → `<section id="faq">` с `<h2>` и `<details>`-аккордеоном; `null` при пустом. `PostToc` получает режим `sticky` и подсветку активного через IntersectionObserver + `activeSectionId`.

- [ ] Step 1: Разметка: grid `minmax(0,680px) 280px` ≥1024px; правая колонка `position: sticky; top: 5rem` с «На странице» и карточкой «Обсудить»; <1024px — одна колонка (содержание сверху, «Обсудить» после тела). Нет h2 → правая колонка скрыта (карточка «Обсудить» остаётся в потоке).
- [ ] Step 2: FAQ рендерится сразу после `children` внутри `#post-body`; FAQPage JSON-LD рядом с Article (только если faq непуст).
- [ ] Step 3: AuthorBox: заголовок `aboutAuthor.heading`, имя — `<a href={authorPath}>`.
- [ ] Step 4: `npm test`, `npm run build` в `blog/` → зелёное; `grep` собранного поста с faq содержит `FAQPage` и `id="faq"`.
- [ ] Step 5: Просмотр на стенде 320/768/1280, светлая/тёмная.
- [ ] Step 6: Commit `feat(blog): пост в две колонки, FAQ-секция, блок автора со ссылкой`.

### Task 3: Черновые FAQ для 3 новейших постов + favicon

**Files:** Modify `blog/lib/posts.ts` (поля `faq`, `en.faq` для трёх новейших постов по `date`), `blog/app/layout.tsx` (`metadata.icons`), Test `blog/lib/posts.test.ts`.

- [ ] Step 1: Тест: у трёх новейших постов `faq.length` 4–5, каждый ответ непуст; у `en` — тот же счёт там, где есть EN. Тест favicon: `metadata.icons` содержит `/icon.svg`.
- [ ] Step 2: FAIL → написать FAQ строго из текста поста (без новых фактов), пометить комментарием `// DRAFT FAQ: на ревью владельца`; добавить `icons: { icon: '/icon.svg' }`.
- [ ] Step 3: `npm test`, `npm run build`; в собранном HTML поста есть `<link rel="icon" href="/icon.svg"`.
- [ ] Step 4: Commit `feat(blog): черновые FAQ у трёх новейших постов + favicon`.

### Task 4: Контент «О нас» и меню — конфиг и тесты (hub)

**Files:** Create `hub/lib/about.ts`, `hub/lib/about.test.ts`; Modify `hub/lib/neolab.ts` (nav-строка `about`).

**Interfaces:** `getAbout(locale): { menu: {about, team:{title,name,role,cta}, company:{title,items:[{label,href}]}, book:{title,note,cta}}, team: {...}, aboutPage: {...}, contact: {...}, book: {...} }`; `BOOKING = { embedUrl, shortUrl }`; `aboutHref(locale, path)` → `/about/team/` или `/en/about/team/`.

- [ ] Step 1: Тесты: RU/EN имеют идентичный набор ключей; все `href` меню начинаются с `/` (RU) и `/en/` (EN) и заканчиваются `/`; `BOOKING.embedUrl` — `https://calendar.google.com/calendar/appointments/schedules/…?gv=true`, `shortUrl` — `https://calendar.app.google/…`; в текстах нет слов «Notion Calendar».
- [ ] Step 2: FAIL → реализовать конфиг (тексты «О нас», «Контакты», «Команда», «Забронировать · бесплатно · 30 минут»; факты только из публичных данных сайта).
- [ ] Step 3: `npm test` в `hub/` → PASS.
- [ ] Step 4: Commit `feat(hub): конфиг About/Team/Contact/Book и BOOKING`.

### Task 5: Меню «О нас» в shared chrome (hub + blog)

**Files:** Create `hub/components/about-menu.tsx`, `blog/components/about-menu.tsx` (зеркало, комментарий `SHARED CHROME`); Modify `hub/components/header-nav.tsx`, `blog/components/site-header.tsx`, `hub/themes/neolab.css` и стили блога/`globals.css` (оба), `blog/lib/…` зеркало `about.ts` (строки меню).

- [ ] Step 1: Тест чистой логики `aboutMenuLinks(locale)` (в `about.ts`): порядок «Команда → Компания(О нас, Контакты) → Забронировать», EN-префикс.
- [ ] Step 2: `AboutMenu`: кнопка «О нас» (`aria-expanded`, `aria-haspopup`), панель открывается по hover/focus-within и тапу, закрывается по Esc и клику вне; левая колонка «Команда» (имя + «Познакомиться →»), правая «Компания», тёмная карточка «Забронировать». Только токены.
- [ ] Step 3: Подключить в `HeaderNav` (hub) и в `SiteHeader` блога (там меню — тот же компонент, локаль из пути).
- [ ] Step 4: `npm test` + `npm run build` в обоих приложениях; `diff` зеркал (кроме импортов) пуст.
- [ ] Step 5: Стенд: hover, Tab, Esc, 320px (на мобильном панель — раскрывающийся список).
- [ ] Step 6: Commit `feat(chrome): меню «О нас» в шапке (hub + blog)`.

### Task 6: Страницы /about/, /about/team/, /contact/ (+ /en/)

**Files:** Create `hub/app/about/page.tsx`, `hub/app/about/team/page.tsx`, `hub/app/contact/page.tsx` и `hub/app/en/…` пары; Modify `hub/app/sitemap.ts`, `hub/lib/routes` (если страница требует правки `_routes.json` — нет, статика).

- [ ] Step 1: Тест sitemap: содержит `/about/`, `/about/team/`, `/contact/`, `/book/` и EN-альтернативы.
- [ ] Step 2: FAIL → страницы по образцу `app/events/page.tsx` (токены, `<main>`, один `h1`), тексты из `getAbout`; `metadata` title/description на обеих локалях; ссылки между RU/EN.
- [ ] Step 3: `npm run build` в `hub/` → страницы в `out/`.
- [ ] Step 4: Commit `feat(hub): страницы about, team, contact (RU+EN)`.

### Task 7: Страница /book/ (+ /en/book/)

**Files:** Create `hub/app/book/page.tsx`, `hub/app/en/book/page.tsx`, `hub/components/booking-embed.tsx`.

- [ ] Step 1: Тест `bookingEmbedState(url)`: пустой → `{kind:'fallback'}`, валидный https calendar.google.com → `{kind:'embed'}`, чужой хост → fallback.
- [ ] Step 2: FAIL → реализовать; `BookingEmbed` — iframe (`title`, `loading="lazy"`, высота 700px, `border: 0`) + кнопка «Открыть в новой вкладке» на `shortUrl`; в fallback — карточка с Telegram.
- [ ] Step 3: Секции страницы: hero+CTA (якорь на запись), «Чего ожидать», отзывы-ЗАГЛУШКА («скоро», без цитат), «Выберите время», «С кем вы говорите» (ссылка на `/about/team/`), нижние CTA.
- [ ] Step 4: `npm test`, `npm run build`; на стенде iframe грузит расписание, 320px без горизонтального скролла.
- [ ] Step 5: Commit `feat(hub): /book/ с записью через Google Calendar`.

### Task 8: Доки и приёмка

**Files:** Modify `blog/README.md`, `AGENTS.md` (абзац про новые страницы/меню), спеки по необходимости.

- [ ] Step 1: Обновить доки; `npm test` в `blog/` и `hub/`, `npm run build`, merge-blog (`scripts/merge-blog.mjs`) → итоговый `out` содержит `/about/team/index.html`, `/book/index.html`, блог-пост с FAQ.
- [ ] Step 2: Ревью всей ветки (свежий контекст), правка Critical/Important, commit `docs: …`. Merge — через PR по слову владельца.
