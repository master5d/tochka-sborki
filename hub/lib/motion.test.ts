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
