import { SITE, manifestPosts, postUrl } from '@/lib/site'

export const dynamic = 'force-static'

export function GET() {
  const posts = manifestPosts('en')
  const body = `# ${SITE.nameEn}

Site of Alexander Mamaev: autonomous vehicle operations, coaching practice, the open school "Tochka Sborki", voice tools, AI agents and collections, on one map. The lab, its record and its open source projects live at https://viberuler.dev/.

## Sections
- Home (map of interests): ${SITE.url}/
- About: ${SITE.url}/about/
- Work with me: ${SITE.url}/colab/
- Events: ${SITE.url}/events/
- The lab (separate site): https://viberuler.dev/
- Vibe-Street wiki (public edition): ${SITE.url}/projects/vibe-street/
- Blog: ${SITE.url}/blog/
- Course "Tochka Sborki" (external): https://ai.synergify.com/en/

## Posts
${posts.map(p => `- [${p.en!.title}](${postUrl(p.slug, 'en')}) — ${p.en!.description}`).join('\n')}

## Machine-readable layers
- ${SITE.url}/sitemap.xml
- ${SITE.url}/blog/feed.xml
- ${SITE.url}/.well-known/agent-description.md
- ${SITE.url}/ru/llms.txt (Russian)
`
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
