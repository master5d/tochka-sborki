import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { getNeolab } from './neolab'

const root = join(__dirname, '..', '..')
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap(n => {
    if (n === 'node_modules' || n === 'out' || n === '.next') return []
    const p = join(dir, n)
    return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(n) && !/\.test\.ts$/.test(n) ? [p] : []
  })

describe('the mentor subdomain is retired: nothing links to it', () => {
  const files = ['hub/lib', 'hub/components', 'hub/app', 'blog/lib', 'blog/components', 'blog/app'].flatMap(d => walk(join(root, d)))
  it('no source file mentions mentor.mamaev.coach', () => {
    const hits = files.filter(f => readFileSync(f, 'utf8').includes('mentor.mamaev.coach'))
    expect(hits).toEqual([])
  })
  it('the agent-engineering project card opens /colab/ in the same tab', () => {
    for (const [loc, href] of [['ru', '/colab/'], ['en', '/en/colab/']] as const) {
      const card = getNeolab(loc).projects.items.find(p => p.slug === 'agent-engineering')!
      expect(card.href).toBe(href)
      expect(card.external).toBeFalsy()
    }
  })
})
