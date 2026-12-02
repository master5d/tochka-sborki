import { describe, it, expect } from 'vitest'
import type { Post } from './posts'
import { parseTopic, filterByTopic, splitLatest, availableTopics, buildToc, relatedCards, toCardData, resolveTopic, activeSectionId, buildFaqJsonLd } from './blog-shell'

const f = (slug: string, over: Partial<Post> = {}): Post => ({
  slug, title: slug, description: 'x', date: '2026-01-01', author: 'X', readingTime: '1', tags: [], related: [], ...over,
})

describe('parseTopic', () => {
  it('unknown value falls back to all', () => {
    expect(parseTopic('nonsense')).toBe('all')
    expect(parseTopic(null)).toBe('all')
    expect(parseTopic(undefined)).toBe('all')
    expect(parseTopic('')).toBe('all')
  })
  it('known category passes through', () => {
    expect(parseTopic('infra')).toBe('infra')
  })
})

describe('filterByTopic', () => {
  const set = [f('a', { category: 'ai' }), f('b', { category: 'infra' }), f('c')]
  it('all keeps every post, uncategorised included', () => {
    expect(filterByTopic(set, 'all').map(p => p.slug)).toEqual(['a', 'b', 'c'])
  })
  it('a topic keeps only its posts, order preserved', () => {
    expect(filterByTopic(set, 'infra').map(p => p.slug)).toEqual(['b'])
  })
  it('a topic without posts gives an empty list', () => {
    expect(filterByTopic(set, 'inner')).toEqual([])
  })
})

describe('splitLatest', () => {
  it('empty input gives no latest', () => {
    expect(splitLatest([])).toEqual({ latest: null, rest: [] })
  })
  it('first is latest, the rest follow', () => {
    const r = splitLatest([f('a'), f('b'), f('c')])
    expect(r.latest?.slug).toBe('a')
    expect(r.rest.map(p => p.slug)).toEqual(['b', 'c'])
  })
})

describe('availableTopics', () => {
  it('lists only topics that have posts, in CATEGORIES order', () => {
    const set = [f('a', { category: 'practice' }), f('b', { category: 'ai' }), f('c')]
    expect(availableTopics(set)).toEqual(['ai', 'practice'])
  })
  it('no categorised posts gives no topics', () => {
    expect(availableTopics([f('a')])).toEqual([])
  })
})

describe('buildToc', () => {
  it('slugifies cyrillic and disambiguates duplicates', () => {
    expect(buildToc(['Один', 'Один', 'Два тут']).map(t => t.id)).toEqual(['один', 'один-2', 'два-тут'])
  })
  it('keeps the visible text', () => {
    expect(buildToc(['Что такое «агент»?'])[0].text).toBe('Что такое «агент»?')
  })
  it('drops empty headings', () => {
    expect(buildToc(['', '   '])).toEqual([])
  })
  it('a heading made only of punctuation still gets a stable id', () => {
    const t = buildToc(['???', '!!!'])
    expect(t.map(x => x.id)).toEqual(['section', 'section-2'])
  })
})

describe('relatedCards', () => {
  const all = [
    f('self', { category: 'ai', date: '2026-05-01' }),
    f('r1', { category: 'infra', date: '2026-01-01' }),
    f('same1', { category: 'ai', date: '2026-04-01' }),
    f('same2', { category: 'ai', date: '2026-03-01' }),
    f('same3', { category: 'ai', date: '2026-02-01' }),
    f('other', { category: 'inner', date: '2026-06-01' }),
  ]
  it('explicit related first, then same-category newest, never itself, max 3', () => {
    const self = { ...all[0], related: ['r1'] }
    expect(relatedCards(self, all).map(p => p.slug)).toEqual(['r1', 'same1', 'same2'])
  })
  it('does not duplicate an explicit related that is also same-category', () => {
    const self = { ...all[0], related: ['same1'] }
    expect(relatedCards(self, all).map(p => p.slug)).toEqual(['same1', 'same2', 'same3'])
  })
  it('unknown related slug is skipped; no category and no related gives empty', () => {
    expect(relatedCards(f('x', { related: ['ghost'] }), all)).toEqual([])
  })
  it('respects limit', () => {
    expect(relatedCards(all[0], all, 1)).toHaveLength(1)
  })
})

describe('toCardData', () => {
  it('ru: root-relative href with trailing slash, plain serialisable fields', () => {
    const c = toCardData(f('abc', { category: 'ai', cover: '/c.png' }), 'ru')
    expect(c.href).toBe('/blog/abc/')
    expect(c).toMatchObject({ slug: 'abc', category: 'ai', cover: '/c.png', title: 'abc' })
    expect(JSON.parse(JSON.stringify(c))).toEqual(c)
  })
  it('en: href under /en/blog/ and en title', () => {
    const p = f('abc', { en: { title: 'EN title', description: 'd', readingTime: '2 min' } })
    const c = toCardData(p, 'en')
    expect(c.href).toBe('/en/blog/abc/')
    expect(c.title).toBe('EN title')
    expect(c.readingTime).toBe('2 min')
  })
})

describe('resolveTopic', () => {
  it('a known topic that has posts in this locale stays', () => {
    expect(resolveTopic('ai', ['ai', 'agents'])).toBe('ai')
  })
  it('a known topic without posts in this locale falls back to all', () => {
    expect(resolveTopic('infra', ['ai', 'agents'])).toBe('all')
  })
  it('garbage and empty fall back to all', () => {
    expect(resolveTopic('zzz', ['ai'])).toBe('all')
    expect(resolveTopic(null, ['ai'])).toBe('all')
  })
})

describe('buildToc with ids already in the document', () => {
  it('a generated id never reuses a taken one', () => {
    expect(buildToc(['Setup'], new Set(['setup'])).map(t => t.id)).toEqual(['setup-2'])
  })
  it('taken ids and duplicates compose', () => {
    expect(buildToc(['Setup', 'Setup'], new Set(['setup'])).map(t => t.id)).toEqual(['setup-2', 'setup-3'])
  })
})

describe('activeSectionId', () => {
  const tops = [{ id: 'a', top: -300 }, { id: 'b', top: 40 }, { id: 'c', top: 600 }]
  it('empty list → null', () => {
    expect(activeSectionId([], 100)).toBeNull()
  })
  it('before the first heading → null', () => {
    expect(activeSectionId([{ id: 'a', top: 500 }], 100)).toBeNull()
  })
  it('picks the last heading at or above the offset', () => {
    expect(activeSectionId(tops, 100)).toBe('b')
    expect(activeSectionId(tops, 40)).toBe('b')
  })
  it('after the last heading → last id', () => {
    expect(activeSectionId(tops, 9999)).toBe('c')
  })
})

describe('buildFaqJsonLd', () => {
  it('empty → null', () => {
    expect(buildFaqJsonLd([])).toBeNull()
  })
  it('builds a schema.org FAQPage', () => {
    const j = buildFaqJsonLd([{ q: 'Q1', a: 'A1' }, { q: 'Q2', a: 'A2' }]) as Record<string, any>
    expect(j['@context']).toBe('https://schema.org')
    expect(j['@type']).toBe('FAQPage')
    expect(j.mainEntity).toHaveLength(2)
    expect(j.mainEntity[0]).toEqual({ '@type': 'Question', name: 'Q1', acceptedAnswer: { '@type': 'Answer', text: 'A1' } })
  })
})
