import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const hub = (p: string) => readFileSync(join(__dirname, '..', p), 'utf8')
const css = hub('themes/neolab.css')

describe('section nav on phones: a scrollable strip under the bar (not hidden)', () => {
  it('header-nav exports HeaderSubnav that renders the same navItems', () => {
    const tsx = hub('components/header-nav.tsx')
    expect(tsx).toContain('export function HeaderSubnav')
    expect(tsx.match(/navItems\(/g)?.length).toBe(1) // один источник пунктов для обеих полос
    expect(tsx).toContain('nl-subnav')
  })
  it('site-header puts the strip into the sticky bar and lets it wrap', () => {
    const tsx = hub('components/site-header.tsx')
    expect(tsx).toContain('<HeaderSubnav />')
    expect(tsx).toContain("flexWrap: 'wrap'")
    expect(tsx).toContain("viewTransitionName: 'site-header'")
  })
  it('the strip is hidden by default and shown only at max-width 899px, scrolling sideways', () => {
    expect(css).toMatch(/\.nl-subnav \{ display: none; \}/)
    const at = css.indexOf('@media (max-width: 899px) {', css.indexOf('.nl-head__nav a:hover'))
    expect(at).toBeGreaterThan(-1)
    const block = css.slice(at, css.indexOf('/* ── Движение', at))
    expect(block).toMatch(/\.nl-subnav \{[^}]*display: flex/)
    expect(block).toMatch(/\.nl-subnav \{[^}]*overflow-x: auto/)
    expect(block).toMatch(/\.nl-subnav \{[^}]*flex: 1 0 100%/)
    expect(block).toMatch(/\.nl-head__nav \{ display: none; \}/) // десктопная полоса прячется
  })
})
