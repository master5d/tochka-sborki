import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { validateIssue, buildIssue, optArg } from './build.mjs'

const ru = () => ({
  number: 1,
  date: '2026-12-01',
  lang: 'ru',
  preheader: 'Новый текст блога и ещё четыре, которые стоит открыть.',
  lead: 'komitet-dlya-odnoy-modeli-kak-solo-laboratoriya-za-odin-den-reshala-puskat-li-v',
  leadNote: 'Короткая заметка к лиду.',
  numbers: [{ value: '28', label: 'кейсов' }],
  more: ['odna-dver-v-mashinnyy-zal-kak-ya-perestal-razdavat-ai-klyuchi-kazhdomu-prilozhen', 'assembly-point', 'echo', 'the-site-itself'],
  signoff: 'Ответьте на письмо — прочитаю. — Александр',
})

const en = () => ({
  number: 1,
  date: '2026-12-01',
  lang: 'en',
  preheader: 'One new essay and four more worth opening.',
  lead: 'assembly-point',
  numbers: [],
  more: ['echo', 'the-site-itself', 'second-brain', 'diagram-canvas'],
  signoff: 'Just reply to this email. — Alexander',
})

describe('validateIssue', () => {
  it('accepts a good ru and a good en issue', () => {
    expect(() => validateIssue(ru(), 'ru')).not.toThrow()
    expect(() => validateIssue(en(), 'en')).not.toThrow()
  })
  it('unknown slug throws and names the slug', () => {
    const i = ru(); i.more[2] = 'no-such-post'
    expect(() => validateIssue(i, 'ru')).toThrow(/no-such-post/)
  })
  it('empty lead throws', () => {
    const i = ru(); i.lead = ''
    expect(() => validateIssue(i, 'ru')).toThrow(/lead/)
  })
  it('en issue on a post without an en block throws', () => {
    const i = en(); i.more[0] = 'komitet-dlya-odnoy-modeli-kak-solo-laboratoriya-za-odin-den-reshala-puskat-li-v'
    expect(() => validateIssue(i, 'en')).toThrow(/komitet/)
  })
  it('three "more" items throws (exactly four)', () => {
    const i = ru(); i.more.pop()
    expect(() => validateIssue(i, 'ru')).toThrow(/more/)
  })
  it('more than three numbers throws', () => {
    const i = ru(); i.numbers = [1, 2, 3, 4].map(n => ({ value: String(n), label: 'x' }))
    expect(() => validateIssue(i, 'ru')).toThrow(/numbers/)
  })
  it('lang mismatch throws', () => {
    expect(() => validateIssue(ru(), 'en')).toThrow(/lang/)
  })
  it('lead repeated inside "more" throws', () => {
    const i = ru(); i.more[0] = i.lead
    expect(() => validateIssue(i, 'ru')).toThrow(/lead/)
  })
})

describe('buildIssue', () => {
  it('html carries the unsubscribe macro, the issue number and the utm campaign', () => {
    const { html } = buildIssue(validateIssue(ru(), 'ru'))
    expect(html).toContain('{{ UnsubscribeURL }}')
    expect(html).toContain('001')
    expect(html).toContain('utm_campaign=issue-001')
  })
  it('subject names the lead post', () => {
    const { subject } = buildIssue(validateIssue(en(), 'en'))
    expect(subject).toContain('Assembly Point')
  })
  it('user strings are escaped, not injected', () => {
    const i = ru(); i.signoff = '<script>alert(1)</script>'
    const { html } = buildIssue(validateIssue(i, 'ru'))
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })
  it('no external images, scripts or stylesheets', () => {
    const { html } = buildIssue(validateIssue(ru(), 'ru'))
    expect(html).not.toMatch(/<img/i)
    expect(html).not.toMatch(/<script/i)
    expect(html).not.toMatch(/<link/i)
  })
  it('the numbers block is omitted when there are no numbers', () => {
    const { html } = buildIssue(validateIssue(en(), 'en'))
    expect(html).not.toContain('By the numbers')
  })
  it('renders the four "more" cards numbered 01-04', () => {
    const { html } = buildIssue(validateIssue(ru(), 'ru'))
    for (const n of ['01', '02', '03', '04']) expect(html).toMatch(new RegExp(`>${n}<`))
    expect(html).not.toMatch(/>05</)
  })
  it('every link in text also appears in html', () => {
    const { html, text } = buildIssue(validateIssue(ru(), 'ru'))
    const links = text.match(/https:\/\/\S+/g) ?? []
    expect(links.length).toBeGreaterThan(4)
    for (const l of links) expect(html).toContain(l.replace(/&/g, '&amp;'))
  })
})

describe('shipped issue files', () => {
  for (const lang of ['ru', 'en']) {
    it(`issue.${lang}.json validates against the registry`, () => {
      const raw = JSON.parse(readFileSync(new URL(`./issue.${lang}.json`, import.meta.url), 'utf8'))
      expect(() => validateIssue(raw, lang)).not.toThrow()
    })
  }
})

describe('template-syntax guard (listmonk parses body as a Go template)', () => {
  for (const field of ['signoff', 'leadNote', 'preheader']) {
    it(`"{{" in ${field} is rejected`, () => {
      const i = ru(); i[field] = 'привет {{ .Subscriber.Email }}'
      expect(() => validateIssue(i, 'ru')).toThrow(/\{\{/)
    })
  }
  it('"{{" in a numbers label is rejected', () => {
    const i = ru(); i.numbers = [{ value: '1', label: '{{ x }}' }]
    expect(() => validateIssue(i, 'ru')).toThrow(/\{\{/)
  })
})

describe('email layout details', () => {
  it('every card cell carries an inline background (clients without <style>)', () => {
    const { html } = buildIssue(validateIssue(ru(), 'ru'))
    const cells = html.match(/<td class="card"[^>]*>/g) ?? []
    expect(cells.length).toBeGreaterThanOrEqual(4)
    for (const c of cells) expect(c).toContain('background:')
  })
  it('dark mode recolours the dividers too', () => {
    const { html } = buildIssue(validateIssue(ru(), 'ru'))
    expect(html).toMatch(/\.card \{[^}]*border-color/)
  })
  it('subject uses № in ru and # in en', () => {
    expect(buildIssue(validateIssue(ru(), 'ru')).subject).toContain('№001')
    const s = buildIssue(validateIssue(en(), 'en')).subject
    expect(s).toContain('#001')
    expect(s).not.toContain('№')
  })
})

describe('optArg', () => {
  it('absent flag gives undefined', () => {
    expect(optArg(['ru'], '--issue')).toBeUndefined()
  })
  it('returns the value after the flag', () => {
    expect(optArg(['ru', '--issue', 'f.json'], '--issue')).toBe('f.json')
  })
  it('flag without a value throws and names the flag', () => {
    expect(() => optArg(['ru', '--issue'], '--issue')).toThrow(/--issue/)
    expect(() => optArg(['ru', '--issue', '--dry-run'], '--issue')).toThrow(/--issue/)
  })
})
