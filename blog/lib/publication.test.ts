import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it, vi } from 'vitest'
import { PostLink } from '../components/blog/post-link'
import { posts, type Post } from './posts'
import { GET as manifest } from '../app/posts-manifest.json/route'
import { GET as ruFeed } from '../app/blog/rss.xml/route'
import { GET as enFeed } from '../app/blog/feed.xml/route'
import * as ru from '../app/ru/blog/[slug]/page'
import * as en from '../app/blog/[slug]/page'

// Resolve the Next alias to the real registry in Vitest as well.
vi.mock('@/lib/posts', () => import('./posts'))

it('exports only visible direct routes, metadata, RSS and sitemap input', async () => {
  vi.useFakeTimers({ toFake: ['Date'] }).setSystemTime(new Date('2026-07-01T04:59:59Z'))
  const sample = posts.find(p => p.slug === 'prologue')!
  const fixtures: Post[] = [
    { ...sample, slug: 'test-ready', date: '2026-06-30' },
    { ...sample, slug: 'test-later', date: '2026-07-01' },
    { ...sample, slug: 'test-draft', date: '2026-06-30', draft: true },
  ]
  const start = posts.push(...fixtures) - fixtures.length
  try {
    const entries = await manifest().json() as { slug: string }[]
    expect(entries.map(p => p.slug).filter(s => s.startsWith('test-'))).toEqual(['test-ready'])
    for (const [page, feed] of [[ru, ruFeed], [en, enFeed]] as const) {
      const slugs = page.generateStaticParams().map(p => p.slug)
      expect(slugs.filter(s => s.startsWith('test-'))).toEqual(['test-ready'])
      const locale = page === ru ? 'ru' : 'en'
      expect(PostLink({ locale, slug: 'test-ready', children: 'ref' })).toMatchObject({
        props: { href: locale === 'ru' ? '/ru/blog/test-ready/' : '/blog/test-ready/' },
      })
      const xml = await feed().text()
      expect(xml).toContain('/blog/test-ready/')
      for (const slug of ['test-later', 'test-draft']) {
        expect(PostLink({ locale, slug, children: 'ref' })).toBe('ref')
        expect(xml).not.toContain('/blog/' + slug + '/')
        const props = { params: Promise.resolve({ slug }) }
        await expect(page.generateMetadata(props)).rejects.toThrow(/404/)
        await expect(page.default(props)).rejects.toThrow(/404/)
      }
    }
  } finally {
    posts.splice(start, fixtures.length)
    vi.useRealTimers()
  }
})

it('post modules cannot bypass the publication gate with a literal page route', () => {
  for (const post of posts) {
    for (const dir of ['app/ru/blog', 'app/blog']) {
      const base = join(process.cwd(), dir, post.slug)
      expect(existsSync(join(base, 'page.tsx')), base + ': rename page.tsx to post.tsx').toBe(false)
      if (dir === 'app/ru/blog' || post.en) expect(existsSync(join(base, 'post.tsx')), base).toBe(true)
    }
  }
})
