import { describe, it, expect } from 'vitest'
import { CATEGORIES } from './posts'
import { getShellStrings } from './blog-strings'

describe('shell strings', () => {
  for (const loc of ['ru', 'en'] as const) {
    it(`${loc}: every category has a non-empty label`, () => {
      const s = getShellStrings(loc)
      for (const c of CATEGORIES) expect(s.categories[c].trim().length, `${loc}/${c}`).toBeGreaterThan(0)
    })

    it(`${loc}: every UI string is non-empty`, () => {
      const s = getShellStrings(loc)
      for (const [k, v] of Object.entries(s)) {
        if (typeof v === 'string') expect(v.trim().length, `${loc}/${k}`).toBeGreaterThan(0)
      }
      expect(s.aboutAuthor.name.length).toBeGreaterThan(0)
      expect(s.aboutAuthor.line.length).toBeGreaterThan(0)
    })
  }

  it('author heading, faq label and author path are set for both locales', () => {
    const ru = getShellStrings('ru'), en = getShellStrings('en')
    expect(ru.aboutAuthor.heading).toBe('Об авторе')
    expect(en.aboutAuthor.heading).toBe('About the author')
    expect(ru.faqLabel).toBe('Частые вопросы')
    expect(en.faqLabel).toBe('FAQ')
    expect(ru.authorPath).toBe('/about/team/')
    expect(en.authorPath).toBe('/en/about/team/')
  })

  it('AI-disclosure label is set for both locales', () => {
    for (const loc of ['ru', 'en'] as const) expect(getShellStrings(loc).aiAssistedLabel.trim().length).toBeGreaterThan(0)
  })

  it('ru and en differ (not copy-pasted)', () => {
    expect(getShellStrings('ru').allLabel).not.toBe(getShellStrings('en').allLabel)
  })
})
