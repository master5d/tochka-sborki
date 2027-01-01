import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { localeBase, localeOf, twinPath } from './locale-path'

const read = (...p: string[]) => readFileSync(join(__dirname, '..', '..', ...p), 'utf8').replace(/\r\n/g, '\n')

describe('English at the root, Russian under /ru/', () => {
  it('reads the language from the path, whole segment only', () => {
    expect(['/', '/blog/x/', '/rules/', '/rufus'].map(localeOf)).toEqual(['en', 'en', 'en', 'en'])
    expect(['/ru', '/ru/', '/ru/blog/x/'].map(localeOf)).toEqual(['ru', 'ru', 'ru'])
  })
  it('twinPath goes there and back', () => {
    for (const p of ['/', '/blog/', '/projects/vibe-street/']) {
      expect(twinPath(p)).toBe(`${localeBase('ru')}${p}`)
      expect(twinPath(twinPath(p))).toBe(p)
    }
  })
  it('the blog copy is identical', () => expect(read('blog/lib/locale-path.ts')).toBe(read('hub/lib/locale-path.ts')))
})

// Cloudflare Pages semantics: first match wins, `*` is a splat.
describe('_redirects: every address of the old site still leads somewhere', () => {
  const rules = read('hub/public/_redirects').split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split(' '))
  const go = (path: string): string | null => {
    for (const [from, to, code] of rules) {
      expect(code).toBe('302') // a cached 301 would outlive a rollback
      if (from.endsWith('*') ? path.startsWith(from.slice(0, -1)) : path === from) return to.replace(':splat', path.slice(from.length - 1))
    }
    return null
  }
  it.each([
    ['/en', '/'], ['/projects', 'https://viberuler.dev/#lab'], ['/en/intent', 'https://viberuler.dev/#lab'], ['/about/team', '/about/'],
    ['/en/', '/'], ['/en/blog/echo/', '/blog/echo/'], ['/en/events/ai-for-healers/', '/events/ai-for-healers/'],
    ['/en/projects/vibe-street/', '/projects/vibe-street/'], ['/en/llms.txt', '/llms.txt'],
    ['/en/blog/rss.xml', '/blog/feed.xml'], ['/en/about/team/', '/about/'], ['/about/team/', '/about/'],
    ['/projects/', 'https://viberuler.dev/#lab'], ['/en/projects/', 'https://viberuler.dev/#lab'],
    ['/intent/', 'https://viberuler.dev/#lab'], ['/en/intent/', 'https://viberuler.dev/#lab'],
  ])('%s -> %s', (from, to) => {
    expect(go(from)).toBe(to)
    if (to.startsWith('/')) expect(go(to)).toBeNull() // one hop, no chain
  })
  it.each(['/', '/ru/', '/blog/echo/', '/blog/rss.xml', '/projects/vibe-street/'])('%s is a page, not a redirect', p => expect(go(p)).toBeNull())
})
