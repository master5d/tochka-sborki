import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { getNeolab } from './neolab'
import { BOOKING, INFO_PATHS, buildContactMailto, aboutMenuLinks, bookingEmbedState, getAbout, infoSitemapEntries, pageMeta } from './about'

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

  it('INFO_PATHS lists the six routes', () => {
    expect(INFO_PATHS).toEqual(['/about/', '/about/team/', '/contact/', '/book/', '/intent/', '/colab/'])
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
      'https://mamaev.coach/intent/',
      'https://mamaev.coach/colab/',
    ])
    expect(e[3].alternates.languages.en).toBe('https://mamaev.coach/en/book/')
    expect(e[4].alternates.languages.en).toBe('https://mamaev.coach/en/intent/')
    expect(e[5].alternates.languages.en).toBe('https://mamaev.coach/en/colab/')
  })

  it('app/sitemap.ts actually uses infoSitemapEntries', () => {
    const src = readFileSync(join(__dirname, '..', 'app', 'sitemap.ts'), 'utf8')
    expect(src).toContain('infoSitemapEntries')
  })
})

describe('about page = neolab description', () => {
  it.each(['ru', 'en'] as const)('%s: title and lead come from the neolab hero', loc => {
    const a = getAbout(loc).aboutPage
    const h = getNeolab(loc).hero
    expect(a.title).toBe(`${h.titleA} ${h.titleB}`)
    expect(a.lead).toBe(h.lead)
    expect(a.eyebrow).toBe(h.eyebrow)
  })
})

describe('contact page follows the eightx contact layout', () => {
  it.each(['ru', 'en'] as const)('%s: book block, message form, email aside, 3 expectation steps', loc => {
    const c = getAbout(loc).contactPage
    expect(c.book.cta.length).toBeGreaterThan(0)
    expect(c.form.fields.map(f => f.name)).toEqual(['name', 'email', 'company', 'topic', 'message'])
    expect(c.form.fields.find(f => f.name === 'topic')?.options?.length).toBeGreaterThanOrEqual(3)
    expect(c.form.fields.filter(f => f.required).map(f => f.name)).toEqual(['name', 'email', 'message'])
    expect(c.email.title.length).toBeGreaterThan(0)
    expect(c.expect.steps).toHaveLength(3)
  })
})

describe('buildContactMailto', () => {
  it('puts the topic and fields into an encoded mailto draft', () => {
    const href = buildContactMailto({ name: 'Анна', email: 'a@b.co', company: 'Acme & Co', topic: 'Коучинг', message: 'Привет!\nНужен звонок' }, 'Тема')
    expect(href.startsWith('mailto:sasha@mamaev.coach?')).toBe(true)
    const q = new URLSearchParams(href.split('?')[1])
    expect(q.get('subject')).toBe('Тема: Коучинг')
    const body = q.get('body') ?? ''
    expect(body).toContain('Анна')
    expect(body).toContain('a@b.co')
    expect(body).toContain('Acme & Co')
    expect(body).toContain('Привет!\nНужен звонок')
  })
  it('omits empty optional fields and the topic suffix', () => {
    const href = buildContactMailto({ name: 'N', email: 'e@x.co', company: '', topic: '', message: 'm' }, 'S')
    const q = new URLSearchParams(href.split('?')[1])
    expect(q.get('subject')).toBe('S')
    expect(q.get('body')).not.toMatch(/Company|Компания/)
  })
})

describe('colab page meta', () => {
  it('en canonical and x-default', () => {
    const m = pageMeta('en', 'colab')
    expect(m.alternates.canonical).toBe('https://mamaev.coach/en/colab/')
    expect(m.alternates.languages['x-default']).toBe('https://mamaev.coach/colab/')
  })
})
