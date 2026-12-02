import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// SHARED CHROME: the About menu lives in hub/ and blog/ as identical copies.
// If one drifts, the header looks different on /blog/ than on the rest of the site.
const hub = join(__dirname, '..')
const blog = join(__dirname, '..', '..', 'blog')

describe('about-menu mirror (hub ⇄ blog)', () => {
  for (const rel of ['lib/about-menu.ts', 'components/about-menu.tsx', 'components/about-menu.module.css']) {
    it(`${rel} is identical in hub and blog`, () => {
      const a = readFileSync(join(hub, rel), 'utf8').replace(/\r\n/g, '\n')
      const b = readFileSync(join(blog, rel), 'utf8').replace(/\r\n/g, '\n')
      expect(b).toBe(a)
    })
  }
})
