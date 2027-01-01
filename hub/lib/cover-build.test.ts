import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { handleCover } from './cover-middleware'

// Build-level check over the REAL static export (run by scripts/quest-smoke.mjs
// with COVER_BUILD=1 after `npm run build`): what a visitor receives at `/` when
// the cover is served there. Hand-written HTML in cover-middleware.test.ts cannot
// notice Next changing its robots markup; this can. Without COVER_BUILD it is
// skipped and says so; with it, a missing out/ is a failure, not a skip.
const OUT = join(__dirname, '..', 'out')
const COVER = 'trend-adweek-2026-09'
const build = process.env.COVER_BUILD === '1'

const assets = {
  fetch: async (input: Request | URL | string) => {
    const u = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url)
    return new Response(readFileSync(join(OUT, u.pathname, 'index.html'), 'utf8'), { headers: { 'content-type': 'text/html' } })
  },
}

describe.skipIf(!build)('cover served at home, over the built out/', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }).setSystemTime(new Date('2026-12-01T18:00Z')) })
  afterEach(() => { vi.useRealTimers() })

  it('out/ exists', () => expect(existsSync(join(OUT, 'cover', COVER, 'index.html'))).toBe(true))
  for (const [path, lang, cover, mark] of [
    ['/', 'en', COVER, 'quest-'], ['/ru/', 'ru', COVER, 'quest-'], ['/', 'en', 'lines-2027', 'ln-track'], ['/ru/', 'ru', 'lines-2027', 'ln-track'],
  ] as const) {
    it(`${path} ${cover}: no noindex, no /cover/ link, still the cover`, async () => {
      const res = await handleCover(new Request(`https://x.test${path}`), { ASSETS: assets, COVER_DEFAULT: cover }, async () => new Response('floor'))
      const html = await res.text()
      expect(res.headers.get('x-mc-cover')).toBe(cover)
      expect(html).toContain(`lang="${lang}"`)
      expect(html).toContain(mark)
      // Anywhere, page data included: the script rebuilds <head> from it (live defect, 2026-12-31).
      expect(html).not.toContain('noindex')
      expect(html.match(/href="(\/ru)?\/cover\//g) ?? []).toHaveLength(0)
    })
  }
  it('the hidden cover pages themselves stay noindex', () => {
    const headers = readFileSync(join(OUT, '_headers'), 'utf8')
    for (const p of ['/cover/*', '/ru/cover/*']) expect(headers).toContain(`${p}\n  X-Robots-Tag: noindex`)
  })
  it('floor pages carry no robots meta at all', () => {
    for (const f of [join(OUT, 'index.html'), join(OUT, 'ru', 'index.html')]) {
      expect(readFileSync(f, 'utf8').match(/<meta name="robots"/g) ?? []).toHaveLength(0)
    }
  })
})