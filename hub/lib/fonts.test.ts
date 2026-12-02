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
