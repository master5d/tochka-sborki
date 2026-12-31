import { describe, it, expect } from 'vitest'
import { getEvent, listEvents, EVENTS } from './events'

describe('getEvent', () => {
  it('returns the seeded retreat config in ru and en', () => {
    const ru = getEvent('retreat-inner-evolution', 'ru')
    const en = getEvent('retreat-inner-evolution', 'en')
    expect(ru).not.toBeNull()
    expect(en).not.toBeNull()
    expect(ru!.slug).toBe('retreat-inner-evolution')
    expect(en!.slug).toBe('retreat-inner-evolution')
  })

  it('returns null for an unknown slug', () => {
    expect(getEvent('nope', 'ru')).toBeNull()
  })
})

describe('listEvents', () => {
  it('returns a non-empty array per locale', () => {
    expect(listEvents('ru').length).toBeGreaterThan(0)
    expect(listEvents('en').length).toBeGreaterThan(0)
  })
})

describe('seeded retreat content (both locales)', () => {
  for (const locale of ['ru', 'en'] as const) {
    it(`${locale}: lead tag, consent, cta, expectations are present`, () => {
      const e = getEvent('retreat-inner-evolution', locale)!
      expect(e.capture.event).toBe('retreat-inner-evolution')
      expect(e.capture.consentLabel.length).toBeGreaterThan(0)
      expect(e.capture.cta.length).toBeGreaterThan(0)
      expect(e.whatToExpect.length).toBeGreaterThan(0)
    })
  }
})

describe('EVENTS shape', () => {
  it('every slug key matches its config slug in both locales', () => {
    for (const slug of Object.keys(EVENTS)) {
      expect(EVENTS[slug].ru.slug).toBe(slug)
      expect(EVENTS[slug].en.slug).toBe(slug)
    }
  })
})

describe('retreat window in America/Chicago', () => {
  for (const locale of ['ru', 'en'] as const) {
    it(`${locale}: keeps the final day, then offers only next intake on both surfaces`, () => {
      const slug = 'retreat-inner-evolution'
      const last = new Date('2026-12-01T05:59:59Z')
      const after = new Date('2026-12-01T06:00:00Z')
      const old = getEvent(slug, locale, last)!
      expect(old.whenLabel).toContain(locale === 'ru' ? 'Осень 2026' : 'Fall 2026')
      const next = getEvent(slug, locale, after)!
      expect(JSON.stringify(next)).not.toMatch(/Осень 2026|Fall 2026|даты уточняются|dates TBA|ближайших датах|upcoming dates/)
      expect(next.capture.heading).toMatch(locale === 'ru' ? /следующем наборе/i : /next retreat/i)
      expect(next.capture.event).toBe(slug)
      expect(listEvents(locale, after).find(e => e.slug === slug)).toEqual(next)
      expect(getEvent('ai-for-healers', locale, last)).toEqual(getEvent('ai-for-healers', locale, after))
    })
  }
})
