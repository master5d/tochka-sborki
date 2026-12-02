import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const hub = (p: string) => readFileSync(join(__dirname, '..', p), 'utf8')
const blog = (p: string) => readFileSync(join(__dirname, '..', '..', 'blog', p), 'utf8')
const motion = hub('themes/motion.css')
const reduceBlock = motion.slice(motion.indexOf('prefers-reduced-motion: reduce'))

describe('motion tokens (shared chrome hub+blog)', () => {
  it('hub and blog copies are byte-identical', () => {
    expect(blog('themes/motion.css')).toBe(motion)
  })
  it('both globals.css import motion.css', () => {
    expect(hub('app/globals.css')).toContain('@import "../themes/motion.css";')
    expect(blog('app/globals.css')).toContain('@import "../themes/motion.css";')
  })
  it.each([
    ['--motion-duration-micro', '120ms'],
    ['--motion-duration-ui', '240ms'],
    ['--motion-duration-exit', '160ms'],
    ['--motion-duration-reveal', '700ms'],
    ['--motion-duration-hero', '900ms'],
    ['--motion-duration-page', '300ms'],
    ['--motion-ease-ui', 'cubic-bezier(0.2, 0, 0, 1)'],
    ['--motion-ease-reveal', 'cubic-bezier(0.25, 1, 0.5, 1)'],
    ['--motion-ease-hero', 'cubic-bezier(0.16, 1, 0.3, 1)'],
    ['--motion-ease-exit', 'cubic-bezier(0.3, 0, 0.8, 0.15)'],
    ['--motion-distance-sm', '8px'],
    ['--motion-distance-md', '16px'],
    ['--motion-distance-lg', '24px'],
    ['--motion-stagger', '80ms'],
    ['--motion-stagger-cap', '480ms'],
  ])('defines %s: %s', (name, value) => {
    expect(motion).toContain(`${name}: ${value};`)
  })
  it('reduce block zeroes distances and stagger, shortens reveal/hero to 200ms', () => {
    for (const d of ['sm', 'md', 'lg']) expect(reduceBlock).toContain(`--motion-distance-${d}: 0px;`)
    expect(reduceBlock).toContain('--motion-stagger: 0ms;')
    expect(reduceBlock).toContain('--motion-duration-reveal: 200ms;')
    expect(reduceBlock).toContain('--motion-duration-hero: 200ms;')
  })
})

describe('hover, menu, cursor, 404 on tokens (finite, WCAG 2.2.2)', () => {
  const neolab = hub('themes/neolab.css')
  it('.nl-card transition uses motion tokens, no literal 0.4s', () => {
    const rule = neolab.slice(neolab.indexOf('.nl-card {'), neolab.indexOf('.nl-card:hover'))
    expect(rule).toContain('var(--motion-duration-ui)')
    expect(rule).toContain('var(--motion-ease-ui)')
    expect(rule).not.toContain('0.4s')
  })
  it('.nl-cursor blink is finite', () => {
    const line = neolab.split('\n').find(l => l.startsWith('.nl-cursor {'))!
    expect(line).toBeDefined()
    expect(line).not.toContain('infinite')
  })
  it('404 glitch runs once per mount, never infinite', () => {
    const nf = hub('components/not-found-page.tsx')
    expect(nf).not.toContain('infinite')
    expect(nf).toMatch(/animation: nf-skew 5s 1/)
  })
  it('about-menu panel entry animation lives under no-preference; copies identical', () => {
    const css = hub('components/about-menu.module.css')
    const at = css.indexOf('prefers-reduced-motion: no-preference')
    expect(at).toBeGreaterThan(-1)
    expect(css.slice(at)).toContain('.panelIn')
    expect(css.slice(at)).toContain('menuIn')
    expect(blog('components/about-menu.module.css')).toBe(css)
    expect(blog('components/about-menu.tsx')).toBe(hub('components/about-menu.tsx'))
  })
  it('about-menu applies panelIn only for pointer-opened menu', () => {
    const tsx = hub('components/about-menu.tsx')
    expect(tsx).toContain('styles.panelIn')
    expect(tsx).toContain('animateIn')
  })
  it('about-menu does not read a ref during render and tells mouse from touch/keyboard', () => {
    const tsx = hub('components/about-menu.tsx')
    expect(tsx).not.toContain('byPointer') // ref читался в render (React 19 purity)
    expect(tsx).toMatch(/useState\(false\)[^\n]*animateIn|animateIn[^\n]*useState\(false\)/)
    expect(tsx).toContain("pointerType === 'mouse'") // e.detail>0 истинно и для тапа
    expect(tsx).not.toMatch(/e\.detail\s*>\s*0\s*\)?\s*\n?\s*(?:setAnimateIn|byPointer)/)
  })
  it('theme switch crossfades colours on html under no-preference, without a view-transition', () => {
    const at = motion.indexOf('prefers-reduced-motion: no-preference')
    expect(at).toBeGreaterThan(-1)
    expect(motion.slice(at)).toMatch(/html\s*\{[^}]*transition:[^}]*background-color var\(--motion-duration-ui\)/)
    expect(hub('components/theme-cycle.tsx')).not.toContain('startViewTransition')
  })
})

describe('hero entrance and section reveal (CSS only; reading pages stay calm)', () => {
  const neolab = hub('themes/neolab.css')
  const pages = hub('components/about-pages.tsx')
  const fn = (name: string) => {
    const starts = [...pages.matchAll(/^export function (\w+)/gm)].map(m => ({ n: m[1], i: m.index! }))
    const k = starts.findIndex(s => s.n === name)
    expect(k, `export function ${name} not found`).toBeGreaterThan(-1)
    return pages.slice(starts[k].i, starts[k + 1]?.i ?? pages.length)
  }
  it('keyframes nl-rise (transform) and nl-fade (opacity only) exist', () => {
    expect(neolab).toMatch(/@keyframes nl-rise \{[^}]*translateY\(var\(--motion-distance-lg\)\)/)
    expect(neolab).toMatch(/@keyframes nl-fade \{[^}]*opacity/)
  })
  it('hero children enter with hero tokens and capped stagger; reduce uses nl-fade', () => {
    expect(neolab).toContain('var(--motion-duration-hero)')
    expect(neolab).toContain('var(--motion-ease-hero)')
    expect(neolab).toMatch(/min\(calc\(var\(--motion-stagger\) \* \d\), var\(--motion-stagger-cap\)\)/)
    const reduceAt = neolab.lastIndexOf('prefers-reduced-motion: reduce')
    expect(neolab.slice(reduceAt)).toContain('nl-fade')
  })
  it('.nl-reveal uses view() timeline only under @supports and no-preference', () => {
    const at = neolab.indexOf('.nl-reveal')
    expect(at).toBeGreaterThan(-1)
    const mediaAt = neolab.lastIndexOf('prefers-reduced-motion: no-preference', at)
    const supportsAt = neolab.lastIndexOf('@supports (animation-timeline: view())', at)
    expect(mediaAt).toBeGreaterThan(-1)
    expect(supportsAt).toBeGreaterThan(mediaAt) // @supports вложен в no-preference
    expect(neolab).toContain('animation-timeline: view()')
  })
  it('home sections and the About page reveal; reading pages do not', () => {
    expect(hub('components/neolab/neolab-home.tsx')).toContain('nl-reveal')
    expect(hub('components/neolab/projects-index.tsx')).toContain('nl-reveal')
    expect(fn('AboutPage')).toContain('reveal')
    for (const name of ['TeamPage', 'ContactPage', 'BookPage', 'IntentPage', 'ColabPage']) expect(fn(name)).not.toMatch(/reveal/)
  })
  it('blog post body and layout carry no nl-reveal; only title and takeaways rise', () => {
    const layout = blog('components/blog/post-layout.tsx')
    expect(layout).not.toContain('nl-reveal')
    expect(layout).toMatch(/<h1 className=\{`\$\{styles\.postTitle\} \$\{styles\.rise\}`\}/)
    expect(layout).toMatch(/<section className=\{`\$\{styles\.box\} \$\{styles\.rise\}`\} aria-label=\{s\.keyTakeaways\}/)
    expect(layout.match(/styles\.rise/g)).toHaveLength(2) // только заголовок и «Главное»
    const css = blog('components/blog/blog-shell.module.css')
    const at = css.indexOf('.rise')
    expect(at).toBeGreaterThan(-1)
    expect(css.slice(Math.max(0, at - 200), at)).toContain('prefers-reduced-motion: no-preference')
  })
})

describe('hub↔blog cross-document view transition', () => {
  const at = motion.indexOf('@view-transition')
  const vt = motion.slice(at)
  it('opts in to navigation: auto only under no-preference; fade only; header stays still', () => {
    expect(at).toBeGreaterThan(-1)
    expect(motion.lastIndexOf('prefers-reduced-motion: no-preference', at)).toBeGreaterThan(motion.indexOf('--motion-stagger-cap'))
    expect(vt).toContain('navigation: auto')
    expect(vt).toContain('var(--motion-duration-page)')
    expect(vt).toContain('::view-transition-group(site-header)')
    expect(vt).not.toMatch(/translate|scale|rotate/)
  })
  it('reduce kills every ::view-transition animation', () => {
    expect(motion).toMatch(/prefers-reduced-motion: reduce\) \{\s*::view-transition-group\(\*\)[^}]*animation: none/)
  })
  it('both headers name themselves site-header (hub and blog)', () => {
    expect(hub('components/site-header.tsx')).toContain("viewTransitionName: 'site-header'")
    expect(blog('components/site-header.tsx')).toContain("viewTransitionName: 'site-header'")
  })
})

describe('hero art must not become the LCP on narrow screens', () => {
  it('.nl-hero__loop is hidden at max-width 720px (poster was the LCP: 2.0s → 5.3s on slow 3G)', () => {
    const css = hub('themes/neolab.css')
    expect(css).toMatch(/@media \(max-width: 720px\) \{\s*\.nl-hero__loop \{ display: none; \}/)
  })
})
describe('review minors (2026-12-02)', () => {
  it('404 glitch red channel is a token, not a literal colour', () => {
    const nf = hub('components/not-found-page.tsx')
    expect(nf).not.toMatch(/color:\s*crimson/)
    expect(nf).toContain('var(--glitch-red)')
    expect(hub('themes/model-kit.css')).toMatch(/--glitch-red:\s*#/)
  })
  it('site-header old snapshot is hidden and new one does not animate (no overlap blur)', () => {
    expect(motion).toContain('::view-transition-old(site-header) { display: none; }') // под :root:not(.theme-switching)
    expect(motion).toContain('::view-transition-new(site-header) { animation: none; }')
  })
  it('hero loop: play() rejection is handled and the toggle label is not double-announced', () => {
    const tsx = hub('components/neolab/hero-loop.tsx')
    expect(tsx).not.toContain('void v.play()')
    expect(tsx).toContain('.catch(')
    expect(tsx).not.toContain('aria-pressed')
  })
})

describe('last review minors (2026-12-02)', () => {
  it('.nl-hero .nl-wrap is positioned so the loop never veils the fields row', () => {
    const css = hub('themes/neolab.css')
    expect(css).toMatch(/\.nl-hero \.nl-wrap \{[^}]*position: relative/)
  })
  it('hero loop does not preload the next video while paused', () => {
    const tsx = hub('components/neolab/hero-loop.tsx')
    expect(tsx).not.toContain('preload="auto"')
    expect(tsx).toMatch(/preload=\{paused \? 'none' : 'auto'\}/)
  })
})
