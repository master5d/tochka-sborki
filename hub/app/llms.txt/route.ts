import { SITE, manifestPosts, postUrl } from '@/lib/site'

export const dynamic = 'force-static'

export function GET() {
  const posts = manifestPosts('ru')
  const body = `# ${SITE.name}

Сайт self-directed neolab — независимой исследовательской лаборатории Александра Мамаева и его агентов (с декабря 2022). Проекты, wiki проектов, полевые заметки (блог), открытая школа «Точка Сборки» (ai.synergify.com) и агентский инжиниринг для команд.

## Разделы
- Главная (лаба): ${SITE.url}/
- Проекты: ${SITE.url}/projects/
- Wiki Vibe-Street (публичная редакция): ${SITE.url}/projects/vibe-street/
- Блог: ${SITE.url}/blog/
- Курс «Точка Сборки» (внешний): https://ai.synergify.com/

## Посты
${posts.map(p => `- [${p.title}](${postUrl(p.slug)}) — ${p.description}`).join('\n')}

## Машиночитаемые слои
- ${SITE.url}/sitemap.xml
- ${SITE.url}/blog/rss.xml
- ${SITE.url}/.well-known/agent-description.md
- ${SITE.url}/en/llms.txt (English)
`
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
