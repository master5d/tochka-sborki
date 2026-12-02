# Cinematic Showcase Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Кинематографичное открытие и переходы mamaev.coach (hero-петля, reveal, cross-fade hub↔blog, мягкое меню) при спокойных страницах чтения и в бюджете производительности.

**Architecture:** Один общий файл токенов и переходов `themes/motion.css` (идентичные копии в `hub/` и `blog/`, тест-зеркало). Движение на чистом CSS (`animation-timeline: view()`, `@view-transition`) под `prefers-reduced-motion: no-preference`; hero-видео — клиентский компонент с постером и условиями запуска (чистая функция + тест). Каждый этап замеряется скриптом `scripts/measure-motion.py`, нарушение порога — откат этапа.

**Tech Stack:** Next 16 App Router (static export), CSS, vitest, Playwright (Python, Edge), ffmpeg (есть в PATH).

**Spec:** `docs/superpowers/specs/2026-12-01-cinematic-showcase-motion-design.md` (исходное исследование: `docs/superpowers/research/2026-12-01-slow-expensive-motion-design.md`).

## Global Constraints

- Только `transform` и `opacity` анимируем; не `height/top/width/box-shadow`.
- Токены, не hex; шрифт Medeo не менять; новых JS-зависимостей нет.
- Страницы чтения (`/intent/`, `/contact/`, `/book/`, `/about/team/`, тело поста, форма) — без reveal абзацев и без scroll-linked.
- Нет scroll-jacking, Lenis, preloader, WebGL; `/cover/` не трогать.
- `prefers-reduced-motion: reduce` → нет transform-анимаций (только opacity ≤ 200 мс), видео не грузится.
- Общий chrome идентичен в hub и blog: `themes/motion.css`, `components/about-menu.module.css`, `components/site-header.tsx` не расходятся (тесты-зеркала).
- Интерактив ≤ 240 мс; reveal/hero ≥ 600 мс только для однократных появлений; одна «главная» анимация на экран, ≤ 6 одновременных.
- Git: ветка `feat/cinematic-motion` от `main`; add по именам; коммиты с атрибуцией (Co-Authored-By Claude Sonnet 5.5 + Claude-Session). Push — по слову владельца на PR.

## Review Focus

1. Страницы чтения не получили reveal-классов (тест на функции `IntentPage`, `ContactPage`, `BookPage`, `TeamPage`).
2. В `reduce` у страницы нет transform-анимаций (`document.getAnimations()`), видео не запрашивается.
3. Смена темы при играющей петле меняет источник (день/ночь) без перезагрузки и без зависшего звука/кадра.
4. Якорные переходы по оглавлению поста (same-document `#id`) не запускают cross-document view-transition и не мигают.
5. Мобильный (< 721 px) и Save-Data: видео не загружается, показан постер или фон.
6. RU/EN: stagger считается по cap (`--motion-stagger-cap`), длинный RU-заголовок не ломает раскладку hero.

---

### Task 0: База метрик и скрипт замера

**Files:**
- Create: `scripts/measure-motion.py`
- Create: `docs/superpowers/research/motion-baseline-2026-12-01.json` (результат прогона)

**Interfaces:**
- Produces: `python scripts/measure-motion.py --out <file.json> [--runs 5] [--port 4173] [--only <path-substr>]`. Поднимает `python -m http.server` на `hub/out` (после `next build` hub+blog и `node scripts/merge-blog.mjs`), для страниц `/`, `/en/`, `/about/`, `/intent/`, `/blog/assembly-point/` × {light, dark} × {desktop 1280, mobile 390 + CPU×4} × {motion, reduce} печатает и сохраняет JSON: `lcp_ms`, `cls`, `inp_ms` (клик по кнопке меню «О нас»/«About»), `anim_max` (максимум `document.getAnimations().length` по скроллу), `reduce_transform` (число transform-анимаций при reduce), `js_gzip_bytes` (сумма gzip всех `out/_next/static/chunks/*.js` + `out/blog/_next/...`). Медиана по `--runs`.

- [ ] **Step 1: Write the script** по сигнатуре выше (Playwright `channel="msedge"`, `PerformanceObserver` для `largest-contentful-paint`/`layout-shift`/`event`, CDP `Emulation.setCPUThrottlingRate`).
- [ ] **Step 2: Build baseline tree** — `cd hub && npm run build`; `cd ../blog && npm run build`; `cd .. && node scripts/merge-blog.mjs`.
- [ ] **Step 3: Run** `python scripts/measure-motion.py --out docs/superpowers/research/motion-baseline-2026-12-01.json --runs 5`. Expected: JSON с 5 страницами × 8 комбинациями, `reduce_transform` ≥ 0, нет `null`.
- [ ] **Step 3b: Lighthouse baseline** — chrome-devtools `lighthouse_audit` (mobile) на `/` и `/blog/assembly-point/`, performance-балл записать в тот же JSON (поле `lighthouse_perf`); стоп-критерий — −3 и больше.
- [ ] **Step 4: Commit** `git add scripts/measure-motion.py docs/superpowers/research/motion-baseline-2026-12-01.json` → `chore(motion): скрипт замера и база метрик`.

### Task 1: Токены `--motion-*` и их тест-зеркало

**Files:**
- Create: `hub/themes/motion.css`, `blog/themes/motion.css` (идентичны), `hub/lib/motion.test.ts`
- Modify: `hub/app/globals.css`, `blog/app/globals.css` (добавить `@import "../themes/motion.css";` после `model-kit.css`)

**Interfaces:**
- Produces: CSS-переменные `--motion-duration-{micro:120ms, ui:240ms, exit:160ms, reveal:700ms, hero:900ms, page:300ms}`, `--motion-ease-{ui:cubic-bezier(0.2,0,0,1), reveal:cubic-bezier(0.25,1,0.5,1), hero:cubic-bezier(0.16,1,0.3,1), exit:cubic-bezier(0.3,0,0.8,0.15)}`, `--motion-distance-{sm:8px, md:16px, lg:24px}`, `--motion-stagger:80ms`, `--motion-stagger-cap:480ms`; в `@media (prefers-reduced-motion: reduce)`: distance → `0px`, `reveal/hero → 200ms`, `stagger → 0ms`.

- [ ] **Step 1: Write failing tests** `hub/lib/motion.test.ts`: (a) `hub/themes/motion.css` и `blog/themes/motion.css` побайтово равны; (b) файл определяет все перечисленные переменные с указанными значениями; (c) reduce-блок обнуляет `--motion-distance-*` и `--motion-stagger`; (d) оба `globals.css` импортируют `motion.css`.
- [ ] **Step 2: Run** `cd hub && npx vitest run lib/motion.test.ts`. Expected: FAIL (файла нет).
- [ ] **Step 3: Create `motion.css`** (шапка `/* SHARED CHROME — идентичные копии в hub/ и blog/ */`), скопировать в `blog/themes/`, добавить `@import` в оба `globals.css`.
- [ ] **Step 4: Run** тест и `npx tsc --noEmit` в hub и blog. Expected: PASS, typecheck чистый.
- [ ] **Step 5: Measure** — build, merge, `measure-motion.py --out /tmp/stage1.json`; сверить с базой: JS gzip Δ ≤ +0.5 KB (только CSS), LCP/CLS/INP в пределах порогов (см. «Стоп-критерии»).
- [ ] **Step 6: Commit** файлы по именам → `feat(motion): токены --motion-* (hub+blog), тест-зеркало`.

### Task 2: Hover, меню, курсор, 404

**Files:**
- Modify: `hub/themes/neolab.css` (`.nl-card` transition ~стр. 121, `.nl-cursor` ~стр. 98), `hub/components/not-found-page.tsx` (стр. 20–25), `hub/components/about-menu.module.css` + `blog/components/about-menu.module.css` (идентичны), `hub/components/about-menu.tsx` + `blog/components/about-menu.tsx` (идентичны)
- Test: `hub/lib/motion.test.ts` (дополнить)

**Interfaces:**
- Produces: CSS-класс `.panelIn` в `about-menu.module.css` (`@media (prefers-reduced-motion: no-preference)`: `animation: menuIn var(--motion-duration-ui) var(--motion-ease-ui) both`, `@keyframes menuIn { from { opacity:0; transform: translateY(calc(-1 * var(--motion-distance-sm))) } to { opacity:1; transform:none } }`); компонент вешает `styles.panelIn` только если меню открыто указателем (hover мышью или `click` с `e.detail > 0`), не клавиатурой.

- [ ] **Step 1: Write failing tests** в `motion.test.ts`: (a) `.nl-card` transition использует `var(--motion-duration-ui)` и `var(--motion-ease-ui)`, нет литерала `0.4s`; (b) `.nl-cursor` имеет конечное число итераций (в правиле нет `infinite`); (c) `not-found-page.tsx` не содержит `infinite`, а суммарная длительность глитча ≤ 5 s (каждая `animation:` с `5s` и счётчиком `1`); (d) `about-menu.module.css` содержит `.panelIn` и `menuIn` внутри `no-preference`, и копии hub/blog идентичны; (e) `about-menu.tsx` в hub и blog идентичны.
- [ ] **Step 2: Run** `npx vitest run lib/motion.test.ts`. Expected: FAIL по (a)–(d).
- [ ] **Step 3: Implement** — `.nl-card { transition: border-color var(--motion-duration-ui) var(--motion-ease-ui), background-color var(--motion-duration-ui) var(--motion-ease-ui) }`; `.nl-cursor { animation: nl-blink 1.1s steps(1) 5 }`; в `not-found-page.tsx` заменить `infinite` на `1`; `.panelIn` + условное применение класса в `about-menu.tsx` через `useRef` признака «открыто указателем». Закрытие остаётся мгновенным (панель размонтируется): **ledger-ruling** — анимацию закрытия 160 мс из spec не делаем, пока меню рендерится условно; стоимость ошибки — эстетическая.
- [ ] **Step 3b: Run** тесты hub + blog (`npx vitest run`), `tsc --noEmit` в обоих. Expected: зелёные.
- [ ] **Step 3c: Theme switch crossfade** — в `motion.css` (обе копии): `html { transition: background-color var(--motion-duration-ui) var(--motion-ease-ui), color var(--motion-duration-ui) var(--motion-ease-ui) }` под `no-preference`; тест: правило есть, внутри `no-preference`, полноэкранного `startViewTransition` для темы в коде нет.
- [ ] **Step 4: Visual check** Playwright: hover «О нас» → панель плавно появляется (`getAnimations()` содержит `menuIn`), Enter с клавиатуры → без `menuIn`; снимок 1280.
- [ ] **Step 5: Measure + Commit** → `feat(motion): hover/меню на токенах, конечный курсор, 404 ≤5с`.

### Task 3: Hero-появление и reveal разделов

**Files:**
- Modify: `hub/themes/neolab.css` (новый блок), `hub/components/neolab/neolab-home.tsx` (класс `nl-reveal` на секциях после hero), `hub/components/neolab/projects-index.tsx`, `hub/components/about-pages.tsx` (`Section` получает необязательный `reveal?: boolean`, передаётся только из `AboutPage`), `blog/components/blog/blog-shell.module.css` (появление заголовка поста и блока «Главное»)
- Test: `hub/lib/motion.test.ts` (дополнить)

**Interfaces:**
- Produces: в `neolab.css`: `@keyframes nl-rise` (opacity 0→1, `translateY(var(--motion-distance-lg))`→`none`), `@keyframes nl-fade` (только opacity); hero-дети `.nl-hero__grid > :first-child > *` анимируются `nl-rise var(--motion-duration-hero) var(--motion-ease-hero) both` с `animation-delay: min(calc(var(--motion-stagger) * N), var(--motion-stagger-cap))` (N — номер ребёнка), под `reduce` — `nl-fade`; `.nl-reveal` под `@supports (animation-timeline: view())` и `no-preference`: `animation: nl-rise-md linear both; animation-timeline: view(); animation-range: entry 0% entry 35%` (`nl-rise-md` на `--motion-distance-md`); вне `@supports` — статика.

- [ ] **Step 1: Write failing tests**: (a) `neolab.css` содержит `nl-rise`, `nl-fade`, `.nl-reveal` внутри `@supports (animation-timeline: view())` и `no-preference`; (b) в `.nl-hero` задержки ограничены cap (`min(`); (c) **страницы чтения без reveal**: срезы кода функций `IntentPage`, `ContactPage`, `BookPage`, `TeamPage` в `about-pages.tsx` не содержат `reveal`, а `AboutPage` содержит; (d) `post-layout.tsx` и тело поста не содержат `nl-reveal`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** CSS и классы; в блоге — `.postTitle` и `.box` (первый «Главное») получают однократное `rise` на загрузке через токены (локальные `@keyframes` в модуле), текст статьи не трогать.
- [ ] **Step 4: Run** все тесты hub/blog + typecheck. Expected: зелёные.
- [ ] **Step 5: Visual + reduce** Playwright: `/` (RU и EN, light+dark) — hero появляется, секции появляются при скролле один раз; с `reduced_motion="reduce"` — `getAnimations()` не содержит transform; `anim_max` ≤ 6 на кадр.
- [ ] **Step 6: Measure + Commit** → `feat(motion): hero-появление и reveal разделов (CSS view())`.

### Task 4: Переходы hub↔blog

**Files:**
- Modify: `hub/themes/motion.css`, `blog/themes/motion.css` (идентичны), `hub/components/site-header.tsx`, `blog/components/site-header.tsx` (в inline-стиль `<header>` добавить `viewTransitionName: 'site-header'`)
- Test: `hub/lib/motion.test.ts` (дополнить)

**Interfaces:**
- Produces: в `motion.css`: `@view-transition { navigation: auto; }`; `::view-transition-old(root)`/`::view-transition-new(root)` с `animation-duration: var(--motion-duration-page)` и кривыми `--motion-ease-exit`/`--motion-ease-ui`, только fade (opacity); `::view-transition-group(site-header)` без анимации (шапка неподвижна); в `reduce` — `animation: none` для всех `::view-transition-*`.

- [ ] **Step 1: Write failing tests**: (a) `motion.css` содержит `@view-transition`, `navigation: auto`, reduce-блок с `animation: none`; (b) копии identical; (c) оба `site-header.tsx` содержат `viewTransitionName: 'site-header'`; (d) в `motion.css` нет `translate`/`scale` внутри `::view-transition-*` (только fade).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** тесты + typecheck.
- [ ] **Step 5: Live check** Playwright (собранный `hub/out`): клик по ссылке `/` → `/blog/` и обратно — навигация без ошибок консоли, `document.startViewTransition` отрабатывает (Edge), шапка не мигает; переход по якорю оглавления поста (`#…`) не запускает cross-document transition (нет `pagereveal`).
- [ ] **Step 6: Measure + Commit** → `feat(motion): cross-fade hub↔blog, неподвижная шапка`.

### Task 5: Hero-видео-петля

**Files:**
- Create: `hub/lib/hero-loop.ts`, `hub/lib/hero-loop.test.ts`, `hub/components/neolab/hero-loop.tsx`, `hub/public/quest/loops/02-camp-wide-day-poster.webp`, `hub/public/quest/loops/02-camp-wide-night-poster.webp`
- Modify: `hub/components/neolab/neolab-home.tsx` (петля внутри `.nl-hero` перед `.nl-wrap`), `hub/themes/neolab.css` (`.nl-hero__loop`), `hub/lib/neolab.ts` (`hero.loopPause`, `hero.loopPlay` RU/EN)

**Interfaces:**
- Produces (`hub/lib/hero-loop.ts`):
  ```ts
  export interface LoopEnv { reduceMotion: boolean; saveData: boolean; width: number }
  export function shouldPlayLoop(env: LoopEnv): boolean            // false при reduce, saveData или width < 721
  export function loopAssets(theme: 'light' | 'dark'): { src: string; poster: string }
  // light → /quest/loops/02-camp-wide-day@1x.mp4 + 02-camp-wide-day-poster.webp; dark → …night…
  ```
- Компонент `HeroLoop({ locale })`: после события `load` и если `shouldPlayLoop` — монтирует `<video muted playsinline loop preload="none">` с постером, выбирает источник по `document.documentElement.getAttribute('data-theme')` (MutationObserver на смену), кнопка паузы `aria-pressed`/подписи из `neolab.hero.loopPause|loopPlay`; видео декоративное (`aria-hidden`), слой с `opacity ≤ 0.35` и маской-градиентом, чтобы не ронять контраст текста.

- [ ] **Step 1: Write failing tests** `hero-loop.test.ts`: truth-table `shouldPlayLoop` (reduce/saveData/width 720 → false; width 721, остальное false → true); `loopAssets` отдаёт ожидаемые пути и **файлы существуют** в `hub/public`, размер `src` ≤ 700 KB, постер ≤ 120 KB; `neolab.hero.loopPause/loopPlay` непустые в RU и EN.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Generate posters** `ffmpeg -y -ss 0.5 -i hub/public/quest/loops/02-camp-wide-day@1x.mp4 -frames:v 1 -vf scale=1280:-2 -c:v libwebp -quality 70 hub/public/quest/loops/02-camp-wide-day-poster.webp` (и `night`); проверить размеры ≤ 120 KB, при превышении снизить `-quality`.
- [ ] **Step 4: Implement** `hero-loop.ts`, компонент, CSS-слой, строки RU/EN, вставка в `neolab-home.tsx`.
- [ ] **Step 5: Run** все тесты + typecheck. Expected: зелёные.
- [ ] **Step 6: Live check** Playwright: desktop motion — после `load` в сети появляется один mp4, кнопка паузы останавливает видео (`video.paused === true`); `reduced_motion="reduce"` и viewport 390 — **нет запроса mp4**; смена темы переключает источник; снимки light/dark 1280, текст hero читаем (визуально + проверить, что `contrast.test.ts` зелёный).
- [ ] **Step 7: Measure** — LCP ≤ база +100 мс и ≤ 2,5 с; при нарушении — отложить монтирование видео на `requestIdleCallback`/после первого взаимодействия и повторить; если не помогло — откат этапа (стоп-критерий).
- [ ] **Step 8: Commit** → `feat(motion): hero-видео-петля с постером, паузой и фолбэками`.

### Task 6: Документация и финальная проверка

**Files:**
- Modify: `AGENTS.md` (абзац про motion в разделе «Сайты»/«Дизайн-контур»), `blog/README.md` (подраздел «Движение»), `docs/superpowers/specs/2026-12-01-cinematic-showcase-motion-design.md` (статус «реализовано»), `docs/superpowers/plans/2026-12-01-cinematic-showcase-motion.md` (чекбоксы)

- [ ] **Step 1: Document** токены, правила (9 пунктов контракта из исследования, п. 5.3), гварды, команду замера и стоп-критерии.
- [ ] **Step 2: Full verification** — `npx vitest run` и `npx tsc --noEmit` в hub и blog; оба build + `node scripts/merge-blog.mjs`; `python scripts/measure-motion.py --out docs/superpowers/research/motion-final-2026-12-01.json`; сравнить с базой по порогам.
- [ ] **Step 3: Commit** → `docs(motion): AGENTS/README, итоговые метрики`. PR — по слову владельца.

## Стоп-критерии (применяются в конце каждой задачи с замером)

LCP: хуже базы > 100 мс или > 2,5 с · CLS: +0,005 к базе или > 0,1 · INP: > 200 мс или +30 мс к базе · JS gzip: рост > 0 на задачах 1–4 (только CSS), видео — не JS · `anim_max` > 6 · `reduce_transform` > 0 · регресс контраста. Нарушение → откат задачи, пороги не подкручиваются.
