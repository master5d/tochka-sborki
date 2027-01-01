import type { MetadataRoute } from 'next'
import { localeBase } from '@/lib/locale-path'
import { SITE, manifestPosts, postUrl } from '@/lib/site'
import { infoSitemapEntries } from '@/lib/about'
import { listEvents } from '@/lib/events'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const today = new Date().toISOString().slice(0, 10)
  const posts = manifestPosts('ru')
  const page = (path: string, lastModified = today) => ({
    url: `${SITE.url}${path}`,
    lastModified,
    alternates: { languages: { ru: `${SITE.url}${localeBase('ru')}${path}` } },
  })
  const entries: MetadataRoute.Sitemap = [
    page('/'),
    page('/projects/vibe-street/'),
    page('/store/'),
    page('/care/'),
    page('/events/'),
    ...listEvents('en').filter((e) => !e.ended).map((e) => page(`/events/${e.slug}/`)),
    page('/blog/', posts[0]?.date ?? today),
  ]
  entries.push(...infoSitemapEntries(today))
  for (const p of posts) {
    const ru = postUrl(p.slug, 'ru')
    const lastModified = p.updated ?? p.date
    // A post without a translation is listed at its only address.
    entries.push(p.en ? { url: postUrl(p.slug, 'en'), lastModified, alternates: { languages: { ru } } } : { url: ru, lastModified })
  }
  return entries
}
