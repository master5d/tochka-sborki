# «Дорогой медленный» моушн-дизайн для mamaev.coach — рисерч

Дата: 2026-12-01. Все URL открыты 2026-12-01 (дата доступа), если не указано иное. Автор: агент (Claude), по запросу владельца. Кодовых изменений в репо нет.

Пометки: **[источник]** — число/факт взят из открытой страницы; **[замер]** — мой замер 2026-12-01 (Playwright + Edge, скрипт в scratchpad сессии, не в репо); **[расчёт]** — посчитано мной по формулам; **[вывод]** — моя интерпретация, не источник; **[не проверено]** — не удалось подтвердить.

## 0. Итог в восьми строках

1. «Дорогой медленный» = не долгие анимации, а **быстрый старт + длинный мягкий хвост** (кривые expo/quint-out), **мало движущегося одновременно**, **паузы** и **одна повторяемая система кривых/длительностей**. По расчёту: при `cubic-bezier(0.16,1,0.3,1)` и 800 мс половина пути проходится за ~82 мс, 90% за ~263 мс [расчёт, п. 1.3]. Глаз получает отклик в пределах порога «мгновенно» (0,1 с, NN/g), а «медленным» остаётся только затухание.
2. Источники расходятся: NN/g — «избегать ≥500 мс» (ощущается как drag), Emil Kowalski — «<300 мс для частых UI-действий», Material 3 — до 1000 мс для крупных переходов, Carbon — до 700 мс. Разрешение: длинные (600–1000 мс) — только для **редких, неблокирующих, однократных** моментов (появление секции, hero); интерактив — ≤240 мс.
3. На нашем стеке почти всё нужное делается **чистым CSS без зависимостей**: `animation-timeline: view()` (Baseline 2026: Chrome 115, Firefox 159, Safari 26), `@view-transition` для жёстких навигаций hub↔blog, токены `--motion-*`. Библиотеки (Motion/GSAP/Lenis) на первом этапе не нужны.
4. Smooth scroll-библиотека (Lenis) — **не рекомендую**: тон сайта «чтение важнее эффекта», Thoughtworks Radar помечал доступность как риск, NN/g описывает scroll-jacking как угрозу контролю и задачам.
5. GSAP теперь бесплатен целиком (лицензия Webflow от 2025-04-30), но весит 73 КБ min (core) + 45 КБ (ScrollTrigger); для наших задач не окупается.
6. Видео-артефакт (а не CSS/JS) уместен для hero-петли «с кинематографичным» материалом, OG-видео и соц-клипов; петля >5 с рядом с контентом требует кнопки паузы (WCAG 2.2.2).
7. Предлагаю бюджет: 0 КБ нового JS на этапе 1, CLS Δ=0, LCP не хуже +100 мс (лаб-медиана), INP ≤200 мс, одна «главная» анимация на экран, ≤6 одновременно движущихся элементов. Стоп-критерии — п. 5.6.
8. Что уже есть на сайте (п. 5.1): на «полу» (neolab) движения почти нет, богатая моушн-система живёт на `/cover/<id>/` (noindex). Дубль не предлагаю.

---

## 1. Что отличает «дорогой медленный» моушн от «дешёвого быстрого»

### 1.1. Сравнение по признакам

| Признак | «Дешёвый быстрый» | «Дорогой медленный» | Основание |
|---|---|---|---|
| Профиль скорости | linear / дефолтный `ease`, равномерно | резкий старт, длинный хвост (out-кривые крутых степеней) | п. 1.3 расчёт; NN/g: «избегать linear» |
| Одновременность | всё на экране движется сразу | одна ведущая, остальное статично или вторично | [вывод] + Apple HIG «purposefully, without overshadowing» |
| Паузы | нет, непрерывный поток | статичные «опорные» кадры, пауза между актами | [вывод]; Linear: «most of what makes software feel good is what you aren't likely to see» |
| Одна система | каждый компонент со своей кривой | 1–2 кривые и 4–5 длительностей на весь сайт | Stripe: ease-out-quart в 44 из 68 объявлений шести самых частых кривых (замер, п. 4); Linear: `.32,.72,0,1` 11 раз |
| Расстояние | 50–100 px, «влетает» | 8–24 px, «проявляется» | Next.js guide: 10 px slide-y, 60 px только для направленной навигации |
| Тип свойств | top/left/width | transform + opacity | web.dev animations-guide |
| Отклик на ввод | задержка перед реакцией | 0 мс до первого изменения, медленно только «оседание» | NN/g 0,1 с; INP ≤200 мс |
| Уважение к чтению | текст «играет» | текст появляется один раз и стоит | WCAG 2.3.3; NN/g Scrolljacking |

### 1.2. Длительности по ролям (диапазоны в мс, с разбросом источников)

| Роль | Диапазон источников (мс) | Кто что говорит | Рекомендация для нас |
|---|---|---|---|
| Hover / press / цвет | 50–200 | Carbon fast-01/02 = 70/110; M3 short1–4 = 50/100/150/200; NN/g ≈100 для простой обратной связи; Josh Comeau: вход 125–150, выход 450; Brittany Chiang (замер CSS): 50–175 | **120** вход; выход можно длиннее (**240–400**) — приём Comeau |
| Малые раскрытия (меню, dropdown) | 150–300 | Carbon moderate-01/02 = 150/240; M3 medium1–2 = 250/300; NN/g 200–300 для модалок; Next.js guide: exit 150, fade-in 210 | **240** открытие, **160** закрытие |
| Появление секции / карточки (scroll reveal, один раз) | 300–1000 | Carbon slow-01 = 400; M3 medium4–long2 = 400–500; Next.js morph/slide = 400; наш `.quest-reveal` = 400; NN/g: 400 — потолок для крупных движений, ≥500 «drag»; Emil: <300 для частого | **600–800** с expo/quint-out (редкое, неблокирующее) — осознанное отступление от NN/g, см. 1.3 |
| Смена страницы / view transition | 300–700 | Next.js guide: 150 exit + 210 enter (fade), 400 slide; M3 long1–extra-long1 = 450–700; Carbon slow-02 = 700 (затемнение фона) | **300–400** суммарно; на дольше не растягивать: страница уже загружается |
| Hero (один раз при загрузке) | 600–1200 | наш `quest-word-land` = 780; M3 extra-long4 = 1000; Active Theory CSS: 1500 [замер, лексически] | **800–1000**, играть один раз, не блокировать LCP |
| Смена темы | не стандартизовано | [не проверено]: нет проверенного источника | **0–200** (цвет/opacity не считаются «motion animation» по WCAG 2.3.3, п. 3.2) |

Источники: Carbon https://carbondesignsystem.com/elements/motion/overview/ ; M3 токены (material-web v0_192) https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss ; NN/g https://www.nngroup.com/articles/animation-duration/ ; Emil https://emilkowal.ski/ui/great-animations ; Comeau https://www.joshwcomeau.com/animation/css-transitions/ ; Next.js https://nextjs.org/docs/app/guides/view-transitions (lastUpdated 2026-11-18).

**Противоречие, которое нельзя усреднять.** NN/g: «Avoid 500 ms and above, which feels like a drag». M3 даёт токены до 1000 мс. Stripe-блог: «in most cases you'll want to stay under 500 milliseconds» (https://stripe.com/blog/connect-front-end-experience). Эти правила относятся к **частым интерактивным** анимациям; «дорогой» тон на сайте-лендинге строится на **редких** крупных моментах. [вывод] Условие, при котором ≥600 мс не воспринимается как лаг: движение стартует мгновенно (см. 1.3) и не блокирует ввод.

### 1.3. Кривые (cubic-bezier) и что они делают со временем

Значения из первоисточников: easings.net (репо ai/easings.net, `src/easings.yml`), Material 3, IBM Carbon.

| Название | cubic-bezier | Источник |
|---|---|---|
| easeOutQuad | 0.5, 1, 0.89, 1 | https://raw.githubusercontent.com/ai/easings.net/master/src/easings.yml |
| easeOutCubic | 0.33, 1, 0.68, 1 | там же |
| easeOutQuart | 0.25, 1, 0.5, 1 | там же |
| easeOutQuint | 0.22, 1, 0.36, 1 | там же |
| easeOutExpo (по easings.net) | 0.16, 1, 0.3, 1 | там же |
| easeOutExpo (классический Penner, по поиску) | 0.19, 1, 0.22, 1 | gist crswll / ics.media (через поиск, страницы не открывал полностью) |
| easeInOutQuart | 0.76, 0, 0.24, 1 | easings.net yml |
| easeInOutExpo | 0.87, 0, 0.13, 1 | easings.net yml |
| M3 emphasized / standard | 0.2, 0, 0, 1 | material-web v0_192 |
| M3 emphasized-decelerate | 0.05, 0.7, 0.1, 1 | там же |
| M3 emphasized-accelerate (выход) | 0.3, 0, 0.8, 0.15 | там же |
| M3 standard-decelerate | 0, 0, 0, 1 | там же |
| Carbon expressive entrance | 0, 0, 0.3, 1 | Carbon motion overview |
| Carbon productive entrance / exit | 0, 0, 0.38, 0.9 / 0.2, 0, 1, 0.9 | там же |

**Разнобой имён:** для одного и того же слова «expo» есть два набора чисел (0.16,1,0.3,1 против 0.19,1,0.22,1); поиск также указывает, что `0.16,1,0.3,1` называют «Linear's ease-out-quint» в одной статье [не проверено, вторичный источник]. В токенах называть по роли (`--motion-ease-reveal`), а не по «expo».

**Расчёт [расчёт]:** время (в % от длительности) до достижения доли пути, численно, бисекцией по кривой Безье:

| Кривая | 50% пути | 90% | 98% |
|---|---|---|---|
| linear | 50,0% | 90,0% | 98,0% |
| CSS ease-out (0,0,.58,1) | 34,2% | 74,0% | 89,1% |
| M3 standard (.2,0,0,1) | 20,0% | 53,9% | 77,2% |
| Linear-сайт (.32,.72,0,1) | 16,0% | 36,6% | 62,8% |
| easeOutQuart (.25,1,.5,1) | 15,7% | 44,0% | 64,3% |
| easeOutQuint (.22,1,.36,1) | 13,1% | 37,4% | 57,8% |
| easeOutExpo (.16,1,.3,1) | 10,2% | 32,9% | 54,2% |
| M3 emph-decel (.05,.7,.1,1) | 6,2% | 35,9% | 65,4% |

Пример: 800 мс на `.16,1,.3,1` — 50% за ~82 мс, 90% за ~263 мс, последние 2% тянутся ещё ~370 мс. Первый заметный сдвиг приходится в окно «мгновенно» (0,1 с по NN/g: https://www.nngroup.com/articles/response-times-3-important-limits/). Именно поэтому «медленно» ≠ «тормозит». [вывод]

### 1.4. Stagger, расстояние, количество одновременного

- **Интервал между элементами.** Flutter staggered menu: 50 мс; Chrome modern-web-guidance: `--stagger-time: 0.1s` при `fade-in 0.4s` (https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/dynamic-sibling-animations); сводка поиска из вторичных страниц: 30–80 мс на элемент, суммарный stagger выше ~600–700 мс делает последние элементы «опаздывающими» (skill-wiki.github.io, instagit.com — вторичные, [не проверено]). **Рекомендация:** 60–100 мс, суммарно ≤480 мс (cap по числу элементов).
- **Расстояние.** Next.js guide: `translateY(10px)` для reveal, 60 px только для направленной навигации, «enough to communicate direction without making the user track a fast-moving element». Наш `.quest-reveal`: 12 px; hero-слова: 0.42em + rotate(-2deg). **Рекомендация:** 8–24 px, без rotate/scale крупных объектов (MDN: scaling/panning large objects — вестибулярные триггеры).
- **Одновременность.** Единого числа в источниках нет [не проверено]. Принцип из Apple HIG: motion «supporting the experience without overshadowing it», «avoid motion on frequent interactions» (https://developer.apple.com/design/human-interface-guidelines/motion — страница через JSON-эндпоинт developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.json). [вывод] Предлагаемый лимит: ≤6 одновременно движущихся элементов в viewport, одна «главная».
- **Пауза и тишина.** Источник — принцип Linear («pruning», «most of what makes software feel good is what you aren't likely to see», https://linear.app/now/behind-the-latest-design-refresh), тут нет чисел. [вывод] Практически: между reveal соседних блоков — естественная прокрутка, а не каскад; hero играет один раз и замирает.

### 1.5. Scroll-linked vs scroll-triggered

| | scroll-triggered | scroll-linked (`view()` / `scroll()`) |
|---|---|---|
| Что делает | по условию (IntersectionObserver / `view()` с коротким диапазоном) запускает проигрывание за время | прогресс анимации = позиция скролла |
| Ощущение | «событие», один раз, спокойно | «привязано к руке», легко становится параллаксом |
| Риск | малый | вестибулярный (WCAG 2.3.3 прямо называет параллакс), «scrubbing» отвлекает от чтения |
| Для чтения | подходит | только вне текстовых колонок |
| Реализация без JS | IntersectionObserver — JS ~0,3 КБ; либо `animation-timeline: view()` + `animation-range: entry 0% entry 40%` | `animation-timeline: view()/scroll()` |

Chrome (https://developer.chrome.com/docs/css-ui/scroll-driven-animations, статья 2023-05-05): scroll- и view-timeline подключены к Web Animations/CSS, могут идти **вне основного потока**; анимировать `transform`, а не `width`; `animation-duration` должен быть `auto`; `animation-timeline` объявлять после шортхенда `animation`. Диапазон-пример: `animation-range: entry 25% cover 50%`. Вывод для нас: reveal делаем **scroll-triggered по смыслу, но через `view()`-диапазон `entry 0% entry 35%`** (анимация «доезжает» к моменту, когда блок вошёл на треть) — без JS и без IntersectionObserver.

### 1.6. Параллакс «в меру»

WCAG 2.3.3 называет parallax «common non-essential example» (https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html). Наш hero уже дрейфует ≤85% поверхностного запаса (11% по каждому краю, `quest.css`/`lib/quest/drift.ts`). [вывод] Для «пола» — **параллакса нет** (статичный фон); на `/cover/` — оставить как есть, он уже под `no-preference`.

### 1.7. Маскированный reveal текста

Паттерн: контейнер строки `overflow: clip` (или `clip-path`), внутри строка `translateY(100%) → 0`. Codrops-кейс Joffrey Spitzer (Astro + GSAP): абзацы — построчно, заголовки — по символам, `autoSplit: true` (пересборка при ресайзе) — по сниппету поиска, страница отдала 403, [не проверено по первоисточнику]: https://tympanus.net/codrops/2026/02/18/joffrey-spitzer-portfolio-a-minimalist-astro-gsap-build-with-reveals-flip-transitions-and-subtle-motion/. Для RU: построчный/пословный, не посимвольный (длинные слова, переносы, screen reader). Наш `quest-title-word` уже пословный.

### 1.8. Smooth scroll и когда он вредит

- Lenis (README): оборачивает нативный скролл, `respectReducedMotion` по умолчанию `true` (при reduce `lerp`=1), якоря по умолчанию **блокируются** (нужен `anchors: true`), нет CSS scroll-snap, потолок 60 fps в Safari и 30 fps в low power mode, не работает поверх iframe (https://github.com/darkroomengineering/lenis, v1.3.30 по README).
- Thoughtworks Radar (октябрь 2024, кольцо Assess; блип снят с текущего выпуска): «can have issues with accessibility… needs careful implementation» (https://www.thoughtworks.com/radar/languages-and-frameworks/lenis).
- GitHub issue #107 к Lenis: нативный скролл (полоса, клавиатура) блокируется во время анимации — по поисковой выдаче, страницу не открывал [не проверено] (https://www.github.com/darkroomengineering/lenis/issues/107).
- NN/g «Scrolljacking 101»: «significant threats to user control and freedom, discoverability, attention, efficiency, and task success»; хуже всего, когда меняется скорость скролла **и** надо читать текст; в исследовании все посетители страницы Crypto.com с scrolljacking были дезориентированы (https://www.nngroup.com/articles/scrolljacking-101/ — по выдаче поиска, сама статья не открывалась).
- У нас уже есть `scroll-behavior: smooth` под `prefers-reduced-motion: no-preference` (globals.css) и `#hero { scroll-margin-top }` — этого хватает для «мягких» якорей и оглавления. Вред smooth-scroll библиотеки для нас: липкое оглавление, якоря, мега-меню, чтение длинных постов.

---

## 2. Технологии для нашего стека (Next ^16.3.8 / React ^19.2.6, static export)

Зависимости hub сейчас: next, react, next-themes, radix (dialog/label/slot), tailwindcss 4, lucide-react, clsx, @desops/ui-kit — анимационных библиотек **нет** (`hub/package.json`, прочитан 2026-12-01).

| Технология | Вес (KB) и дата замера | Поддержка / лицензия | INP / LCP / CLS | Static export | reduced-motion | Цена внедрения |
|---|---|---|---|---|---|---|
| **CSS scroll-driven animations** (`animation-timeline: view()/scroll()`, `animation-range`) | 0 | BCD: Chrome 115, Firefox 159, Safari 26 (Edge/Opera/Android — «mirror»); MDN-баннер: «Baseline 2026, Newly available… since October 2026». [источник] | Может идти вне основного потока (Chrome docs, 2023); transform/opacity не дают CLS | да, чистый CSS | оборачиваем `@media (prefers-reduced-motion: no-preference)`; `@supports (animation-timeline: view())` как прогрессивное улучшение | **S** |
| **View Transitions: cross-document** (`@view-transition { navigation: auto }`) | 0 | BCD: Chrome 126, Firefox 162, Safari 18.2; обе страницы должны opt-in, один origin; навигации «через браузерный UI» (адрес, закладки, reload) исключены; при >4 с навигации Chrome пропускает переход (TimeoutError); `rel=expect blocking=render` — осторожно, влияет на CWV [источник Chrome docs] | рискованно для LCP, если добавлять `rel=expect`; без него — нейтрально [вывод] | да (MPA-навигации). **Нюанс [вывод]:** внутри Next мягкие переходы по `<Link>` не перезагружают документ, значит cross-doc сработает на жёстких переходах, в первую очередь hub ↔ `/blog` (разные аппы) | в `@media (prefers-reduced-motion: reduce)` ставить `animation-duration: 0s` на `::view-transition-*` (приём из гайда Next) | **S** (2 CSS-правила × 2 аппа) |
| **View Transitions: same-document + React `<ViewTransition>`** | 0 (в React) | MDN: «Baseline 2025, Newly available since October 2025» для `startViewTransition`. Next.js guide: «View transitions work in the App Router with no configuration. React 19.3 includes the `<ViewTransition>`» — а у нас `react ^19.2.6` → **совместимость не проверена**; в докe `viewTransition` в `next.config` помечен experimental, и в выдаче поиска расходится его место в конфиге (top-level против `experimental`) | Next: «keep transitions short», слой `::view-transition` перехватывает клики — `pointer-events: none` | **не проверено** с `output: 'export'` | гайд даёт `animation-duration: 0s !important` на `::view-transition-*` | **M**, пока React 19.3 не подтверждён |
| **Motion** (бывш. framer-motion), пакет `motion` 14.14.0 | Docs (react-reduce-bundle-size): `motion` 43 kb, `LazyMotion`+`domAnimation` +24 kb, `domMax` +38 kb, `m` ≈5 kb, `useAnimate` mini 3,3 kb / hybrid 23 kb (единицы «kb» в доке не уточнены: min или gzip — [не проверено]). Bundlephobia (весь пакет, без tree-shaking): 187,9 KB min / 64,3 KB gzip | MIT [не проверено в этой сессии] | JS-слой: добавляет парс; INP зависит от того, где крутится | client components, `"use client"` | у библиотеки есть `useReducedMotion`/`MotionConfig` [не проверено] | **M** (+ 3–24 KB) |
| **GSAP** 3.15.1 (npm latest) | jsdelivr 3.15.1, min-файлы: gsap.min.js 73 357 B, ScrollTrigger 44 683 B, SplitText 7 955 B, Flip 25 596 B. Bundlephobia 3.13.0: 70 111 B min / 27 206 B gzip | **Лицензия:** «Standard no-charge», действует с 2025-04-30 (правка 2025-05-30); коммерческое использование бесплатно, включая SplitText/MorphSVG; запреты: конкурирующие no-code-аниматоры (против Webflow), реверс-инжиниринг, удаление notice; Webflow может менять условия (https://gsap.com/community/standard-license/) | main-thread; ScrollTrigger слушает скролл (в отличие от CSS-timelines) | да | `gsap.matchMedia()` [не проверено в этой сессии] | **M–L** |
| **Lenis** 1.3.30 | bundlephobia: 22 375 B min / 6 304 B gzip | MIT | меняет ощущение скролла; Safari 60 fps cap | да | `respectReducedMotion: true` по умолчанию [источник README] | **S** по коду, **высокая** цена по UX/доступности — не рекомендую |
| **Locomotive Scroll** | **не проверено** | — | — | — | — | — |
| **Lottie** (`lottie-web` 5.13.0) | bundlephobia: 305 885 B min / 76 789 B gzip | — | рендерер в main thread; DOM/SVG | да | вручную (`prefers-reduced-motion` → статичный кадр) | **M** |
| **Rive** (`@rive-app/canvas` 2.56.0) | bundlephobia: 365 568 B min / 90 225 B gzip (JS-часть; вес `.wasm`/`.riv` — **не проверено**) | — | canvas | да | вручную | **M–L** |
| **three** 0.187.0 | bundlephobia: 742 263 B min / 185 679 B gzip | MIT [не проверено] | WebGL: тяжелее всего для батареи | да | вручную | **L** |

Источники весов: https://motion.dev/docs/react-reduce-bundle-size ; https://bundlephobia.com/api/size?package=… (gsap@3.13.0, lenis, motion, lottie-web, three, @rive-app/canvas); https://data.jsdelivr.com/v1/packages/npm/gsap@3.15.1?structure=flat ; https://registry.npmjs.org/gsap/latest ; поддержка CSS — https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/animation-timeline.json , https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/at-rules/view-transition.json , https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline , https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition ; https://developer.chrome.com/docs/web-platform/view-transitions/cross-document .

Замечания:
- Цифры bundlephobia — **весь вход пакета**, не tree-shaken-сборка Next; реальный вклад определяется только `next build` + анализатором [не проверено для нашего кода].
- caniuse.com отдал страницу без данных (JS), поэтому поддержка взята из BCD (репо MDN) и баннеров MDN, а не из caniuse.
- **«Дорого» ≠ тяжело.** Замер [замер] (п. 4): Ink & Switch — вообще ноль CSS-переходов и ноль анимаций; Brittany Chiang — 0 запущенных анимаций после загрузки, 29 КБ CSS; Linear — без внешних анимационных библиотек (по глобалам `gsap`/`lenis`/`THREE`/`lottie` не найдены) при заметном «качестве движения»; Stripe — 74 скрипта и 595 КБ CSS. Ощущение создаёт дисциплина, а не вес.

---

## 3. Доступность и производительность как бюджет

### 3.1. Нормативка

| Критерий | Уровень | Суть | Следствие |
|---|---|---|---|
| WCAG 2.2.2 Pause, Stop, Hide | A | движущееся, начинающееся автоматически, >5 с, рядом с другим контентом — нужна пауза/стоп/скрытие; исключение — essential; прелоадер «единственное на странице» допустим | зациклённые hero-петли и видео требуют кнопки паузы; мигающий курсор `.nl-cursor` (1,1 с бесконечно) формально под критерий попадает — см. п. 5.1 |
| WCAG 2.3.3 Animation from Interactions | AAA | motion animation, вызванную взаимодействием, можно отключить; цвет/opacity «motion» не считаются, если не меняют размер/форму/позицию; техника C39 = `prefers-reduced-motion` | для AAA не обязательно, но берём как цель |
| WCAG 2.3.1 Three Flashes | A | не более 3 вспышек в секунду | glitch-анимация 404 — проверить [не проверено] |
| MDN `prefers-reduced-motion` | — | Baseline widely available с января 2020; «scaling or panning large objects can be vestibular motion triggers»; пример заменяет scale-пульс на opacity | при reduce убираем **перемещения/масштаб/параллакс**, оставляем **opacity и цвет** |
| Next.js guide | — | направленные слайды — «most common trigger for motion sensitivity»; «more refined approach preserves crossfades» | см. 3.2 |
| Apple HIG | — | «Make motion optional», «Let people cancel motion», «avoid adding motion to UI interactions that occur frequently» | кнопки не ждут окончания анимации |

Источники: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html ; https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html ; https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion ; https://developer.apple.com/design/human-interface-guidelines/motion .

### 3.2. Что отключать при `prefers-reduced-motion: reduce`, что оставлять

- **Отключать:** translate/scale больших блоков, параллакс, направленные слайды страниц, scroll-linked привязку, автозапуск видео-петель (показывать постер + кнопку «воспроизвести»), per-word стаггер.
- **Оставлять:** смену opacity (до ~200 мс), смену цвета/фона, фокус-кольца, индикатор состояния. Это поведение уже принято у нас в `.quest-reveal`: при reduce — видим сразу, без движения.
- Использовать `@media (prefers-reduced-motion: no-preference)` как **условие включения** (как сделано в `globals.css` и `quest.css`), а не «reduce → выключить»: безопаснее, если медиазапрос не поддержан.

### 3.3. Производительность

- **compositor-only:** `transform`, `opacity` (web.dev animations-guide: в тесте `top/left` дали ~50% пропущенных кадров, `transform` ~1%): https://web.dev/articles/animations-guide .
- **will-change:** «use sparingly», для постоянно меняющихся; для редких — добавлять перед изменением, снимать после (там же). В `quest.css` `will-change: transform` стоит постоянно на hero-сцене, пластинах, медальонах — на `/cover/` допустимо, на «полу» не повторять.
- **CLS:** transform-анимации не считаются сдвигами (https://web.dev/articles/cls); пороги CLS: good ≤0,1, poor >0,25.
- **LCP:** good ≤2,5 с, poor >4,0 с (https://web.dev/articles/lcp, обновлено 2025-09-04). Hero-анимация не должна откладывать LCP-элемент: не ставить `opacity: 0` на LCP-кандидата без fallback при отсутствии JS.
- **INP:** good ≤200 мс, poor >500 мс, p75 (https://web.dev/articles/inp, обновлено 2025-09-02).
- **Батарея/мобильные:** отдельных проверенных цифр нет [не проверено]. [вывод] Бесконечные анимации, `backdrop-filter` (в globals.css шапка уже на нём) и WebGL — главные расходники; пауза анимаций вне viewport.
- **Порог «подвисло»:** NN/g: 0,1 с — «мгновенно», 1 с — предел непрерывности мысли (https://www.nngroup.com/articles/response-times-3-important-limits/); INP ≤200 мс. [вывод] Любая реакция на клик/тап/клавишу должна дать первый видимый сдвиг ≤100 мс, иначе «лаг»; reveal на скролле порогу не подчиняется (это не ответ на ввод).

### 3.4. Предлагаемый бюджет [вывод, не норма]

| Параметр | Значение | Обоснование |
|---|---|---|
| Новый JS на этапе 1–2 | 0 КБ | всё на CSS |
| Новый JS на этапе 3 (если вообще) | ≤ +10 КБ gzip, только на страницах, где нужен | ориентир: Motion mini 3,3 kb; GSAP core 27 KB gzip уже не вписывается |
| Одновременно движется в viewport | ≤6 элементов; одна «главная» анимация на экран | Apple HIG «без перегруза»; число — моё |
| Свойства анимации | только `transform`, `opacity` (+ `clip-path` для масок, проверить) | web.dev |
| CLS | Δ = 0 (не больше +0,005 к базе) | порог good 0,1 |
| LCP (лаб, мобильный троттлинг) | не хуже +100 мс от базы, абсолютно ≤2,5 с | порог good 2,5 с |
| INP (лаб, Event Timing) | ≤200 мс, не хуже +30 мс от базы | порог good 200 мс |
| Бесконечные анимации | 0 на «полу»; на контентных страницах — запрещены | WCAG 2.2.2 |
| Длина бегущей анимации после ввода | первый сдвиг ≤100 мс | NN/g |

---

## 4. Примеры (8) — замеры CSS и источники

**Метод замера [замер, 2026-12-01]:** скрипт Playwright 1.60 (Edge, headless, 1440×900) загружает страницу, скачивает все `<link rel=stylesheet>`, считает лексическую частоту значений времени (`ms`/`s`) и `cubic-bezier(...)`, ищет `prefers-reduced-motion`, `animation-timeline`, `view-transition`, проверяет глобалы `gsap`/`ScrollTrigger`/`THREE`/`lottie`, класс `lenis`, число `<canvas>`/`<video>`, `document.getAnimations().length` до и после прокрутки колесом. **Ограничения:** частота в CSS ≠ реальное использование; JS-анимации (WAAPI, GSAP, Framer) по CSS не видны; бандлированные внутренние переменные библиотек не видны; сайты меняются; `reduced-motion` может обрабатываться в JS. Проверка кода/видео живьём не делалась.

| # | Сайт | Тип | Что в движении (по замеру/источнику) | Взять как принцип | Не брать |
|---|---|---|---|---|---|
| 1 | https://linear.app/ | продукт-студия | Частые длительности: 160 (44×), 200 (32×), 120 (21×), 100, 400, 500; кривая **(.32,.72,0,1)** 11×; `prefers-reduced-motion` и `view-transition` в CSS; внешних библиотек не найдено; на загрузке `getAnimations()` = 85 [замер]. Текстовая философия: «most of what makes software feel good is what you aren't likely to see… If most people don't immediately notice what changed, that's probably a good sign» (https://linear.app/now/behind-the-latest-design-refresh) | одна «фирменная» кривая, короткие интервалы, сдержанность | 85 одновременных анимаций [замер] — противоречит нашему бюджету; тон продукта быстрый, не «медленный» |
| 2 | https://stripe.com/ | финтех | Кривые: **(.25,1,.5,1)** 44×, (.4,0,.2,1) 8×, (.33,1,.68,1) 5×, (.16,1,.3,1) 4×; длительности 300 (61×), 150, 500; в CSS есть `animation-timeline` и reduced-motion; 74 скриптов, 595 КБ CSS [замер]. Блог Connect: IntersectionObserver срабатывает один раз и отключается; декоративные анимации отключаются при Reduce Motion; фича-детект; «under 500 ms» (https://stripe.com/blog/connect-front-end-experience) | ease-out-quart как «системная» кривая; scroll-reveal один раз; fallback по фичам | вес страницы; WebGL-градиент; масштаб команды |
| 3 | https://joshwcomeau.com/ | личный бренд, обучение | Длительности 300 (24×), 500 (23×), 400 (18×); кастомные кривые, в т.ч. с overshoot (0,.67,.6,1.24); reduced-motion и `view-transition` в CSS. Блог-гайд: вход 125–150 мс, выход 450 мс; задержка закрытия 300 мс для меню (https://www.joshwcomeau.com/animation/css-transitions/) | асимметрия вход/выход, `transition-delay` для меню | пружинящие кривые с overshoot — это игривый бренд, не «дорогой» тон |
| 4 | https://brittanychiang.com/ | личное портфолио | 150 мс (8×), Material-кривые (.4,0,.2,1); reduced-motion в CSS; после загрузки 0 анимаций; `scroll-smooth` [замер] | премиальность через сдержанность, статика как ответ | ничего вредного; мало иерархии движения для hero |
| 5 | https://www.inkandswitch.com/ | исследовательская лаборатория | В CSS нет ни одного значения `ms/s`, нет `cubic-bezier`; один `<canvas>` [замер; навигация по networkidle упала по таймауту, данные получены после] | тон «лаборатории» держится типографикой и воздухом; ближе всего к neolab | отсутствие любой обратной связи на hover — нам нужен базовый hover/фокус |
| 6 | https://rauno.me/ | личный сайт design engineer | Кривая (.2,.8,.2,1), длительности 250/350/500/800; нет библиотек; reduced-motion в CSS не найден [замер] | одна тонкая кривая, мало, но точно | отсутствие reduced-motion в CSS — не повторять |
| 7 | https://www.landonorris.com/ (OFF+BRAND; Awwwards: Site Of The Year 2025 в сетке, на карточке сайта — SOTD, **метки противоречат**, по выдаче поиска) | персональный бренд спортсмена | **Lenis** (классы `lenis lenis-smooth` на `<html>`), **21 `<canvas>`**, кривая **(.19,1,.22,1)**, 100 мс ×34; `prefers-reduced-motion` в CSS **не найден** [замер; в JS мог быть — не проверено] | expo-out как «дорогой» профиль; плавный скролл как ощущение | 21 canvas, smooth-scroll, отсутствие reduced-motion в CSS — всё против нашего бюджета |
| 8 | https://activetheory.net/ | WebGL-студия | Не дошла до `networkidle` за 35 с (тяжёлая загрузка); значения 1500 мс (4×), 9000 мс; кривая (.17,.4,.02,.99); 2 `<video>`, 1 `<canvas>`; reduced-motion в CSS не найден [замер] | пример «дорого = production value»: как контр-пример для нашего бюджета | всё: время загрузки, WebGL, отсутствие reduced-motion |

Дополнительные вторичные материалы (страницы Codrops отдали 403, сведения — из выдачи поиска, [не проверено]): Thibault Guignand — Lenis синхронизирован с тикером GSAP; Joffrey Spitzer — построчный reveal абзацев и посимвольный заголовков; Arnaud Rocca — GSAP-система плюс fluid WebGL (https://tympanus.net/codrops/2026/03/31/arnaud-roccas-portfolio-from-a-gsap-powered-motion-system-to-fluid-webgl/). Для принципов «частота важнее украшения» — Emil Kowalski: «Never animate keyboard-initiated actions», Raycast без анимаций «still feels right» (https://emilkowal.ski/ui/great-animations).

Прямой вывод из таблицы: у сайтов «ближе к нашему случаю» (личные бренды и лаборатории: Ink & Switch, Brittany Chiang, Comeau, Rauno) моушна **мало, он настроен и одной семьи кривых**. Тяжёлые WebGL-сайты — другой жанр (шоукейс/реклама).

---

## 5. Применение к mamaev.coach

### 5.1. Что уже есть (чтобы не дублировать)

Прочитано 2026-12-01: `hub/app/globals.css`, `hub/themes/quest.css`, `hub/themes/neolab.css`, `hub/components/not-found-page.tsx`, `hub/components/quest/use-parallax.ts` (частично), `AGENTS.md`. Quest-компоненты (`hero-title`, `detour-curtain`, `scene-plates`, `outcome-reveal`, `use-scroll-mood`) целиком не читал.

| Где | Что | Параметры | reduced-motion |
|---|---|---|---|
| `globals.css` | `scroll-behavior: smooth` на `html, body` | нативный | только в `no-preference` (комментарий Round 2: призрак от mid-scroll кадров под sticky/backdrop-filter шапкой) |
| `quest.css` | `.quest-reveal` (IO-дозор: `data-armed` → `.is-in`) | opacity + translateY(12px), 400 мс `ease` | только в `no-preference`; в покое всё видно |
| `quest.css` | hero-слова `quest-word-land` (`--d` — задержка на слово) | 780 мс, `cubic-bezier(0.2,0.75,0.15,1)`, translate 0.42em + rotate(-2deg), играет один раз | только `no-preference` |
| `quest.css` | hero drift (`--px-y`, `useHeroDrift`), медальоны (`--px-x`, ≤32 px), land-плиты (`--px-land`, scale) | translate3d, `will-change: transform` | `no-preference`; в JS есть `matchMedia('(prefers-reduced-motion: reduce)')` |
| `quest.css` | pinned-backdrop (sticky сцена, `--pan`), шторка `--wipe-left` (clip-path) | scroll-linked через JS | JS + CSS |
| `quest.css` | `.quest-path-choice` 150 мс ease; `.quest-scene__quip` opacity 300 мс | transition | `no-preference` |
| `neolab.css` | `.nl-cursor` мигает `steps(1)` 1,1 с infinite | opacity | `@media (prefers-reduced-motion: reduce) { animation: none }` |
| `neolab.css` | `.nl-card` transition border-color/background-color **0.4s** (ease по умолчанию) | цвет | **без** гейта — допустимо: цвет не считается motion (WCAG 2.3.3) |
| `not-found-page.tsx` | glitch 404: skew + clip-path, 5 с infinite, mix-blend-mode | transform/clip-path | есть `animation: none` под reduce; WCAG 2.2.2: бесконечная анимация >5 с рядом с контентом без паузы — риск [не проверено, нужна оценка] |
| `vendor/desops-ui-kit` | `transition-all`, `duration-mui-standard` (morphing-card), `theme-toggle` | — | не проверялось |
| `blog` | `subscribe-block` opacity 0.2s; `Prologue.module.css` `lead-in` | — | не проверялось |
| Не найдено | View Transitions, `animation-timeline`, анимационные библиотеки, transition в `header-nav`, `about-menu`, `neolab-home`, post-колонках | — | — |

Вывод: на «полу» (neolab) — почти нет движения (hover карточки + курсор); «дорогая» моушн-система развита на `/cover/<id>/` (noindex, по AGENTS.md смена обложки — только владельцем через `cover.ps1`). Все предложения ниже — для «пола» и блога.

### 5.2. Карта «где двигать, где нет»

| Поверхность | Двигаем | Не двигаем | Класс |
|---|---|---|---|
| Главная neolab `/` (hero + разделы) | однократное появление hero-заголовка и подзаголовка (opacity + 16 px, 800–1000 мс), reveal секций (opacity + 16 px, 700 мс) через `view()`; hover карточек (цвет + 4 px сдвиг стрелки) | курсор `.nl-cursor` — оставить, но заменить на `steps` ограниченное число раз или статику (WCAG 2.2.2); «полевой журнал» (4 числа) — не считать вверх (vanity-подобно, AGENTS.md) | (а) CSS |
| `/intent/` | только появление заголовка, оглавление без движения | текст манифеста — статика; никакого reveal абзацев | (а) CSS |
| `/about/` (neolab-контент) | reveal заголовков секций, мягкая смена фона карточки при hover | фото/биография — статика | (а) CSS |
| `/projects/` + wiki | hover карточек (уже 0.4 s), reveal списка с лимитом stagger ≤480 мс | таблицы реестра, цифры — статика | (а) CSS |
| Пост блога (две колонки) | reveal только заголовка/«Главное»; активный пункт оглавления — смена цвета 120 мс | текст статьи; липкое оглавление не двигаем; никакого scroll-linked в колонке чтения | (а) CSS |
| `/book/` | ничего, кроме focus/hover; iframe календаря не трогать | отзывы-заглушка, форма | статика |
| `/contact/` | hover/focus, состояние отправки | форма, mailto-черновик | статика |
| Шапка / sticky-меню | прозрачность/фон при скролле (≤200 мс) — если нужно | позиция шапки — не анимировать (`position: sticky`), backdrop-filter — не анимировать | (а) CSS |
| Мега-меню «О нас» | открытие: opacity + 8 px, 240 мс; закрытие 160 мс; `transition-delay` закрытия ~300 мс против «срабатывания» при уходе курсора (приём Comeau) | при клавиатурном открытии — без анимации (Emil: клавиатура не анимируется) | (а) CSS |
| Переключатель темы | мгновенный или ≤200 мс crossfade цвета | не использовать полноэкранный view-transition (шапка с backdrop-filter, мега-меню) | (а) |
| Переход между страницами | `@view-transition { navigation: auto }` + 250–350 мс fade для hub ↔ blog (жёсткая навигация); внутри Next — без анимации либо `<ViewTransition>` после проверки React 19.3 | слайды/zoom между страницами; направленные слайды | (а) / (б) для React-варианта |
| Смена языка RU/EN | ничего | — | статика |
| hero-петля / OG-видео / соц-клипы | см. класс (в) | — | (в) видео |

### 5.3. Токены (рекомендуемая спецификация)

Значения — [вывод] на основе п. 1; источники значений даны справа.

```css
:root {
  /* durations */
  --motion-duration-micro:  120ms;  /* hover/press, цвет: Carbon fast-02 110, Comeau 125 */
  --motion-duration-ui:     240ms;  /* меню, раскрытия: Carbon moderate-02 240 */
  --motion-duration-exit:   160ms;  /* выход быстрее входа: Next guide 150, Comeau */
  --motion-duration-reveal: 700ms;  /* scroll reveal один раз (отступление от NN/g ≥500, см. 1.2) */
  --motion-duration-hero:   900ms;  /* один раз при загрузке */
  --motion-duration-page:   300ms;  /* view transition fade */

  /* easings: имена по роли, не по «expo» (разнобой имён, п. 1.3) */
  --motion-ease-ui:       cubic-bezier(0.2, 0, 0, 1);       /* M3 standard */
  --motion-ease-reveal:   cubic-bezier(0.25, 1, 0.5, 1);    /* easeOutQuart; Stripe использует (44×) */
  --motion-ease-hero:     cubic-bezier(0.16, 1, 0.3, 1);    /* easeOutExpo по easings.net */
  --motion-ease-exit:     cubic-bezier(0.3, 0, 0.8, 0.15);  /* M3 emphasized-accelerate */

  /* distances */
  --motion-distance-sm: 8px;    /* меню, hover-сдвиг */
  --motion-distance-md: 16px;   /* reveal блока */
  --motion-distance-lg: 24px;   /* hero-заголовок, максимум */

  /* choreography */
  --motion-stagger:      80ms;  /* 60–100 мс, п. 1.4 */
  --motion-stagger-cap: 480ms;  /* суммарный потолок */
}
@media (prefers-reduced-motion: reduce) {
  :root {
    --motion-distance-sm: 0px; --motion-distance-md: 0px; --motion-distance-lg: 0px;
    --motion-duration-reveal: 200ms; --motion-duration-hero: 200ms; /* только opacity */
    --motion-stagger: 0ms;
  }
}
```

Правила (контракт):
1. Одна «главная» анимация на экран; остальные вторичны (≤6 движущихся элементов).
2. Reveal — один раз; не «играть» повторно при обратной прокрутке (`animation-fill-mode: both`, диапазон `entry`, без `exit`).
3. Никакого scroll-jacking; скорость и направление нативного скролла не менять.
4. Чтение важнее эффекта: тело статьи и абзацы манифеста статичны; reveal разрешён только заголовкам и блокам-обёрткам.
5. Только `transform`/`opacity`; не анимировать `height`, `top`, `width`, `box-shadow`.
6. Реакция на ввод — без задержки; `transition-delay` только на закрытие.
7. Клавиатурные действия (Tab, Enter, Esc) не анимируем.
8. RU и EN — одни и те же токены; stagger считается по cap, а не по числу слов.
9. Тема: цвета при смене не анимируем длиннее 200 мс.

### 5.4. Разбивка по классам

**(а) Чистый CSS, без зависимостей**

| Пункт | Что | Усилие |
|---|---|---|
| A1 | Токены `--motion-*` в `themes/neolab.css` (и копия в blog, как для `model-kit.css` — отдельные копии не пропагируются!) + `prefers-reduced-motion` | S |
| A2 | Reveal секций через `animation-timeline: view()` + `animation-range: entry 0% entry 35%` под `@supports (animation-timeline: view())` и `no-preference`; фолбэк — статика | S–M |
| A3 | Hero-появление (CSS-keyframes, один раз) на neolab hero по образцу `quest-word-land`, но без rotate | S |
| A4 | Мега-меню и dropdown: opacity+8 px, 240/160 мс, delay закрытия | S |
| A5 | Hover-состояния карточек: заменить `0.4s` на токены; сдвиг стрелки 4 px | S |
| A6 | `@view-transition { navigation: auto }` + 250–350 мс cross-fade на hub и blog (жёсткие навигации hub↔blog), с reduce-блоком | S |
| A7 | Устранить `.nl-cursor` как бесконечный (ограничить до N итераций или статика) | S |
| A8 | Проверка glitch 404 на 2.2.2 | S |

**(б) Требует библиотеки / новой зависимости** — на данный момент не предлагается.
- React `<ViewTransition>` для мягких переходов внутри Next: сперва проверить React 19.3 (у нас ^19.2.6) и static export — **M**, не раньше.
- Motion/GSAP — только если появится сценарий, который CSS не покрывает (например, сложный stagger по динамическому списку или Flip-морфинг карточка→страница). Тогда: Motion `m` + `LazyMotion` (≈5 kb + 24 kb по доке), либо просто Web Animations API (0 КБ).
- Lenis — **не рекомендуется**.

**(в) Уместнее видео-артефакт** (HyperFrames — в другом досье, здесь только граница)
- Hero-петля «кинематографичного» материала с контролем (MP4/WebM, `muted playsinline`, poster, кнопка паузы по WCAG 2.2.2 при >5 с; при reduce — постер). У `quest` уже есть loop-видео в `scene-loop.tsx`/`wide-loop.tsx`.
- OG-видео и соц-клипы (Reels/Shorts): артефакт, а не код страницы; CSS/JS-анимация там невозможна.
- Всё, что требует «плёночной» фактуры/композитинга, 3D, дорогих эффектов — рендер в видео вместо WebGL: нет затрат на батарею и INP у посетителя. [вывод]
- Вес видеофайлов под бюджет — **не проверено** (нужны замеры готовых файлов).

### 5.5. Порядок внедрения

1. **Этап 0 — база.** Снять базовые метрики на текущих `/`, `/about/`, `/intent/`, пост блога, RU+EN, light+dark, desktop+mobile (п. 5.6).
2. **Этап 1 — токены + hover/меню** (A1, A4, A5, A7, A8) → замер → стоп-проверка.
3. **Этап 2 — reveal/hero** (A2, A3) → замер → стоп-проверка.
4. **Этап 3 — переходы страниц hub↔blog** (A6) → замер → стоп-проверка.
5. **Этап 4 — видео-артефакты** (в) по решению владельца.
6. **Этап 5 — библиотеки** (б) только по новому обоснованию, не как «дальше по плану».

### 5.6. Стоп-критерии и чем мерить

Окружение: Playwright 1.60 + Edge есть (проверено, импорт и запуск `channel="msedge"` отработали); chrome-devtools-MCP в этой сессии не поднялся (нет Chrome stable по пути) — поэтому Lighthouse из него не прогонялся [не проверено]. Использовать: Lighthouse CLI/PSI на собранном `hub/out` (`next build` → статический сервер) либо Playwright + CDP-трейс.

Метод [предложение]: ≥5 прогонов на страницу, мобильный профиль (CPU ×4, 4G), берём медиану; сравнение «до/после» на одном билде; reduced-motion — отдельный прогон с `reduced_motion="reduce"` (в Playwright `emulate_media`).

| Метрика | Стоп, если… | Инструмент |
|---|---|---|
| LCP (лаб) | медиана хуже базы на >100 мс или абсолютно >2,5 с | Lighthouse / Playwright `PerformanceObserver('largest-contentful-paint')` |
| CLS | любое увеличение >0,005 к базе или >0,1 | Lighthouse / `layout-shift` observer |
| INP (лаб) | >200 мс или +30 мс к базе | Playwright: клик/клавиша + `PerformanceObserver('event')` (Event Timing) |
| Performance score Lighthouse | падение >3 пунктов | Lighthouse |
| JS (gzip) | рост >0 на этапах 1–3; >10 КБ на любом этапе | `next build` вывод, анализатор бандла |
| Одновременные анимации | `document.getAnimations().length` >6 на любом скролл-кадре в viewport (для статичных страниц) | Playwright evaluate |
| reduced-motion | на странице с `reduce` есть движущиеся translate/scale элементов (`getAnimations()` с transform) | Playwright |
| Читаемость | регресс контраста/анимации во время появления текста в первые 300 мс | `contrast.test.ts` + скриншот на 3 кадра |

---

## 6. Риски и анти-паттерны

| Риск | Что именно | Мера |
|---|---|---|
| Scroll-jacking | подмена скорости/направления скролла (Lenis-lerp, pinned-сцены с «замедлением»). NN/g: угроза контролю, свободе, внимательности, эффективности; хуже всего с текстом | не ставим Lenis; на «полу» нет pinned-сцен |
| Preloader-заставка | задерживает LCP; по WCAG 2.2.2 допустим только если «essential» и пользователь не может взаимодействовать | не делать |
| Анимация текста, мешающая чтению | посимвольные эффекты на абзацах | только заголовки, пословно/построчно, один раз |
| «Медленно = тормозит» | отклик на ввод >100 мс воспринимается как лаг (NN/g), INP >200 мс = «needs improvement» | быстрый старт, expo/quart-out, `transition-delay` только на закрытие |
| RU длиннее EN | русские слова/строки длиннее → больше строк → дольше каскад при stagger «на каждый элемент» | stagger по cap (≤480 мс), построчный/секционный reveal, тест на 320 px в обоих языках |
| Конфликт со sticky-оглавлением | `overflow-x` на `body` ломает `position: sticky` (наш же комментарий в `globals.css`); smooth-scroll-обёртки и `transform` на предках sticky-элемента меняют контейнирующий блок | не оборачивать контент поста в transform-контейнеры; reveal не навешивать на предков оглавления; сначала проверка Playwright'ом позиции TOC при скролле |
| Конфликт с мега-меню и `view-transition-name` | гайд Next: именованные участники пропускаются при hit-testing на время перехода; слой `::view-transition` перехватывает клики | не именовать шапку/меню; `::view-transition { pointer-events: none }`; закрывать меню до навигации |
| Backdrop-filter + анимации | наш же Round 2: призрачные кадры при sticky+backdrop-filter+smooth scroll | не анимировать шапку; не добавлять filter-анимации |
| Бесконечные анимации | 2.2.2 | курсор/глитч ограничить; не добавлять новых |
| Vanity-движение | счётчики «считают вверх», shimmer-бейджи, «живые» индикаторы | запрещено правилами сайта (AGENTS.md: без vanity, countdown/scarcity/глянца) |
| Hero с WebGL | вес, батарея, INP | видео вместо WebGL, класс (в) |
| `will-change` везде | лишние слои | только на `/cover/`; на «полу» не нужен |
| Дубль токенов | `themes/model-kit.css` в hub/blog/mentor — отдельные копии | токены ставить в обе копии либо в общий файл; тест-зеркало как у `about-menu` |

---

## 7. Открытые вопросы к владельцу (с рекомендацией по умолчанию)

1. **Брать ли «дорогой» моушн на «пол» (neolab) вообще или оставить статичным?** По умолчанию: да, очень умеренно (этапы 1–3), бюджет п. 3.4. Иначе — оставить как есть (Ink & Switch и Brittany Chiang — валидный образец).
2. **Допускаем ли reveal ≥600 мс, зная, что NN/g советует <500 мс?** По умолчанию: да, только для однократных появлений секций/hero; интерактив ≤240 мс.
3. **Плавный скролл-библиотека (Lenis)?** По умолчанию: нет. Оставить нативный `scroll-behavior: smooth` под `no-preference`.
4. **Hero neolab: статика, CSS-появление или видео-петля?** По умолчанию: CSS-появление один раз (A3); видео-петля — по отдельному решению после досье по HyperFrames.
5. **Переход между страницами:** делать `@view-transition` для hub↔blog? По умолчанию: да, 250–350 мс fade, без слайдов. React `<ViewTransition>` — отложить до проверки React 19.3.
6. **Что делать с мигающим курсором `.nl-cursor` и glitch-404 (WCAG 2.2.2)?** По умолчанию: ограничить число итераций (≈5 с) либо статика; 404 оставить, но проверить; по reduce уже отключено.
7. **Брать ли AAA (2.3.3) как цель?** По умолчанию: да, как практика (всё «движущееся» отключается по reduce), без публичного заявления о соответствии.
8. **Мерим ли реальных пользователей (RUM), или хватит лаб-стенда Playwright+Edge?** По умолчанию: лаб-стенд; RUM подключать через уже заведённые PostHog/Метрику — [не проверено, собирают ли они Web Vitals].
9. **Движение на `/cover/`:** оставить как есть? По умолчанию: да, не трогать (смена обложки только по команде владельца).
10. **Тон «медленно»:** подтвердить, что целевой образ = «спокойная лаборатория» (Ink & Switch + Linear), а не «кинематографичный шоукейс» (Lando Norris / Active Theory). По умолчанию: первое.

---

## Источники (открыты 2026-12-01)

Стандарты и документация
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
- https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline
- https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
- https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition
- https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/animation-timeline.json
- https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/at-rules/view-transition.json
- https://developer.chrome.com/docs/css-ui/scroll-driven-animations
- https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/dynamic-sibling-animations
- https://web.dev/articles/animations-guide
- https://web.dev/articles/cls
- https://web.dev/articles/lcp
- https://web.dev/articles/inp
- https://nextjs.org/docs/app/guides/view-transitions (lastUpdated 2026-11-18)
- https://nextjs.org/docs/app/api-reference/config/next-config-js/viewTransition (через выдачу поиска; прямой URL отдал 404)

Дизайн-системы и гайды
- https://carbondesignsystem.com/elements/motion/overview/
- https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss
- https://developer.apple.com/design/human-interface-guidelines/motion (текст через https://developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.json)
- https://raw.githubusercontent.com/ai/easings.net/master/src/easings.yml
- https://www.nngroup.com/articles/animation-duration/
- https://www.nngroup.com/articles/response-times-3-important-limits/
- https://www.nngroup.com/articles/scrolljacking-101/ (через выдачу поиска)
- https://emilkowal.ski/ui/great-animations
- https://www.joshwcomeau.com/animation/css-transitions/
- https://stripe.com/blog/connect-front-end-experience
- https://linear.app/now/behind-the-latest-design-refresh
- https://gsap.com/docs/v3/Eases/

Библиотеки
- https://gsap.com/community/standard-license/
- https://registry.npmjs.org/gsap/latest
- https://data.jsdelivr.com/v1/packages/npm/gsap@3.15.1?structure=flat
- https://motion.dev/docs/react-reduce-bundle-size
- https://bundlephobia.com/api/size?package=gsap@3.13.0 (также lenis, motion, lottie-web, three, @rive-app/canvas)
- https://github.com/darkroomengineering/lenis
- https://www.thoughtworks.com/radar/languages-and-frameworks/lenis
- https://www.github.com/darkroomengineering/lenis/issues/107 (через поиск)

Примеры (замер CSS и/или описание)
- https://linear.app/ · https://stripe.com/ · https://joshwcomeau.com/ · https://brittanychiang.com/ · https://www.inkandswitch.com/ · https://rauno.me/ · https://www.landonorris.com/ · https://activetheory.net/
- https://tympanus.net/codrops/2026/02/18/joffrey-spitzer-portfolio-a-minimalist-astro-gsap-build-with-reveals-flip-transitions-and-subtle-motion/ (403, по сниппету поиска)
- https://tympanus.net/codrops/2026/03/31/arnaud-roccas-portfolio-from-a-gsap-powered-motion-system-to-fluid-webgl/ (403, по сниппету поиска)

Внутренние файлы
- C:\telo\📣-mc_hub\AGENTS.md ; hub\app\globals.css ; hub\themes\quest.css ; hub\themes\neolab.css ; hub\components\not-found-page.tsx ; hub\components\quest\use-parallax.ts ; hub\package.json

## Что не проверено

- caniuse.com (данные не отдаются без JS): поддержка взята из BCD/MDN; проценты охвата пользователей — не получены.
- Статус `<ViewTransition>` в React 19.2 (у нас ^19.2.6) и его работа при `output: 'export'`; точное место флага `viewTransition` в `next.config` (docs расходятся).
- Реальный tree-shaken вклад Motion/GSAP в наш бандл; единицы «kb» в доке Motion (min или gzip); лицензия Motion/three/Lenis подтверждена только для Lenis (MIT, README) и GSAP; Locomotive Scroll не исследован; вес dotLottie и `.wasm` Rive.
- `gsap.matchMedia()`, `useReducedMotion` Motion — известны мне, в этой сессии не сверялись с документацией.
- Единого числа «сколько анимаций одновременно» в источниках нет; предложенные 6 элементов и пороги бюджета — мои.
- NN/g Scrolljacking 101, issue Lenis #107, Awwwards-метки Lando Norris, значения `0.19,1,0.22,1` для Penner-expo — по выдаче поиска, оригинальные страницы не открывались.
- Codrops-кейсы: 403, параметры анимаций не получены.
- Замеры сайтов (п. 4): только лексические частоты CSS и глобалы страницы, без видеозаписи/трасс, без JS-анимаций; `prefers-reduced-motion` у сайтов без совпадения в CSS мог обрабатываться в JS.
- Живые метрики mamaev.coach (LCP/INP/CLS «до») не снимались — Lighthouse не запускался; chrome-devtools MCP не стартовал (нет Chrome stable).
- Исходники quest-компонентов (`hero-title`, `scene-loop`, `detour-curtain`, `outcome-reveal`, `use-scroll-mood`) и CSS `vendor/desops-ui-kit`, blog-стилей прочитаны не полностью.
- Данные о батарее/частоте кадров на мобильных, вес видео-артефактов, glitch-404 против WCAG 2.3.1 и 2.2.2.
- HyperFrames (HeyGen) не рассматривался — отдельное досье.
