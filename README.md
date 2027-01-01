```
████████╗ ██████╗  ██████╗██╗  ██╗██╗  ██╗ █████╗
   ██╔══╝██╔═══██╗██╔════╝██║  ██║██║ ██╔╝██╔══██╗
   ██║   ██║   ██║██║     ███████║█████╔╝ ███████║
   ██║   ██║   ██║██║     ██╔══██║██╔═██╗ ██╔══██║
   ██║   ╚██████╔╝╚██████╗██║  ██║██║  ██╗██║  ██║
   ╚═╝    ╚═════╝  ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝

 ███████╗██████╗  ██████╗ ██████╗ ██╗  ██╗██╗
 ██╔════╝██╔══██╗██╔═══██╗██╔══██╗██║ ██╔╝██║
 ███████╗██████╔╝██║   ██║██████╔╝█████╔╝ ██║
 ╚════██║██╔══██╗██║   ██║██╔══██╗██╔═██╗ ██║
 ███████║██████╔╝╚██████╔╝██║  ██║██║  ██╗██║
 ╚══════╝╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝
```

<div align="center">

**mc_hub — личный контур `mamaev.coach`** · лендинг + блог + B2B · один git-репо, независимые деплои на Cloudflare · EN + RU

[![Deploy](https://img.shields.io/badge/deploy-Cloudflare-orange?style=flat-square&logo=cloudflare)](https://mamaev.coach)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

[Лендинг →](https://mamaev.coach) · [Блог →](https://mamaev.coach/blog/) · [Colab →](https://mamaev.coach/colab/)

</div>

---

Авторский сайт Александра Мамаева (`mamaev.coach`): шесть линий его интересов на одной карте, эссе, события. Английский — в корне, русский — под `/ru/`. Лаборатория и её проекты — на [viberuler.dev](https://viberuler.dev/#lab). Один git-репозиторий, несколько независимых деплоев на Cloudflare.

На [Colab](https://mamaev.coach/colab/) собраны ситуации, с которыми команды обращаются за агентским инжинирингом, кейсы ECHO и Vibe-Street и описание первого разговора. Русская версия — [/ru/colab/](https://mamaev.coach/ru/colab/).

> Курс «Точка Сборки» (`LMS/`), академия (`academy/`), зонтик `synergify/` и CF Worker API (`workers/`) переехали в отдельный репо **lms-engine** (`C:\telo\🚀-lms-engine`, GitHub `master5d/synergify-platform`; cutover 2026-08-06).

## Структура

| Папка | Что это | Деплой |
|-------|---------|--------|
| `hub/` | Личный лендинг + магазин + events + care | `mamaev.coach` (CF Pages `mamaev-coach-hub`) |
| `blog/` | Блог — отдельный Next-апп, при деплое мёржится в `hub/out` | `mamaev.coach/blog/*` (тот же CF-проект) |
| `redirects/mentor/` | редирект припаркованного сабдомена (оффер переехал на `/colab/`) | `mentor.mamaev.coach` → `mamaev.coach` (CF Pages `mamaev-coach-mentor`) |
| `feedback/` | Triage-конвейер: `feedback.jsonl` + `board.canvas` (skill `/triage`) | — |
| `docs/superpowers/` | Spec'ы и планы (brainstorming, writing-plans) | — |
| `skills/` | Claude Code skills | — |

## Деплой

Автоматический через GitHub Actions (`.github/workflows/deploy.yml`): `git push main` → 2 job'а по path-фильтрам (`deploy-hub` = blog + hub, `deploy-mentor` = редирект) → CF Pages. Все сборки на Node 24.

### Сроки и публикация

День сайта определяется в `America/Chicago` функцией `siteDay`. Дни `ends_on` у события
и `until` у обложки включены. Pages Function выбирает обложку при каждом запросе.
Для сверки с исходными темами укажите каталог NAUTILUS `core/desops/themes` в
`MC_DESOPS_THEMES` перед запуском `npm test` в hub. Без него сверка не выполнена.

В CI нет сборки по календарю. Сначала собирается blog, затем hub читает
`blog/out/posts-manifest.json` для sitemap и llms, затем объединяются экспорты.
Пост выходит при первой сборке с даты публикации, если снят `draft`.
До следующего деплоя HTML события остаётся прежним. На ранее собранной
странице с окном браузер с JavaScript дополнительно проверяет срок.

Публичные маршруты блога создаёт `[slug]/page.tsx` из видимых записей реестра.
Файл статьи — `<slug>/post.tsx` в обеих локалях, его создаёт `npm run new:post`.
Отдельный `<slug>/page.tsx` обошёл бы фильтр при статическом экспорте.

> Структура и конвенции репо для AI-ассистентов — в [`AGENTS.md`](./AGENTS.md).
