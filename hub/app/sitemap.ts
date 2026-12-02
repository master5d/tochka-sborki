import type { MetadataRoute } from 'next'
import { SITE, manifestPosts, postUrl } from '@/lib/site'
import { infoSitemapEntries } from '@/lib/about'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const today = new Date().toISOString().slice(0, 10)
  const ruPosts = manifestPosts('ru')
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE.url}/`, lastModified: today, alternates: { languages: { en: `${SITE.url}/en/` } } },
    { url: `${SITE.url}/projects/`, lastModified: today, alternates: { languages: { en: `${SITE.url}/en/projects/` } } },
    { url: `${SITE.url}/projects/vibe-street/`, lastModified: today, alternates: { languages: { en: `${SITE.url}/en/projects/vibe-street/` } } },
    { url: `${SITE.url}/store/`, lastModified: today, alternates: { languages: { en: `${SITE.url}/en/store/` } } },
    { url: `${SITE.url}/care/`, lastModified: today, alternates: { languages: { en: `${SITE.url}/en/care/` } } },
    { url: `${SITE.url}/blog/`, lastModified: ruPosts[0]?.date ?? today, alternates: { languages: { en: `${SITE.url}/en/blog/` } } },
  ]
  entries.push(...infoSitemapEntries(today))
  for (const p of ruPosts) {
    entries.push({
      url: postUrl(p.slug, 'ru'),
      lastModified: p.updated ?? p.date,
      ...(p.en ? { alternates: { languages: { en: postUrl(p.slug, 'en') } } } : {}),
    })
  }
  return entries
}
