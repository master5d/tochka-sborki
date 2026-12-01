# Agent Description — mamaev.coach

## What this site is
Сайт self-directed neolab — независимой исследовательской лаборатории Александра Мамаева и его агентов (с декабря 2022).
Содержит главную лабы, указатель проектов с wiki (публичные редакции), блог-полевые заметки
и ссылки на открытую школу «Точка Сборки» (ai.synergify.com) и агентский инжиниринг.

## Content types
- Pages: главная (`/`), проекты (`/projects/`), wiki проекта (`/projects/<slug>/`), блог-индекс (`/blog/`)
- Posts: лонгриды под `/blog/<slug>/`

## Machine-readable data
- `/llms.txt` — обзор и список материалов
- `/sitemap.xml` — все URL с датами
- `/blog/rss.xml` — лента блога
- JSON-LD (BlogPosting/Blog) на страницах

## Source of truth
Метаданные постов — `blog/lib/posts.ts` (блог — отдельный апп, мёрж-сборка). Канонические URL — `/blog/<slug>/`.

## Permitted / restricted
- Read: вся публичная часть и машинные слои — разрешено.
- Suggest / draft: через PR в репозитории (человек ревьюит и мерджит).
- Publish / delete / overwrite: только человек. Агент не публикует и не удаляет контент.
