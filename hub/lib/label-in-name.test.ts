import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// WCAG 2.5.3 Label in Name (Lighthouse label-content-name-mismatch, measured 2026-12-02):
// the accessible name must contain the visible text, so voice-control users can say what they see.
const read = (...p: string[]) => readFileSync(join(__dirname, '..', '..', ...p), 'utf8')

describe.each(['hub', 'blog'])('%s language switch', (app) => {
  const src = read(app, 'components', 'header-lang-switch.tsx')
  it('aria-label starts with the visible label (EN/RU)', () => {
    expect(src).toMatch(/aria-label=\{`\$\{label\}[ ,]/)
  })
  it('keeps the spoken purpose in both languages', () => {
    expect(src).toContain('switch to Russian')
    expect(src).toContain('переключить на английский')
  })
})

describe('hub wordmark link', () => {
  const src = read('hub', 'components', 'header-nav.tsx')
  it('aria-label contains the visible wordmark and sub line', () => {
    expect(src).toMatch(/aria-label=\{`\$\{t\.mark\.name\} \$\{t\.mark\.sub\}/)
  })
})
