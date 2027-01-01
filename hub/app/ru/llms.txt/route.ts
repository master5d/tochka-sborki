import { SITE, manifestPosts, postUrl } from '@/lib/site'

export const dynamic = 'force-static'

export function GET() {
  const posts = manifestPosts('ru')
  const body = `# ${SITE.name}

Сайт Александра Мамаева: работа с беспилотными автомобилями, коучинг, открытая школа «Точка Сборки», голосовые инструменты, AI-агенты и коллекции на одной карте. Лаборатория, её летопись и открытые проекты — на https://viberuler.dev/.

## Разделы
- Главная (карта интересов): ${SITE.url}/ru/
- Обо мне: ${SITE.url}/ru/about/
- Работа со мной: ${SITE.url}/ru/colab/
- События: ${SITE.url}/ru/events/
- Лаборатория (отдельный сайт): https://viberuler.dev/
- Wiki Vibe-Street (публичная редакция): ${SITE.url}/ru/projects/vibe-street/
- Блог: ${SITE.url}/ru/blog/
- Курс «Точка Сборки» (внешний): https://ai.synergify.com/

## Посты
${posts.map(p => `- [${p.title}](${postUrl(p.slug)}) — ${p.description}`).join('\n')}

## Машиночитаемые слои
- ${SITE.url}/sitemap.xml
- ${SITE.url}/blog/rss.xml
- ${SITE.url}/.well-known/agent-description.md
- ${SITE.url}/llms.txt (English)
`
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
