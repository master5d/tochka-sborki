import { relatedCards } from './blog-shell'
import { describe, it, expect } from 'vitest'
import { visible, CATEGORIES, getAllPosts, getGraphEntries, getPost, formatDate, postUrl, firstUrl, localizedPost, stripOrigin, langTag, posts, type Post, type Locale } from './posts'

describe('posts registry', () => {
  it('getAllPosts excludes drafts', () => {
    const hasDraft = posts.some(p => p.draft)
    const out = getAllPosts()
    expect(out.every(p => !p.draft)).toBe(true)
    if (hasDraft) expect(out.length).toBeLessThan(posts.length)
  })

  it('getAllPosts sorts newest-first by date', () => {
    const out = getAllPosts()
    for (let i = 1; i < out.length; i++) {
      expect(out[i - 1].date >= out[i].date).toBe(true)
    }
  })

  it('getPost returns a post by slug, or undefined', () => {
    expect(getPost('prologue')?.slug).toBe('prologue')
    expect(getPost('nope')).toBeUndefined()
  })

  it('getPost returns drafts too (preview), unlike getAllPosts', () => {
    expect(typeof getPost('prologue')).toBe('object')
  })

  it('getAllPosts removes drafts and sorts desc, given a fixture set', () => {
    const f = (slug: string, date: string, draft?: boolean): Post => ({
      slug, title: slug.toUpperCase(), description: 'x', date,
      author: 'X', readingTime: '1', tags: [], related: [], draft,
    })
    const out = getAllPosts('ru', [f('a', '2026-01-01'), f('b', '2026-03-01', true), f('c', '2026-02-01')])
    expect(out.map(p => p.slug)).toEqual(['c', 'a']) // draft 'b' dropped, rest newest-first
  })

  it('formatDate renders an ISO date in Russian', () => {
    expect(formatDate('2026-05-30')).toBe('30 мая 2026')
    expect(formatDate('2026-01-01')).toBe('1 января 2026')
  })

  it('postUrl builds the canonical trailing-slash URL', () => {
    expect(postUrl('prologue')).toBe('https://mamaev.coach/ru/blog/prologue/')
  })

  it('the prologue post exists with required metadata', () => {
    const p = getPost('prologue')!
    expect(p.title).toBe('Точка Сборки. Пролог')
    expect(p.description.length).toBeGreaterThan(0)
    expect(p.author).toBe('Александр Мамаев')
    expect(Array.isArray(p.tags)).toBe(true)
    expect(Array.isArray(p.related)).toBe(true)
  })

  it('getAllPosts("en") returns only posts with an en block', () => {
    const f = (slug: string, date: string, en?: { title: string; description: string; readingTime: string }): Post => ({
      slug, title: slug.toUpperCase(), description: 'x', date,
      author: 'X', readingTime: '1', tags: [], related: [], en,
    })
    const set = [
      f('a', '2026-01-01', { title: 'A', description: 'da', readingTime: '~1 min' }),
      f('b', '2026-02-01'), // no en → hidden from EN
    ]
    expect(getAllPosts('en', set).map(p => p.slug)).toEqual(['a'])
    expect(getAllPosts('ru', set).map(p => p.slug)).toEqual(['b', 'a']) // ru shows all, newest-first
  })

  it('postUrl is locale-aware', () => {
    expect(postUrl('prologue')).toBe('https://mamaev.coach/ru/blog/prologue/')
    expect(postUrl('prologue', 'ru')).toBe('https://mamaev.coach/ru/blog/prologue/')
    expect(postUrl('prologue', 'en')).toBe('https://mamaev.coach/blog/prologue/')
  })

  it('firstUrl keeps the address a post was born with across the language swap', () => {
    const old = { slug: 'x', date: '2026-12-30' } as Post
    const fresh = { slug: 'x', date: '2027-01-02' } as Post
    expect(firstUrl(old, 'ru')).toBe('https://mamaev.coach/blog/x/')
    expect(firstUrl(old, 'en')).toBe('https://mamaev.coach/en/blog/x/')
    expect(firstUrl(fresh, 'ru')).toBe('https://mamaev.coach/ru/blog/x/')
    expect(firstUrl(fresh, 'en')).toBe('https://mamaev.coach/blog/x/')
  })

  it('formatDate renders English dates with locale "en"', () => {
    expect(formatDate('2026-06-02', 'en')).toBe('2 June 2026')
    expect(formatDate('2026-01-01', 'en')).toBe('1 January 2026')
    expect(formatDate('2026-05-30')).toBe('30 мая 2026') // ru default unchanged
  })

  it('localizedPost resolves ru canon and en mirror', () => {
    const p: Post = {
      slug: 's', title: 'РУ', description: 'ру-описание', date: '2026-06-02',
      author: 'X', readingTime: '~5 мин', tags: [], related: [],
      en: { title: 'EN', description: 'en-desc', readingTime: '~5 min' },
    }
    const ru = localizedPost(p, 'ru')
    expect([ru.title, ru.url, ru.langTag]).toEqual(['РУ', 'https://mamaev.coach/ru/blog/s/', 'ru-RU'])
    const en = localizedPost(p, 'en')
    expect([en.title, en.description, en.readingTime, en.url, en.langTag])
      .toEqual(['EN', 'en-desc', '~5 min', 'https://mamaev.coach/blog/s/', 'en-US'])
  })

  it('localizedPost falls back to ru canon when en is absent', () => {
    const p: Post = {
      slug: 's', title: 'РУ', description: 'd', date: '2026-06-02',
      author: 'X', readingTime: '~5 мин', tags: [], related: [],
    }
    expect(localizedPost(p, 'en').title).toBe('РУ') // graceful: never throws on missing en
  })

  it('stripOrigin makes an absolute site URL root-relative', () => {
    expect(stripOrigin('https://mamaev.coach/blog/x/')).toBe('/blog/x/')
    expect(stripOrigin('https://mamaev.coach/ru/blog/x/')).toBe('/ru/blog/x/')
    expect(stripOrigin('/already/relative/')).toBe('/already/relative/') // leaves non-origin paths alone
  })

  it('langTag maps locale to a BCP-47 tag', () => {
    expect(langTag('en')).toBe('en-US')
    expect(langTag('ru')).toBe('ru-RU')
  })

  it('the nervous-strength post exists with required metadata', () => {
    const p = getPost('nervous-strength')!
    expect(p.title.length).toBeGreaterThan(0)
    expect(p.description.length).toBeGreaterThan(0)
    expect(p.author).toBe('Александр Мамаев')
    expect(Array.isArray(p.tags)).toBe(true)
    expect(Array.isArray(p.related)).toBe(true)
    expect(p.en).toBeTruthy()
    expect(p.en!.title.length).toBeGreaterThan(0)
  })

  it('getAllPosts excludes notes (essays only)', () => {
    const f = (slug: string, kind?: 'note' | 'post'): Post => ({
      slug, title: slug, description: 'x', date: '2026-01-01', author: 'X', readingTime: '1', tags: [], related: [], kind,
    })
    const set = [f('essay'), f('atom', 'note')]
    expect(getAllPosts('ru', set).map(p => p.slug)).toEqual(['essay'])
  })

  it('getGraphEntries includes both posts and notes (newest-first)', () => {
    const f = (slug: string, date: string, kind?: 'note' | 'post'): Post => ({
      slug, title: slug, description: 'x', date, author: 'X', readingTime: '1', tags: [], related: [], kind,
    })
    const set = [f('essay', '2026-01-01'), f('atom', '2026-02-01', 'note')]
    expect(getGraphEntries('ru', set).map(p => p.slug)).toEqual(['atom', 'essay'])
  })

  it('getGraphEntries drops drafts and respects the en locale', () => {
    const f = (slug: string, en?: { title: string; description: string; readingTime: string }, draft?: boolean): Post => ({
      slug, title: slug, description: 'x', date: '2026-01-01', author: 'X', readingTime: '1', tags: [], related: [], kind: 'note', en, draft,
    })
    const set = [f('a', { title: 'A', description: 'd', readingTime: '1' }), f('b'), f('c', undefined, true)]
    expect(getGraphEntries('en', set).map(p => p.slug)).toEqual(['a'])
  })
})

describe('showcase deep-dive contract', () => {
  const CONTRACT_SLUGS = ['echo', 'diagram-canvas', 'the-site-itself', 'second-brain']
  for (const slug of CONTRACT_SLUGS) {
    it(`${slug}: published bilingual post exists`, () => {
      const p = getPost(slug)
      expect(p, slug).toBeTruthy()
      expect(p!.draft, `${slug} must not be draft`).toBeFalsy()
      expect(p!.author).toBe('Александр Мамаев')
      expect(p!.en, `${slug} needs an en block`).toBeTruthy()
      expect(getAllPosts('ru').some(x => x.slug === slug), `${slug} in ru index`).toBe(true)
      expect(getAllPosts('en').some(x => x.slug === slug), `${slug} in en index`).toBe(true)
    })
  }
})

describe('shell fields (category / takeaways / cover)', () => {
  const base = (over: Partial<Post> = {}): Post => ({
    slug: 's', title: 'T', description: 'd', date: '2026-01-01', author: 'X', readingTime: '1', tags: [], related: [], ...over,
  })

  it('CATEGORIES lists the five topics in display order', () => {
    expect([...CATEGORIES]).toEqual(['ai', 'agents', 'infra', 'practice', 'inner'])
  })

  it('localizedPost: aiAssisted is false unless the post sets it true (both locales)', () => {
    expect(localizedPost(base(), 'ru').aiAssisted).toBe(false)
    expect(localizedPost(base({ aiAssisted: true, en: { title: 'T', description: 'd', readingTime: '1' } }), 'en').aiAssisted).toBe(true)
    expect(localizedPost(base({ aiAssisted: true }), 'ru').aiAssisted).toBe(true)
  })

  it('localizedPost gives an empty takeaways array when the post has none', () => {
    expect(localizedPost(base(), 'ru').takeaways).toEqual([])
  })

  it('localizedPost passes ru takeaways, category and cover through', () => {
    const r = localizedPost(base({ takeaways: ['x'], category: 'infra', cover: '/c.png' }), 'ru')
    expect(r.takeaways).toEqual(['x'])
    expect(r.category).toBe('infra')
    expect(r.cover).toBe('/c.png')
  })

  it('en takeaways come from the en block, not the ru canon', () => {
    const p = base({ takeaways: ['ру'], en: { title: 'T', description: 'd', readingTime: '1', takeaways: ['en'] } })
    expect(localizedPost(p, 'en').takeaways).toEqual(['en'])
  })

  it('en post without en.takeaways gets an empty array (no ru leak)', () => {
    const p = base({ takeaways: ['ру'], en: { title: 'T', description: 'd', readingTime: '1' } })
    expect(localizedPost(p, 'en').takeaways).toEqual([])
  })

  it('every registry category is a known one', () => {
    for (const p of posts) if (p.category) expect(CATEGORIES).toContain(p.category)
  })
})

describe('faq field', () => {
  const base = (over: Partial<Post> = {}): Post => ({
    slug: 's', title: 'T', description: 'd', date: '2026-01-01', author: 'X', readingTime: '1', tags: [], related: [], ...over,
  })

  it('localizedPost gives an empty faq array when the post has none', () => {
    expect(localizedPost(base(), 'ru').faq).toEqual([])
  })

  it('ru faq passes through and drops pairs with an empty q or a', () => {
    const r = localizedPost(base({ faq: [{ q: 'Q1', a: 'A1' }, { q: '', a: 'x' }, { q: 'Q3', a: '  ' }] }), 'ru')
    expect(r.faq).toEqual([{ q: 'Q1', a: 'A1' }])
  })

  it('en faq comes from the en block, never the ru canon', () => {
    const p = base({ faq: [{ q: 'ру', a: 'ру' }], en: { title: 'T', description: 'd', readingTime: '1', faq: [{ q: 'en', a: 'en' }] } })
    expect(localizedPost(p, 'en').faq).toEqual([{ q: 'en', a: 'en' }])
  })

  it('en post without en.faq gets an empty array (no ru leak)', () => {
    const p = base({ faq: [{ q: 'ру', a: 'ру' }], en: { title: 'T', description: 'd', readingTime: '1' } })
    expect(localizedPost(p, 'en').faq).toEqual([])
  })
})

describe('draft FAQs of the three newest posts', () => {
  const newest = getAllPosts('ru').filter(p => (p.kind ?? 'post') === 'post').slice(0, 3)

  it('has three newest posts', () => {
    expect(newest).toHaveLength(3)
  })

  for (const locale of ['ru', 'en'] as const) {
    it(`${locale}: each translated newest post has 4–5 complete FAQ pairs`, () => {
      for (const p of newest) {
        if (locale === 'en' && !p.en) continue
        const faq = localizedPost(p, locale).faq
        expect(faq.length, `${locale}/${p.slug}`).toBeGreaterThanOrEqual(4)
        expect(faq.length, `${locale}/${p.slug}`).toBeLessThanOrEqual(5)
      }
    })
  }
})

describe('Jev committee FAQ answers the day outcome (fact-checked against the post text 2026-12-02)', () => {
  const p = getPost('komitet-dlya-odnoy-modeli-kak-solo-laboratoriya-za-odin-den-reshala-puskat-li-v')!
  const outcome = p.faq!.find(f => f.q.startsWith('Чем закончился день'))!
  it('says the final result: nothing adopted, Jev frozen', () => {
    expect(outcome.a).toContain('0 внедрений')
    expect(outcome.a).toContain('заморожен')
  })
  it('names the condition to return', () => {
    expect(outcome.a).toContain('трёхсот')
  })
})

describe('publication window', () => {
  const now = new Date('2026-07-01T04:59:59Z')
  const base = getPost('prologue')!
  const essay = { ...base, slug: 'today', category: 'ai' as const, date: '2026-06-30', related: ['draft', 'later'] }
  const source = [essay, { ...essay, slug: 'draft', draft: true }, { ...essay, slug: 'later', date: '2026-07-01' }]
  for (const locale of ['ru', 'en'] as const) {
    it(`${locale}: lists and graph open on Chicago midnight, including daylight saving`, () => {
      expect(getAllPosts(locale, source, now).map(p => p.slug)).toEqual(['today'])
      expect(getGraphEntries(locale, source, now).map(p => p.slug)).toEqual(['today'])
      expect(getAllPosts(locale, source, new Date('2026-07-01T05:00:00Z')).map(p => p.slug)).toEqual(['later', 'today'])
    })
    it(`${locale}: direct page gate rejects both unpublished posts`, () => {
      expect(source.map(p => visible(p, locale, now))).toEqual([true, false, false])
    })
    it(`${locale}: explicit and fallback related cards ignore drafts and future posts`, () => {
      expect(relatedCards(essay, getAllPosts(locale, source, now))).toEqual([])
      expect(relatedCards({ ...essay, related: [] }, getAllPosts(locale, source, now))).toEqual([])
    })
  }

  it('every related slug exists in the full registry, including unpublished entries', () => {
    const slugs = new Set(posts.map(p => p.slug))
    for (const p of posts) for (const slug of p.related) expect(slugs.has(slug), p.slug + ' → ' + slug).toBe(true)
  })
})
