import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Measured 2026-12-02: the banner mounts after hydration and, in normal flow at the top,
// pushed the whole page down (home mobile CLS 0.086-0.103, same 0.0888 before the motion work).
// Out of flow = no shift.
const files = {
  hub: join(__dirname, '..', 'components', 'lang-suggest-banner.tsx'),
  blog: join(__dirname, '..', '..', 'blog', 'components', 'lang-suggest-banner.tsx'),
}

describe.each(Object.entries(files))('%s language banner does not shift the page', (_n, path) => {
  const src = readFileSync(path, 'utf8')
  it('is fixed to the viewport, not in flow', () => {
    expect(src).toMatch(/position: 'fixed'/)
    expect(src).toMatch(/bottom: 0/)
  })
  it('sits above content', () => {
    expect(src).toMatch(/zIndex: \d+/)
  })
  it('separator is a top border (banner is at the bottom edge)', () => {
    expect(src).toMatch(/borderTop: '1px solid var\(--border-color\)'/)
    expect(src).not.toMatch(/borderBottom/)
  })
})
