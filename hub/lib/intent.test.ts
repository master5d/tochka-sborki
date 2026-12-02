import { describe, it, expect } from 'vitest'
import { getIntent } from './intent'
import { navItems } from './neolab'

const flat = (o: unknown): string[] =>
  typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(flat) : o && typeof o === 'object' ? Object.values(o).flatMap(flat) : []
const shape = (o: unknown): unknown =>
  Array.isArray(o) ? o.map(shape) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shape(v)])) : 'str'

describe('intent page content (public retelling of INTENT.md)', () => {
  it('ru and en have the same structure', () => {
    expect(shape(getIntent('en'))).toEqual(shape(getIntent('ru')))
  })
  it('has no empty strings and covers the eight sections of the source', () => {
    for (const loc of ['ru', 'en'] as const) {
      const c = getIntent(loc)
      for (const s of flat(c)) expect(s.trim().length).toBeGreaterThan(0)
      expect(c.sections.map(s => s.id)).toEqual(['what', 'vector', 'health', 'not', 'conflict', 'silent', 'open'])
    }
  })
  it('keeps private lab internals out of the public text', () => {
    const text = [getIntent('ru'), getIntent('en')].flatMap(flat).join('\n')
    expect(text).not.toMatch(/\$\s?\d|private-repos|passkey|Labwatch|telos|SOVRN|NAUTILUS|memgate|\bPHI\b|\.env|gateway-key/i)
  })
  it('says the conflict order is derived, not yet confirmed (honesty note from the source)', () => {
    expect(getIntent('ru').sections.find(s => s.id === 'conflict')?.note).toMatch(/подтвержд/i)
    expect(getIntent('en').sections.find(s => s.id === 'conflict')?.note).toMatch(/confirm/i)
  })
})

describe('top navigation items', () => {
  it('ru: Lab first (home), then Efforts, Intent, Events, Blog, Colab', () => {
    const items = navItems('ru')
    expect(items.map(i => i.label)).toEqual(['Лаба', 'Efforts', 'Intent', 'События', 'Блог', 'Colab'])
    expect(items.map(i => i.href)).toEqual(['/', '/projects/', '/intent/', '/events/', '/blog/', '/colab/'])
  })
  it('en: same order under /en/', () => {
    const items = navItems('en')
    expect(items.map(i => i.label)).toEqual(['Lab', 'Efforts', 'Intent', 'Events', 'Blog', 'Colab'])
    expect(items.map(i => i.href)).toEqual(['/en/', '/en/projects/', '/en/intent/', '/en/events/', '/en/blog/', '/en/colab/'])
  })
})
