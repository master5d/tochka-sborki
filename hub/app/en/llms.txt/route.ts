import { SITE, manifestPosts, postUrl } from '@/lib/site'

export const dynamic = 'force-static'

export function GET() {
  const posts = manifestPosts('en')
  const body = `# ${SITE.nameEn}

Site of a self-directed neolab: an independent research lab run by Alexander Mamaev with AI agents (since December 2022). Projects, project wikis, field notes (blog), the open school "Tochka Sborki" (ai.synergify.com) and agent engineering for teams.

## Sections
- Home (the lab): ${SITE.url}/en/
- Projects: ${SITE.url}/en/projects/
- Vibe-Street wiki (public edition): ${SITE.url}/en/projects/vibe-street/
- Blog: ${SITE.url}/en/blog/
- Course "Tochka Sborki" (external): https://ai.synergify.com/en/

## Posts
${posts.map(p => `- [${p.en!.title}](${postUrl(p.slug, 'en')}) — ${p.en!.description}`).join('\n')}

## Machine-readable layers
- ${SITE.url}/sitemap.xml
- ${SITE.url}/en/blog/rss.xml
- ${SITE.url}/.well-known/agent-description.md
`
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
