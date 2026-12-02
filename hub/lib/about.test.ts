import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { BOOKING, INFO_PATHS, aboutMenuLinks, bookingEmbedState, getAbout, infoSitemapEntries, pageMeta } from './about'

const keysOf = (o: unknown, prefix = ''): string[] =>
  typeof o === 'object' && o !== null && !Array.isArray(o)
    ? Object.entries(o).flatMap(([k, v]) => keysOf(v, `${prefix}${k}.`))
    : Array.isArray(o)
      ? o.flatMap((v, i) => keysOf(v, `${prefix}${i}.`))
      : [prefix]

describe('about content', () => {
  it('ru and en have the same shape', () => {
    expect(keysOf(getAbout('en')).sort()).toEqual(keysOf(getAbout('ru')).sort())
  })

  it('no string is empty', () => {
    for (const loc of ['ru', 'en'] as const) {
      const walk = (o: unknown, path: string): void => {
        if (typeof o === 'string') expect(o.trim().length, `${loc}/${path}`).toBeGreaterThan(0)
        else if (Array.isArray(o)) o.forEach((v, i) => walk(v, `${path}.${i}`))
        else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => walk(v, `${path}.${k}`))
      }
      walk(getAbout(loc), '')
    }
  })

  it('does not mention Notion Calendar (owner chose Google only)', () => {
    expect(JSON.stringify([getAbout('ru'), getAbout('en')])).not.toMatch(/notion/i)
  })
})

describe('aboutMenuLinks', () => {
  it('ru links are root-relative with trailing slash', () => {
    const m = aboutMenuLinks('ru')
    expect(m.team).toBe('/about/team/')
    expect(m.company.map(c => c.href)).toEqual(['/about/', '/contact/'])
    expect(m.book).toBe('/book/')
  })

  it('en links are prefixed with /en/', () => {
    const m = aboutMenuLinks('en')
    expect(m.team).toBe('/en/about/team/')
    expect(m.company.map(c => c.href)).toEqual(['/en/about/', '/en/contact/'])
    expect(m.book).toBe('/en/book/')
  })
})

describe('booking', () => {
  it('embed url is the Google appointment-schedule embed form', () => {
    expect(BOOKING.embedUrl).toMatch(/^https:\/\/calendar\.google\.com\/calendar\/appointments\/schedules\/[\w-]+\?gv=true$/)
  })

  it('short url is the calendar.app.google link (fallback button)', () => {
    expect(BOOKING.shortUrl).toMatch(/^https:\/\/calendar\.app\.google\/[\w]+$/)
  })

  it('bookingEmbedState: empty and foreign hosts fall back', () => {
    expect(bookingEmbedState('')).toEqual({ kind: 'fallback' })
    expect(bookingEmbedState('https://evil.example/x?gv=true')).toEqual({ kind: 'fallback' })
    expect(bookingEmbedState('http://calendar.google.com/calendar/appointments/schedules/a?gv=true')).toEqual({ kind: 'fallback' })
    expect(bookingEmbedState('not a url')).toEqual({ kind: 'fallback' })
  })

  it('bookingEmbedState: google calendar https url embeds', () => {
    expect(bookingEmbedState(BOOKING.embedUrl)).toEqual({ kind: 'embed', url: BOOKING.embedUrl })
  })
})

describe('pageMeta', () => {
  it('canonical and alternates point at the right locale paths', () => {
    const m = pageMeta('en', 'team')
    expect(m.alternates.canonical).toBe('https://mamaev.coach/en/about/team/')
    expect(m.alternates.languages['ru-RU']).toBe('https://mamaev.coach/about/team/')
    expect(pageMeta('ru', 'book').alternates.canonical).toBe('https://mamaev.coach/book/')
  })

  it('every page has a title and description in both locales', () => {
    for (const key of ['about', 'team', 'contact', 'book'] as const) {
      for (const loc of ['ru', 'en'] as const) {
        const m = pageMeta(loc, key)
        expect(m.title.length, `${loc}/${key}`).toBeGreaterThan(0)
        expect(m.description.length, `${loc}/${key}`).toBeGreaterThan(0)
      }
    }
  })

  it('INFO_PATHS lists the four routes', () => {
    expect(INFO_PATHS).toEqual(['/about/', '/about/team/', '/contact/', '/book/'])
  })
})

describe('sitemap wiring', () => {
  it('infoSitemapEntries gives each page its en alternate', () => {
    const e = infoSitemapEntries('2026-12-01')
    expect(e.map(x => x.url)).toEqual([
      'https://mamaev.coach/about/',
      'https://mamaev.coach/about/team/',
      'https://mamaev.coach/contact/',
      'https://mamaev.coach/book/',
    ])
    expect(e[3].alternates.languages.en).toBe('https://mamaev.coach/en/book/')
  })

  it('app/sitemap.ts actually uses infoSitemapEntries', () => {
    const src = readFileSync(join(__dirname, '..', 'app', 'sitemap.ts'), 'utf8')
    expect(src).toContain('infoSitemapEntries')
  })
})
