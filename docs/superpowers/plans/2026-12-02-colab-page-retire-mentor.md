# Colab page and parked mentor subdomain — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** B2B-оффер mentor переезжает на `mamaev.coach/colab/` (+EN), в меню появляется «Colab» после «Блога», а `mentor.mamaev.coach` паркуется и отдаёт 301 на главную.

**Architecture:** Два PR по порядку. PR1 (T1–T4): контент `hub/lib/colab.ts`, `ColabPage` рядом с другими страницами чтения, маршруты, пункт меню, все ссылки на mentor перенаправлены на `/colab/`. После деплоя PR1 и живой проверки — PR2 (T5): Pages-проект `mamaev-coach-mentor` получает вместо Next-сборки папку с одним `_redirects`; `mentor/` удаляется.

**Tech Stack:** Next 16 (static export), vitest, Playwright (Python, Edge), Cloudflare Pages (`_redirects`), GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-02-colab-page-retire-mentor-design.md` (источник текстов — `mentor/lib/dictionaries.ts`, RU и EN).

## Global Constraints

- Страница чтения: без `nl-reveal` и без новых анимаций (как `/contact/`, `/intent/`); цвета только токенами, без hex; шрифт Medeo не менять.
- Тексты переносятся дословно из `mentor/lib/dictionaries.ts` (hero, `services` ×4, `process` ×5, `contactHeading`/`contactBody`); кейсы и `footer*`/`langSuggest`/`notFound` не переносятся. Исключение (ruling): `servicesHeading` «Три формата работы»/«Three engagement formats» при четырёх форматах меняется на «Четыре формата работы»/«Four engagement formats».
- Mailto-тема «Agent engineering inquiry» и адрес `sasha@mamaev.coach` как в mentor; «Открытый курс» ведёт на `https://ai.synergify.com` (RU) и `https://ai.synergify.com/en/` (EN).
- Меню: `{ href: '/colab/', label: 'Colab' }` строго после блога, в обеих локалях.
- Git: add по именам; ветки `feat/colab-page` и `feat/mentor-redirect` от `main`; коммиты с `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` и `Claude-Session: https://claude.ai/code/session_01BSudgmde1xdKdvXF4aYXRN`; merge — только по слову владельца.
- Порядок необратим: `_redirects` на mentor выкатывается только после того, как `/colab/` живёт на проде.

## Review Focus

1. Шапка при 7 пунктах (6 + «О нас») на 390 px и 1024 px не ломает вёрстку и не даёт горизонтальный скролл (T2 — проверка в браузере).
2. `/en/colab/` имеет `lang="en"`, canonical и hreflang (`ru-RU`, `en-US`, `x-default`), и попадает в sitemap (T1).
3. Ни одна ссылка в hub/blog/quest больше не ведёт на `mentor.mamaev.coach` (T3, тест-заслон).
4. `ColabPage` без reveal-классов (T1, тест рядом с `IntentPage`/`ContactPage`).
5. `curl -I https://mentor.mamaev.coach/`, `/en/`, `/любой/путь` дают 301 на `https://mamaev.coach/` либо `/en/`, без цепочки редиректов (T5).

---

### Task 1: Страница `/colab/` и `/en/colab/`

**Files:**
- Create: `hub/lib/colab.ts`, `hub/lib/colab.test.ts`, `hub/app/colab/page.tsx`, `hub/app/en/colab/page.tsx`
- Modify: `hub/lib/about.ts` (`PageKey`, `PATHS`, `META`), `hub/components/about-pages.tsx` (+`ColabPage`), `hub/lib/about.test.ts` (INFO_PATHS, sitemap), `hub/lib/motion.test.ts` (колонка страниц без reveal)

**Interfaces:**
- Produces: `getColab(locale: Locale): ColabContent` из `hub/lib/colab.ts`, где `ColabContent = { eyebrow: string; titleLines: string[]; subtitleLead: string; subtitleBold: string; subtitleTail: string; ctaPrimary: string; ctaSecondary: { label: string; href: string }; servicesLabel: string; servicesHeading: string; services: { label: string; title: string; body: string; deliverable: string; duration: string; href?: string; hrefLabel?: string }[]; processLabel: string; processHeading: string; process: [string, string][]; contact: { heading: string; body: string; cta: string; mailto: string } }`. `PageKey` получает `'colab'`; `export function ColabPage({ locale }: { locale: Locale })`.

- [ ] **Step 1: Failing tests.** `colab.test.ts`: `getColab('ru')` и `('en')` имеют одинаковую форму ключей (как `about.test.ts`, `keysOf`), ни одна строка не пуста, `services` ровно 4 и `process` ровно 5 в обеих локалях, у Practice OS есть `href` на `/blog/assembly-point/` (RU) и `/en/blog/assembly-point/` (EN), `contact.mailto` начинается с `mailto:sasha@mamaev.coach?subject=`, текст не содержит `VIBERULER|ASTROLABE|OPENYOGA` (кейсы не переносятся). В `about.test.ts`: `INFO_PATHS` равен `['/about/', '/about/team/', '/contact/', '/book/', '/intent/', '/colab/']`, `pageMeta('en','colab')` даёт canonical `https://mamaev.coach/en/colab/` и `x-default` = RU-адрес. В `motion.test.ts` в списке страниц без reveal добавить `'ColabPage'`.
- [ ] **Step 2: Run** `cd hub && npx vitest run lib/colab.test.ts lib/about.test.ts lib/motion.test.ts`. Expected: FAIL (нет `colab.ts`, `'colab'` не в `PATHS`, `ColabPage` не найден).
- [ ] **Step 3: Implement** `getColab` (данные переносятся из `mentor/lib/dictionaries.ts` по Global Constraints; `ctaSecondary.href` — по Global Constraints); `PageKey`/`PATHS`/`META` для `colab` (title «Colab — агентский инжиниринг — mamaev.coach» / «Colab — agent engineering — mamaev.coach», description — первая фраза subtitle); `ColabPage` на общих стилях `about-pages.tsx` (`Page wide`, `eyebrow`, `h1`, `h2`, `lead`, `card`, `cta`): hero → секция форматов (сетка `auto-fit`, карточка = номер, заголовок, текст, «Результат: …», срок, опциональная ссылка) → процесс (`ol`, как «Чего ожидать» в `ContactPage`) → контакт (заголовок, текст, кнопка-mailto). Маршруты `app/colab/page.tsx` и `app/en/colab/page.tsx` по образцу `app/contact/`.
- [ ] **Step 4: Run** те же тесты. Expected: PASS; затем `npx vitest run` и `npx tsc --noEmit` целиком в `hub/`.
- [ ] **Step 5: Commit** `feat(colab): страница /colab/ и /en/colab/ (перенос оффера mentor в стиль neolab)`; add по именам файлов из списка Files.

### Task 2: Пункт меню «Colab»

**Files:**
- Modify: `hub/lib/neolab.ts` (тип `nav`, `nav` RU/EN, `navItems`), `hub/lib/intent.test.ts` (или тест `navItems`)

**Interfaces:**
- Consumes: `navItems(locale)` (T1 не нужен). Produces: `nav.colab: string`; `navItems` возвращает 6 элементов: lab, projects, intent, events, blog, colab.

- [ ] **Step 1: Failing test** в `intent.test.ts`: `navItems('ru').map(i => i.href)` равен `['/', '/projects/', '/intent/', '/events/', '/blog/', '/colab/']`, EN — с префиксом `/en`, последняя подпись «Colab» в обеих.
- [ ] **Step 2: Run** `npx vitest run lib/intent.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `colab: string` в типе `nav`, `colab: 'Colab'` в RU и EN, элемент после блога в `navItems`.
- [ ] **Step 4: Verify в браузере** (Playwright, собрать hub+blog+`node scripts/merge-blog.mjs`): на 1280, 1024 и 390 px пункты меню помещаются, `document.documentElement.scrollWidth <= innerWidth`, у «О нас» меню по-прежнему открывается; скриншоты RU/EN, light/dark в scratchpad. Если на 390 px меню переполняется — решить компоновку в `header-nav.tsx` минимально (перенос в строку) и записать ruling.
- [ ] **Step 5: Run** полный `vitest` и `tsc` в `hub/`. Commit `feat(colab): пункт меню Colab после Блога`.

### Task 3: Все ссылки на mentor ведут на `/colab/`

**Files:**
- Modify: `hub/lib/dictionaries.ts` (стр. ~110, ~191), `hub/lib/neolab.ts` (карточка `agent-engineering`, RU ~117 и EN ~181: `href` → `/colab/` и `/en/colab/`, убрать `external: true`, `cta` → `colab →`), `hub/lib/quest/content.ts` (`MENTOR_RU`/`MENTOR_EN`), `blog/lib/dictionaries.ts` (стр. ~83, ~139)
- Create: `hub/lib/no-mentor-links.test.ts`

**Interfaces:** Consumes: пути `/colab/` и `/en/colab/` из T1.

- [ ] **Step 1: Failing test** `no-mentor-links.test.ts`: рекурсивно читает `hub/lib/**/*.ts` (без тестов), `hub/components/**`, `blog/lib/**`, `blog/components/**` и утверждает отсутствие `mentor.mamaev.coach`; карточка `agent-engineering` в `getNeolab` не `external`.
- [ ] **Step 2: Run.** Expected: FAIL (5+ вхождений).
- [ ] **Step 3: Implement.** В hub — относительные `/colab/` и `/en/colab/`; в blog (другой Next-апп, обычный `<a>`/кросс-апп) — абсолютные `https://mamaev.coach/colab/` и `https://mamaev.coach/en/colab/`. Перед правкой посмотреть, как компонент рисует ссылку (`<a>` или `Link`): для кросс-апп-перехода из блога нужен `<a>`.
- [ ] **Step 4: Run** `vitest` + `tsc` в hub и blog. Expected: все зелёные.
- [ ] **Step 5: Commit** `feat(colab): ссылки с mentor.mamaev.coach на /colab/ в hub, квесте и блоге`.

### Task 4: Доки PR1 и выкат

**Files:** Modify: `README.md` (ссылка Mentor стр. 25 → `https://mamaev.coach/colab/`), `AGENTS.md` (в bullet «Сайт = self-directed neolab» одна строка про `/colab/`: контент `lib/colab.ts`, страница чтения без reveal, пункт меню после блога).

- [ ] **Step 1:** обновить две строки; `mentor/` и деплой-job пока описаны как есть (меняются в T5).
- [ ] **Step 2: Verify:** `npm run build` в `blog/` и `hub/`, `node scripts/merge-blog.mjs` из корня; Playwright: `/colab/` и `/en/colab/` отвечают 200, `lang`, canonical и hreflang верны, в `sitemap.xml` есть `/colab/`, кнопка mailto ведёт на `sasha@mamaev.coach`, карточка проекта «Агентский инжиниринг» открывается в той же вкладке.
- [ ] **Step 3: Commit** `docs(colab): README и AGENTS`; push ветки `feat/colab-page`, PR с чек-листом проверки; **стоп: ждать слова владельца «слей»**. После merge — дождаться Actions и `curl -s https://mamaev.coach/colab/ | grep -c Colab` на проде.

### Task 5: Редирект и упразднение mentor (PR2, только после живого `/colab/`)

**Files:**
- Create: `redirects/mentor/_redirects`
- Modify: `.github/workflows/deploy.yml` (job `deploy-mentor`: фильтр путей `mentor/**` → `redirects/mentor/**`, шаги Install/Build удаляются, Deploy публикует `redirects/mentor` в `mamaev-coach-mentor`), `README.md` (строка таблицы `mentor/`), `AGENTS.md` (описание репо и дерево)
- Delete: `mentor/` целиком (`git rm -r mentor`; история хранит содержимое)

**Interfaces:** Consumes: `/colab/` живёт на проде (проверено curl в конце T4).

- [ ] **Step 1: Failing test** (`hub/lib/mentor-redirect.test.ts`): `redirects/mentor/_redirects` содержит строки `/en/* https://mamaev.coach/en/ 301` и `/* https://mamaev.coach/ 301` в этом порядке; `deploy.yml` не содержит `working-directory: mentor` и `mentor/out`; каталога `mentor/` в репо нет.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** файл, правка workflow, `git rm -r mentor`, правки двух доков.
- [ ] **Step 4: Run** тест и `vitest`/`tsc` в hub и blog (на hub/blog `mentor/` не влияет, но проверить).
- [ ] **Step 5: Commit, PR, стоп до слова «слей».** После merge и зелёного Actions: `curl -sI https://mentor.mamaev.coach/`, `.../en/`, `.../anything/deep` → ожидаются `301` и `location: https://mamaev.coach/` либо `/en/`. Если Pages отвергает абсолютный URL (деплой-ошибка или 200 вместо 301) — **стоп и сказать владельцу**: фолбэк — Redirect Rule в зоне Cloudflare, нужен доступ.
