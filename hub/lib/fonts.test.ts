import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

// Medeo (OFL) is the portal font in BOTH apps; Geist/Unbounded/PT Serif must not creep back.
const ROOT = join(__dirname, '..', '..')
const FILES = ['MedeoSansVariable.woff2', 'MedeoSansVariable-Italic.woff2', 'MedeoSerif-Regular.woff2', 'MedeoMonoVariable.woff2', 'OFL-LICENSE.txt']

describe.each(['hub', 'blog'])('%s fonts', app => {
  const layout = readFileSync(join(ROOT, app, 'app', 'layout.tsx'), 'utf8')
  it('loads Medeo through next/font/local', () => {
    expect(layout).toContain("from 'next/font/local'")
    expect(layout).toContain('MedeoSansVariable.woff2')
  })
  it('no longer imports Geist, Unbounded or PT Serif', () => {
    expect(layout).not.toMatch(/geist\/font|Unbounded|PT_Serif/)
  })
  it.each(FILES)('ships %s', f => {
    expect(existsSync(join(ROOT, app, 'app', 'fonts', f))).toBe(true)
  })
  it('exposes the variables the styles already use', () => {
    for (const v of ['--font-medeo-sans', '--font-display', '--font-serif', '--font-medeo-mono']) expect(layout.includes(v)).toBe(true)
  })
})

// Every var(--font-*) a style reads must be defined somewhere: next/font `variable:`, a `--font-*:` declaration, or a fallback-aware use.
import { readdirSync, statSync } from 'node:fs'
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap(n => {
    if (['node_modules', '.next', 'out', 'public'].includes(n)) return []
    const p = join(dir, n)
    return statSync(p).isDirectory() ? walk(p) : /\.(css|tsx|ts)$/.test(n) && !/\.test\./.test(n) ? [p] : []
  })

describe.each(['hub', 'blog'])('%s font variables', app => {
  const files = walk(join(ROOT, app)).map(p => ({ p, t: readFileSync(p, 'utf8') }))
  const defined = new Set<string>()
  for (const { t } of files) {
    for (const m of t.matchAll(/(--font-[a-z-]+)\s*:/g)) defined.add(m[1])
    for (const m of t.matchAll(/variable:\s*'(--font-[a-z-]+)'/g)) defined.add(m[1])
  }
  it('has no var(--font-*) without a definition', () => {
    const used = new Map<string, string>()
    for (const { p, t } of files) for (const m of t.matchAll(/var\((--font-[a-z-]+)/g)) if (!used.has(m[1])) used.set(m[1], p)
    const missing = [...used].filter(([v]) => !defined.has(v)).map(([v, p]) => `${v} (${p.replace(ROOT, '')})`)
    expect(missing).toEqual([])
  })
})
