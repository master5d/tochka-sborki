import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { getAbout } from './about'

// /book/ shipped a dashed card saying "testimonials will appear soon": unfinished content on a live page.
// No invented quotes either: the section returns only when there are real testimonials.
const pages = readFileSync(join(__dirname, '..', 'components', 'about-pages.tsx'), 'utf8')

describe('/book/ has no testimonials placeholder', () => {
  it.each(['ru', 'en'] as const)('%s dictionary has no testimonials entry', (locale) => {
    expect(Object.keys(getAbout(locale).bookPage)).not.toContain('testimonials')
  })
  it('page markup has no placeholder block', () => {
    expect(pages).not.toContain('testimonials-placeholder')
    expect(pages).not.toMatch(/ЗАГЛУШКА/)
  })
})
