import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const css = readFileSync(join(__dirname, '..', 'themes', 'neolab.css'), 'utf8')

describe('hero loop keeps text AA-legible (measured worst pixel over the loop: 0.3 -> lead 4.38 and secondary CTA 4.30 in light)', () => {
  it('loop opacity is at most 0.2 (0.2 measured: min contrast 4.68, AA needs 4.5)', () => {
    const m = css.match(/\.nl-hero__loop \{[^}]*?opacity: ([0-9.]+)/)
    expect(m).not.toBeNull()
    expect(Number(m![1])).toBeLessThanOrEqual(0.2)
  })
})

describe('print: motion never hides content (measured: printed home lost two pages)', () => {
  const at = css.lastIndexOf('@media print')
  const block = at === -1 ? '' : css.slice(at)
  it('has a print block', () => {
    expect(at).toBeGreaterThan(-1)
  })
  it('reveal sections and hero children print fully visible, no animation', () => {
    expect(block).toMatch(/\.nl-reveal[^{]*\{[^}]*animation: none/)
    expect(block).toMatch(/\.nl-reveal[^{]*\{[^}]*opacity: 1/)
    expect(block).toMatch(/\.nl-reveal[^{]*\{[^}]*transform: none/)
    expect(block).toContain('.nl-hero__grid')
  })
  it('the decorative loop and its pause button are not printed', () => {
    expect(block).toMatch(/\.nl-hero__loop[^{]*\{[^}]*display: none/)
    expect(block).toContain('.nl-loop__toggle')
  })
})
