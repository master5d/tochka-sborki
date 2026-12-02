import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { withThemeTransition, PAGEREVEAL_SCRIPT } from './page-motion'

const root = join(__dirname, '..', '..')
const read = (p: string) => readFileSync(join(root, p), 'utf8')

function fakeDoc(start?: (cb: () => void) => { finished: Promise<void> }) {
  const cls = new Set<string>()
  return {
    cls,
    documentElement: { classList: { add: (c: string) => cls.add(c), remove: (c: string) => cls.delete(c) } },
    startViewTransition: start,
  }
}
afterEach(() => vi.unstubAllGlobals())

describe('withThemeTransition', () => {
  it('applies the change at once when startViewTransition is missing', () => {
    vi.stubGlobal('document', fakeDoc())
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    const apply = vi.fn()
    withThemeTransition(apply)
    expect(apply).toHaveBeenCalledTimes(1)
  })
  it('applies at once under reduced motion, no view transition', () => {
    const start = vi.fn()
    vi.stubGlobal('document', fakeDoc(start))
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const apply = vi.fn()
    withThemeTransition(apply)
    expect(apply).toHaveBeenCalledTimes(1)
    expect(start).not.toHaveBeenCalled()
  })
  it('wraps the change in a view transition and marks html while it runs', async () => {
    let resolve!: () => void
    const finished = new Promise<void>(r => (resolve = r))
    const d = fakeDoc(cb => { cb(); return { finished } })
    vi.stubGlobal('document', d)
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    const apply = vi.fn()
    withThemeTransition(apply)
    expect(apply).toHaveBeenCalledTimes(1)
    expect(d.cls.has('theme-switching')).toBe(true)
    resolve()
    await finished
    await Promise.resolve()
    expect(d.cls.has('theme-switching')).toBe(false)
  })
})

describe('pagereveal script: cross-fade only between hub and blog', () => {
  const run = (from: string, to: string) => {
    let handler: (e: unknown) => void = () => {}
    const skip = vi.fn()
    new Function('addEventListener', 'navigation', 'location', 'URL', PAGEREVEAL_SCRIPT)(
      (_: string, h: (e: unknown) => void) => (handler = h),
      { activation: { from: { url: `https://mamaev.coach${from}` } } },
      { pathname: to },
      URL,
    )
    handler({ viewTransition: { skipTransition: skip } })
    return skip
  }
  it('keeps the fade for hub -> blog and blog -> hub (ru and en)', () => {
    expect(run('/', '/blog/assembly-point/')).not.toHaveBeenCalled()
    expect(run('/blog/assembly-point/', '/')).not.toHaveBeenCalled()
    expect(run('/en/', '/en/blog/')).not.toHaveBeenCalled()
  })
  it('skips it inside hub and inside blog', () => {
    expect(run('/', '/intent/')).toHaveBeenCalled()
    expect(run('/about/', '/contact/')).toHaveBeenCalled()
    expect(run('/blog/a/', '/blog/b/')).toHaveBeenCalled()
  })
  it('does nothing when there is no view transition', () => {
    let handler: (e: unknown) => void = () => {}
    new Function('addEventListener', 'navigation', 'location', 'URL', PAGEREVEAL_SCRIPT)(
      (_: string, h: (e: unknown) => void) => (handler = h), {}, { pathname: '/' }, URL)
    expect(() => handler({})).not.toThrow()
  })
})

describe('wiring', () => {
  it('copies are identical in hub and blog', () => {
    expect(read('blog/lib/page-motion.ts')).toBe(read('hub/lib/page-motion.ts'))
  })
  it('both theme buttons go through withThemeTransition', () => {
    expect(read('hub/components/theme-cycle.tsx')).toContain('withThemeTransition')
    expect(read('blog/components/theme-toggle.tsx')).toContain('withThemeTransition')
  })
  it('both layouts install the pagereveal script in <head>', () => {
    expect(read('hub/app/layout.tsx')).toContain('PAGEREVEAL_SCRIPT')
    expect(read('blog/app/layout.tsx')).toContain('PAGEREVEAL_SCRIPT')
  })
  it('header stays still only for page navigation, it fades with the theme switch', () => {
    const css = read('hub/themes/motion.css')
    expect(css).toContain(':root:not(.theme-switching)::view-transition-group(site-header)')
    expect(css).toContain(':root:not(.theme-switching)::view-transition-old(site-header)')
  })
})
