import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { listEvents } from './events'
import { LINE_IDS } from './line-ids'
import { EVENT_LINES, MADE, essayLines, getLines, stationsFrom } from './lines'
import type { ManifestPost } from './site'

const post = (slug: string, date: string, category: string | null = 'inner'): ManifestPost => ({
  slug, date, category, updated: null, title: `ru ${slug}`, description: 'd', en: { title: `en ${slug}`, description: 'd' },
})

describe('lines', () => {
  it.each(['en', 'ru'] as const)('%s: the six lines, in track order', loc => {
    expect(getLines(loc).lines.map(l => l.id)).toEqual([...LINE_IDS])
  })
  it('every event has its lines', () => {
    for (const e of listEvents('en')) expect(EVENT_LINES[e.slug]?.length, e.slug).toBeGreaterThan(0)
  })
  it('made things: known lines, a month or "now", unique keys', () => {
    expect(new Set(MADE.map(m => m.key)).size).toBe(MADE.length)
    for (const m of MADE) {
      expect(m.lines.length, m.key).toBeGreaterThan(0)
      for (const l of m.lines) expect(LINE_IDS, m.key).toContain(l)
      expect(m.when, m.key).toMatch(/^(now|20\d\d-(0[1-9]|1[0-2]))$/)
    }
  })
  it('public facts only: no employer, no private repository, no health', () => {
    const text = JSON.stringify([MADE, getLines('en'), getLines('ru')])
    expect(text).not.toMatch(/transdev|waymo|astrolabe|openyoga|liver|detox|печен|детокс/i)
  })
})

describe('stations', () => {
  const events = [
    { slug: 'ai-for-healers', title: 'W', locationLabel: 'Nashville', whenLabel: 'soon' },
    { slug: 'retreat-inner-evolution', title: 'R', locationLabel: 'x', whenLabel: 'x', ended: true },
  ]
  const s = stationsFrom('en', [post('echo', '2027-03-02', 'ai'), post('b', '2026-06-01')], events)
  it('next, now, then newest month first; a past event leaves', () => {
    expect(s[0].key).toBe('event-ai-for-healers')
    expect(s.slice(1, 3).map(x => x.when)).toEqual(['now', 'now'])
    expect(s[3].key).toBe('essay-echo')
    expect(s.map(x => x.key)).not.toContain('event-retreat-inner-evolution')
    const months = s.map(x => x.when).filter(w => /^20/.test(w))
    expect(months).toEqual([...months].sort().reverse())
  })
  it('a date label shows once per group', () => {
    expect(s[1].label).toBe('Now')
    expect(s[2]).toMatchObject({ label: 'Now', repeat: true }) // blank for the eye, read by a screen reader
    expect(s[3].label).toBe('Mar 2027')
  })
  it('links follow the language', () => {
    expect(s[3].href).toBe('/blog/echo/')
    expect(stationsFrom('ru', [post('b', '2026-06-01')], []).find(x => x.key === 'essay-b')?.href).toBe('/ru/blog/b/')
  })
  it('an essay without a rule still gets a line', () => expect(essayLines({ slug: 'new', category: null })).toEqual(['school']))
})

// WCAG AA: line names are text on the page background in both themes.
describe('line colours', () => {
  const css = readFileSync(join(__dirname, '..', 'themes', 'lines.css'), 'utf8')
  const lum = (hex: string) => {
    const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  }
  const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
  it.each([[':root, [data-theme="light"]', '#f3f6f5'], ['[data-theme="dark"] {', '#0a0a0f']])('%s', (sel, bg) => {
    const block = css.slice(css.indexOf(sel), css.indexOf('}', css.indexOf(sel)))
    const colours = [...block.matchAll(/--ln-(\w+): (#[0-9a-f]{6})/g)]
    expect(colours).toHaveLength(LINE_IDS.length)
    for (const [, name, hex] of colours) expect(ratio(hex, bg), name).toBeGreaterThanOrEqual(4.5)
  })
})
