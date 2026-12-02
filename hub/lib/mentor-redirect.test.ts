import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(__dirname, '..', '..')
const read = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n')

describe('mentor.mamaev.coach is parked: one redirect to the main site', () => {
  it('_redirects sends /en/* to /en/ and everything else to the home page, in that order', () => {
    const lines = read('redirects/mentor/_redirects').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))
    expect(lines).toEqual([
      '/en/* https://mamaev.coach/en/ 301',
      '/* https://mamaev.coach/ 301',
    ])
  })
  it('the Next app of mentor is gone and the deploy job publishes the redirect folder', () => {
    expect(existsSync(join(root, 'mentor'))).toBe(false)
    const wf = read('.github/workflows/deploy.yml')
    expect(wf).not.toContain('working-directory: mentor')
    expect(wf).not.toContain('mentor/out')
    expect(wf).toContain('wrangler pages deploy redirects/mentor')
    expect(wf).toContain("'redirects/mentor/**'")
    expect(wf).toContain('--project-name=mamaev-coach-mentor')
  })
})
