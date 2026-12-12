# AGENTS.md — mc_hub

Монорепо личного контура `mamaev.coach`: лендинг `hub/`, блог `blog/` (отдельный Next-апп,
мёрж в `hub/out`), B2B-оффер живёт на `/colab/` в hub, сабдомен `mentor.mamaev.coach` припаркован (редирект, `redirects/mentor/`); деплой — CI на CF Pages по `git push main`.
Курс, академия и Worker API переехали в `lms-engine`. Общий контракт всех агентов —
`C:\telo\AGENTS.md` (HARD RULES там, здесь не дублируются).

Полный проектный контекст (структура, дизайн-контур, скаффолд поста) живёт в этом `AGENTS.md`.
Шпаргалка лаборатории — `NAUTILUS/docs/cheatsheets/61-mc-hub.md`.

## Project Context

## Монорепо (mc_hub)
Корень репо — `mc_hub`: личный контур `mamaev.coach`. Лендинг (`hub/`), блог (`blog/` — отдельный апп) — соседи в корне (B2B `mentor/` упразднён 2026-12-02, его оффер — `/colab/`); `feedback/`, `docs/` (superpowers specs/plans) и `skills/` — repo-wide, в корне.

> **Курс «Точка Сборки» (`LMS/`), академия (`academy/`), зонтик `synergify/` и CF Worker API (`workers/`) здесь больше НЕ живут** — переехали в репо lms-engine (`C:\telo\🚀-lms-engine`, GitHub `master5d/synergify-platform`; cutover 2026-08-06). Всё про курс/академию/worker — в его CLAUDE.md/README.
> Агентский канон курса, RPG, scaffold, гвардов контента и Gemini-Notebook перенесён в `lms-engine/CLAUDE.md` (2026-10-04).

## Сайты (domain split 2026-07-30: учебное → synergify.com (lms-engine), личное → mamaev.coach (этот репо))
- **`hub/`** → `mamaev.coach` — личный лендинг + **whole-site agent-ready слои** всего домена: llms.txt (×2), /.well-known/agent-description.md, sitemap.xml, robots.txt. Читают `blog/out/posts-manifest.json` через `hub/lib/site.ts` (данные, не импорт). Проект `mamaev-coach-hub`. **Events-поверхность** (slice 1, fb_8d2e32ceff62): `/events/` индекс + `/events/[slug]/` лендинг (×ru/en, `generateStaticParams`), данные config-driven в `hub/lib/events.ts` (`EVENTS` keyed bilingual, `getEvent`/`listEvents` — **НЕ MDX**, hub без MDX), порт `hub/components/capture-form.tsx` (relative POST `/api/leads/capture`), `capture`-блок в `hub/lib/dictionaries.ts`. Сид `retreat-inner-evolution`. Authenticity: даты прозой, без countdown/scarcity/глянца. Эпик-остаток (платный ticketing/расписание-схема/multi-umbrella/admin) — позже. **Visual refresh (fb_fb9fc1f8):** gradient-токены `--accent-gradient`/`--hero-glow` в `hub/themes/model-kit.css` (ОБЕ темы) + честные `heroBadges` (non-vanity) в `hub/lib/dictionaries.ts` → hero-glow (`aria-hidden`, за текстом z-index) + gradient-eyebrow (только hero) + badge-ряд + per-card gradient-fade в `home-page.tsx`; бан-лист (без countdown/vanity/press/testimonials/pricing).
- **Главная hub = пол + обложки** (спек `docs/superpowers/specs/2026-09-11-site-covers-floor-ab.md`, прод с 2026-09-12): на `/` и `/en/` **пол** (прежняя `home-page.tsx`); квест-обложка `trend-adweek-2026-09` (`QuestHome`) собрана на `/cover/<id>/` — noindex, без ссылок, без переключателя у посетителя. Что отдать на `/` решает Pages Function `hub/functions/_middleware.ts` по KV `SITE_COVER` (прод `mc-site-cover`, превью `mc-site-cover-preview`, привязки в `hub/wrangler.toml`): `{active}` или A/B-доля с cookie `mc_variant`, любой сбой → пол, заголовок `x-mc-cover`. **Смена/откат — только `hub/scripts/cover.ps1` и только по команде владельца** (`-Env production -ConfirmProduction`). До утверждения финала — только превью. Обложка — авторский синтез по тренду, не клон: ручные решения `quest.css` не выносить и не «подгонять» под JSON тренда. Функции попадают в деплой только из `hub/` (CI так и работает). Гварды обложки: `quest-pixels.mjs` (растяжение по оси ≤0.005 жёстко; апскейл ≤1.75× и видимая доля ≥0.78 на desktop — пороги приняты владельцем), `quest-framing.mjs` (персонажи целиком и не под текстом, 901–1920); ждущие 2K кадры — `hub/lib/quest/awaiting-2k.json`. ⚠ `10429` в CI деплоя может значить мёртвый токен: сперва дата секрета `gh secret list` (2026-09-11: секрет пережил ротацию и 5 деплоев упали).
- **Сайт = self-directed neolab (слово владельца 2026-11-30).** Пол главной — `components/neolab/neolab-home.tsx` (контент `hub/lib/neolab.ts`, стиль `hub/themes/neolab.css`, шапка `components/header-nav.tsx`); указатель `/projects/` (+/en) и wiki проектов `/projects/<slug>/`. **Wiki Vibe-Street — только публичная редакция** (`hub/lib/projects/vibe-street.ts`): репо vibe-street приватный (суммы, позиции, мандаты, memo совета) — их на сайте нет, заслон `lib/projects/vibe-street.test.ts`. Реестр механизмов обновлять `node hub/scripts/sync-vibe-registry.mjs <vibe-street>/docs/mechanisms.jsonl` (копирует только поля методики, приватное — отказ). Цифры полевого журнала на главной сверяются тестом с реестром. **Строки реестра на странице — пересказ простыми словами** (`hub/lib/projects/vibe-street.registry.plain.ts`, RU/EN, имя идеи + причина вердикта; сырой JSON — скоропись исследователей и на сайт не идёт): новая строка из sync без пересказа валит тест.
- **`blog/`** → `mamaev.coach/blog/*` + `/en/blog/*` — **отдельный** Next-апп (реестр `blog/lib/posts.ts`, JSON-LD, `/blog/rss.xml`, OG, «read with AI»). Модель B: `assetPrefix:'/blog'`, при деплое его вывод мёржится в `hub/out` (`scripts/merge-blog.mjs`) → один CF-проект `mamaev-coach-hub`. Общий chrome — копии из hub с маркерами `// SHARED CHROME`. Деплоит job `deploy-hub` (build blog → build hub → merge). **Knowledge-graph:** `/blog/graph` (+/en) viz `components/blog/post-graph.tsx` ← pure `lib/graph.ts buildGraph` (nodes=entries, edges=`related[]`, цвет по `tags[0]`). **Phase B (fb_2367bdbf2304):** `Post.kind?:'note'|'post'` (опц., дефолт post) — `getAllPosts` essays-only (индекс/RSS/manifest чистые), новый `getGraphEntries` posts+notes (граф); note-узлы меньше (r6); движок ТЁМНЫЙ (0 заметок, контент владельца). **Аналитика блога:** PostHog cookieless (`lib/analytics.ts`) + Яндекс Метрика 113342606 (`lib/metrika.ts`, 2026-10-02, вебвизор выкл) — обе dark-ship по repo variables `NEXT_PUBLIC_POSTHOG_KEY`/`NEXT_PUBLIC_YM_ID`; Метрика считает первую страницу сама при init (`defer` игнорирует), ручной hit — только на client-навигацию; проверять тег чистым Chromium, не Camoufox. **Оболочка (2026-12-01):** `Post.category|takeaways|cover` (опц.), индекс = фильтр тем + «Latest» + сетка (`index-grid.tsx`, логика `lib/blog-shell.ts`), пост = «Главное»/оглавление/автор/«По теме»; подписи — `lib/blog-strings.ts` (не `dictionaries.ts` — тот копия hub). Письмо из постов — `blog/newsletter/` (listmonk, только черновик). **Две колонки/FAQ/меню «О нас» (2026-12-01):** пост ≥1024px — липкое «На странице»; `Post.faq` (+`en.faq`) → секция + FAQPage JSON-LD; меню «О нас» = shared chrome (`about-menu.*` идентичны в `hub/` и `blog/`, тест-зеркало `hub/lib/about-menu.test.ts`); страницы `/about/`, `/about/team/`, `/contact/`, `/book/` (+/en/) — в `hub/` (`lib/about.ts`); запись — Google Calendar iframe (`BOOKING.embedUrl`, Notion не встраивается), отзывы на /book/ — заглушка. **neolab/контакты/шрифт (2026-12-01):** `/about/` рендерится из `hub/lib/neolab.ts` (hero, поля, принципы, полевой журнал, проекты, оператор); `/contact/` по разметке eightx (книга-блок, форма без бэкенда → mailto-черновик `lib/contact-mailto.ts`, шаги «Чего ожидать»); шрифт портала — Medeo (OFL) локально в `hub/app/fonts` и `blog/app/fonts`, гвард `hub/lib/fonts.test.ts`; оглавление поста скроллит только список пунктов. **Меню и Intent (2026-12-01):** верхнее меню hub = `navItems()` в `lib/neolab.ts` (Лаба=главная первой, Efforts вместо «Проекты», Intent, События, Блог; «О нас» — последним); `/intent/` (+/en) — публичный пересказ внутреннего INTENT.md (`lib/intent.ts`, приватное опущено, заслон `intent.test.ts`); три кнопки темы заменены одной (`lib/theme-cycle.ts` — идентичные копии в hub/ и blog/, цикл светлая → тёмная → системная). **Метка «подготовлено с ИИ» (2026-12-02):** `Post.aiAssisted?: boolean` в реестре — значение берётся из LF (`GET /api/published/<slug>` → `aiAssisted`); `true` → строка раскрытия в шапке поста (`components/blog/post-layout.tsx`, подписи `aiAssistedLabel` в `lib/blog-strings.ts`); флаг по умолчанию не ставится — решение владельца по каждому тексту (2026-12-02 «да»: стоит на двух постах с машинными версиями — комитет, одна дверь). hreflang RU⇄EN у двуязычных постов уже даёт `alternates.languages` на странице поста — отдельной пары перевода из LF блогу не нужно. **CLI scaffolder:** `npm run new:post -- <slug> [--kind note]` (`blog/scripts/new-post.mjs` + pure `templates.mjs`+test) — генерит component+2 route, ПЕЧАТАЕТ registry-stub (НЕ мутирует `posts.ts`), no-overwrite guard, TODO-плейсхолдеры.
- **Colab (2026-12-02):** B2B-оффер «агентский инжиниринг» живёт на `/colab/` (+/en) — контент `hub/lib/colab.ts`, `ColabPage` в `about-pages.tsx` (страница чтения, без reveal), пункт меню после «Блога». Сабдомен `mentor.mamaev.coach` упразднён и запаркован (редирект на главную); заслон `hub/lib/no-mentor-links.test.ts` не пускает ссылки на него обратно. На Colab до форматов работы — ситуации, с которыми приходят команды, ниже — короткие кейсы лабы ECHO и Vibe-Street со ссылками на публичные источники. Карточки VIBERULER, ASTROLABE, ECHO и OPENYOGA живут в поле «Инструменты» на `/projects/` (`projects.tools` в `lib/neolab.ts`); у закрытых репо (`closed: true`) карточка без ссылки, ссылку на приватный репо давать нельзя (заслон в `neolab-tools.test.ts`).
- **Движение (кинематографичный шоукейс, 2026-12-01):** токены `--motion-*` и reduce-блок — `themes/motion.css` (идентичные копии в `hub/` и `blog/`, тест-зеркало `hub/lib/motion.test.ts`); чистый CSS, без новых JS-зависимостей. Главная: hero-появление (`nl-rise`, stagger ≤ cap, старт с opacity .35 — чтобы не откладывать LCP) и reveal разделов через `animation-timeline: view()` (`.nl-reveal`, только home/projects/about; страницы чтения — `/intent/`, `/contact/`, `/book/`, `/about/team/`, тело поста — не двигаются, гвард в тесте); меню «О нас» открывается с `menuIn` только мышью; курсор `.nl-cursor` и глитч 404 конечны (WCAG 2.2.2); `@view-transition { navigation: auto }` — cross-fade hub↔blog 300 мс, шапка неподвижна; hero-видео-петля (`components/neolab/hero-loop.tsx`, правила `lib/hero-loop.ts`: постер сразу, mp4 после `load`, только ≥721px, без reduce/Save-Data, кнопка паузы; материал — `quest/loops/02-camp-wide-*`). Замер: `python scripts/measure-motion.py --out <json> [--runs N] [--only /,/en/]` после build hub+blog+`merge-blog.mjs`; база — `docs/superpowers/research/motion-baseline-2026-12-01.json`; стоп-критерии — в spec. смена темы — same-document view transition (`lib/page-motion.ts withThemeTransition`, копии hub/blog; при смене шапка тоже перетекает, html.theme-switching); `@view-transition auto` включён на всём сайте, но inline-скрипт `PAGEREVEAL_SCRIPT` (pagereveal в `<head>`) пропускает fade внутри hub и внутри blog — остаётся только hub↔blog. **Замеры 2026-12-02** (`docs/superpowers/research/motion-postship-2026-12-02.md`): петля `.nl-hero__loop` держит opacity ≤ 0.2 (при 0.3 текст поверх падал ниже AA 4.5: lead 4.38, вторичная кнопка 4.30; при 0.2 минимум 4.68; гвард `lib/print-motion.test.ts`); печать — блок `@media print` в `neolab.css` (reveal и hero-дети видимы без анимации, петля и её кнопка скрыты; без него страницы 3–4 PDF главной были пустые); баннер подсказки языка `position: fixed` внизу окна в обеих копиях (в потоке сверху давал CLS 0.086, `lib/lang-banner.test.ts`); `aria-label` ссылок обязан содержать видимый текст — WCAG 2.5.3 (переключатель EN/RU, логотип; `lib/label-in-name.test.ts`); на `/book/` раздела отзывов нет, пока нет настоящих (`lib/book-no-placeholder.test.ts`). FAQ постов (`Post.faq`) сверен с текстом постов 2026-12-02 (ответ «Чем закончился день» у поста про Jev исправлен на итог: 0 внедрений, Jev заморожен); ревью владельца не отмечено.
- **`mentor.mamaev.coach`** — припаркован: Pages-проект `mamaev-coach-mentor` публикует только `redirects/mentor/_redirects` (301 на `mamaev.coach`, `/en/*` → `/en/`); под будущие лендинги заменить содержимое папки.
- **API `mamaev.coach/api/*`** (events-форма `/api/leads/capture`, `/api/care`, product-чекаут магазина `/api/checkout/product`) обслуживает worker `tochka-sborki-api` из lms-engine (apex-route; relative `/api/*` долетает с hub). `hub/lib/store/products.data.ts` держать в синхроне с `workers/src/lib/products.ts` в lms-engine. Все сайты bilingual (RU `/`, EN `/en/`).

## Структура
```
mc_hub/                   — корень монорепо
├── hub/                  — лендинг mamaev.coach + whole-site SEO (Next.js, bilingual)
├── blog/                 — блог mamaev.coach/blog/* — отдельный апп, мёрж в hub/out (model B)
├── redirects/mentor/     — _redirects припаркованного сабдомена mentor.mamaev.coach
├── docs/superpowers/     — Spec'ы и планы (brainstorming, writing-plans) — repo-wide
├── skills/               — Claude Code skills (triage, tochka-sborki-update)
├── feedback/             — triage-конвейер: feedback.jsonl + board.canvas (skill /triage, дэшборд sovern-mindmap)
├── scripts/              — merge-blog.mjs (blog/out → hub/out), sync-desops-kit.mjs
└── .github/workflows/    — deploy.yml: 2 jobs (deploy-hub = blog+hub, deploy-mentor = редирект) → CF Pages
```

## Дизайн-контур (проход 2026-08-02: hub, mentor, blog; academy и курс — теперь в lms-engine)
- **Шкала кеглей — общая на всех поверхностях**: токены `--text-xs/sm/base/lg/xl`
  (12/14/16/20/24) в каждом `themes/*.css`. Пол читаемости 12px; в разметке НЕ писать
  дробные rem (в живом рендере было до 29 кеглей, включая 0.35rem).
- **Акцент светлой темы = `#0063ab`** во всех копиях темы. Прежние `#0077cc`/`#0070c0`
  проходили AA только против `--bg-primary`; на `--bg-secondary` и полупрозрачных
  плашках давали 4.13-4.33. ⚠ Токен-гвард может быть зелёным при живых нарушениях —
  он мерит ОДНУ пару, а рендер кладёт акцент на разные фоны.
- **Тема ставится атрибутом `data-theme`.** hub раньше отдавал `class="dark"` из
  ui-kit-провайдера → селекторы не совпадали, страница рендерилась чёрным по чёрному.
  Гвард шва: `hub/lib/a11y/contrast.test.ts` (провайдер и CSS обязаны говорить об одном
  атрибуте) + fallback-токены в голом `:root` для пре-гидрации.
- **`identity.json` есть у hub** (`test-identity.ps1` = ok; у бывшего mentor — упразднён).
- ⚠ `themes/model-kit.css` — отдельные копии в blog / hub / mentor (и в курсе в lms-engine):
  фикс токена в одной НЕ пропагирует.
- Слепое пятно линта ЗАКРЫТО (2026-08-03): правило `no-hardcoded-colors-in-const`
  (`NAUTILUS/core/desops/rules/no-hardcoded-colors.yaml`) ловит цвет в объявлении
  переменной — раньше `const accent = '#00d1ff'` в панели mentor проходил чистым,
  потому что линт смотрел только внутрь `style={{…}}`. Проверено на до-версии
  `visuals.tsx`: 3 находки. OG-картинки из правила исключены по пути.
- OG-картинки (`opengraph-image.tsx`) — Satori рендерит их в изоляции: CSS-переменные
  там не работают, хардкод цветов обоснован и правилами не трогается.

## Инструкции для Claude Code (Claude Code)
- Сохранять единый стиль: секции с emoji, таблицы, чеклисты `- [ ]`, blockquote tips `> 💡`
- Лимит AGENTS.md ~200 строк
- Новый blog-пост/заметка → `cd blog && npm run new:post -- <kebab-slug> [--kind note]` (скаффолдит component+2 route, печатает Post-stub для `blog/lib/posts.ts`); заметки (`kind:'note'`) graph-only с плотным `related[]`.
- Деплой автоматический: `git push main` → CI (2 jobs по path-фильтрам: hub/blog, redirects/mentor)

## Проверка

```
cd hub  && npm test      # vitest
cd blog && npm test
npm run build            # в hub/ и blog/: next build; «зелёная сборка» = страница реально существует
node scripts/merge-blog.mjs # из КОРНЯ репо (не из hub/): после обоих build, собирает blog/out в hub/out; проверять страницы в hub/out
```
Дизайн — `lint-design` и `test-identity.ps1` из NAUTILUS/core/desops (см. `AGENTS.md` «Дизайн-контур»).
