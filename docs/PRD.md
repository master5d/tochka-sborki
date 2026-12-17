# mc_hub — PRD (продуктовая спецификация)

**Статус:** ЧЕРНОВИК, ждёт утверждения владельцем (правило «Product spec (PRD) and backlog», корневой AGENTS.md лаборатории).

**Пометки:** **[код]** — есть в коде (путь рядом); **[спек]** — `docs/superpowers/specs/…` этого репо; **[док]** —
`README.md` / `AGENTS.md` / `meta.json`; **[агент]** — предложение агента, ждёт владельца. Репо публичный
(GitHub `tochka-sborki`): без путей машин, адресов узлов и личных данных.

## 1. Проблема и зачем

- Личный контур владельца на домене `mamaev.coach`: лендинг, блог и B2B-оффер в одном git-репо с независимыми
  деплоями на Cloudflare, RU + EN. [док: `README.md`]
- После разделения доменов 2026-07-30 учебное (курс, академия, Worker API) уехало в lms-engine и на synergify.com;
  здесь осталось личное. [док: `AGENTS.md`; спек: `2026-07-30-domain-split-synergify-design.md`,
  `2026-08-06-lms-engine-extraction-design.md`]
- Сайт — «self-directed neolab» (слово владельца 2026-11-30): главная-пол, указатель и wiki проектов. [док: `AGENTS.md`]

## 2. Пользователи и их задачи

| Кто | Основание | Задачи |
|---|---|---|
| Команды, которым нужен агентский инжиниринг (B2B) | [спек: `2026-12-02-colab-page-retire-mentor-design.md`; док: `README.md` — Colab] | прочитать оффер `/colab/`, форматы, процесс, связаться |
| Читатели блога | [спек: `2026-12-01-blog-shell-and-newsletter-design.md`] | читать посты, фильтр по теме, подписка на рассылку |
| Посетители проектов лаборатории | [док: `AGENTS.md` — `/projects/<slug>/`] | wiki проектов (только публичное) |
| Участники событий и покупатели магазина | [док: `AGENTS.md` — events-форма, care, checkout через `/api/*`] | записаться на событие, купить товар |
| AI-агенты и поисковики | [док: `AGENTS.md` — llms.txt, agent-description, sitemap] | читать сайт машинно |

## 3. Цели / не-цели / анти-цели

**Цели:** главная-пол neolab с обложками [спек: `2026-09-11-site-covers-floor-ab.md`]; B2B на `/colab/`, сабдомен
mentor припаркован 301 [спек: colab]; блог с новой оболочкой и рассылкой из постов [спек: blog-shell];
кинематографичное движение без новых JS-зависимостей [спек: `2026-12-01-cinematic-showcase-motion-design.md`];
whole-site agent-ready слои [док: `AGENTS.md`].

**Не-цели:** курс, академия, Worker API — в lms-engine [док: `README.md`]; свой сервис рассылки; отправка письма
агентом — старт кампании только кнопкой владельца [спек: blog-shell «Не цели»]; кейсы на `/colab/` [спек: colab].

**Анти-цели:** сломанные URL постов или RSS, потеря EN-версий [спек: blog-shell]; старая ссылка mentor даёт 404;
двойной источник текста оффера [спек: colab]; авторский текст, родившийся мимо издательского хаба лаборатории
(блог — канал дистрибуции, не дом текста) [агент — правило лаборатории об авторском тексте].

## 4. Функциональные требования

1. `hub/` → `mamaev.coach`: лендинг, магазин, events, care, colab, projects, intent; llms.txt, agent-description,
   sitemap, robots. [код: `hub/app/`; док: `AGENTS.md`]
2. `blog/` — отдельный Next-апп, `assetPrefix: '/blog'`, при деплое мёржится в `hub/out`
   (`scripts/merge-blog.mjs`); реестр `blog/lib/posts.ts`, JSON-LD, RSS, OG. [док: `AGENTS.md`]
3. Новый пост — `npm run new:post -- <slug> [--kind note]`. [док: `AGENTS.md`]
4. `redirects/mentor/_redirects` — 301 на главную, `/en/*` → `/en/`. [код; спек: colab]
5. `/api/*` обслуживает worker из lms-engine (apex-route). [док: `AGENTS.md`]
6. Triage-конвейер отзывов: `feedback/feedback.jsonl` + `board.canvas`, скилл `/triage`. [док: `README.md`]
7. Деплой: `git push main` → GitHub Actions, два job по path-фильтрам → CF Pages, Node 24. [док: `README.md`]

## 5. Нефункциональные

- Двуязычность RU + EN на всех страницах. [док: `README.md`]
- Доступность: общая шкала кеглей, пол 12px; акцент светлой темы проходит AA; тема — атрибут `data-theme`. [док:
  `AGENTS.md` «Дизайн-контур»]
- Движение: токены `--motion-*`, reduce-блок, чистый CSS. [док: `AGENTS.md`]
- Проверка: vitest в `hub/` и `blog/`, `next build` («зелёная сборка» = страница существует), `merge-blog.mjs`;
  дизайн-линт и `test-identity`. [док: `AGENTS.md` «Проверка»]
- Лицензия MIT. [док: `README.md`]

## 6. Метрики успеха

- `meta.json` описывает петлю качества (vitest + tsc + next build, живой смок, дрейф дизайна), но продуктовых
  метрик (обращения через `/colab/`, подписчики, чтения) не задаёт. [док: `meta.json`] Вариант обложки ждёт цифры
  PostHog. [док: `BACKLOG.md`] См. § 8.

## 7. Ограничения

- `themes/model-kit.css` — отдельные копии в hub и blog: фикс токена в одной не пропагирует. [док: `AGENTS.md`]
- Общий chrome блога и hub — копии, сверяются тестом-зеркалом. [док: `AGENTS.md`]
- Каталог товаров магазина должен читаться из lms-engine (парная задача). [док: `BACKLOG.md`]

## 8. Открытые вопросы

1. Продуктовые метрики: обращения с `/colab/`, подписчики рассылки, чтения постов — какие и с каким порогом? [агент]
2. `meta.json` ещё описывает курс (`course_currency`), хотя курс уехал в lms-engine — обновить петлю? [агент]
3. Публичное имя репо `tochka-sborki` не совпадает с содержимым (курс уехал) — переименовывать? [агент]
4. Новые лендинги на припаркованном сабдомене — есть ли план? [спек: colab «позже»]

## 9. Ссылки

- Спеки: `docs/superpowers/specs/` (ключевые — domain-split 2026-07-30, site-covers-floor 2026-09-11, blog-shell и
  cinematic-motion 2026-12-01, colab 2026-12-02)
- `README.md`, `AGENTS.md`, `DESIGN.md`, `meta.json`
- Беклог — `BACKLOG.md` в корне репо.
