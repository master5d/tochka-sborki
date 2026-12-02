import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { getNeolab } from './neolab'

const src = (p: string) => readFileSync(join(__dirname, '..', p), 'utf8')

describe('tools on /projects/ (cases carried over from the retired mentor page)', () => {
  const slugs = ['viberuler', 'astrolabe', 'echo', 'openyoga']
  it.each(['ru', 'en'] as const)('%s: four tools, same slugs and order, field "tools"', loc => {
    const t = getNeolab(loc).projects.tools
    expect(t.map(p => p.slug)).toEqual(slugs)
    expect(t.every(p => p.field === 'tools')).toBe(true)
    expect(t.map(p => p.index)).toEqual(['06', '07', '08', '09'])
  })
  it.each(['ru', 'en'] as const)('%s: public tools link to their public repo, private ones carry no link', loc => {
    const by = Object.fromEntries(getNeolab(loc).projects.tools.map(p => [p.slug, p]))
    expect(by.viberuler.href).toBe('https://github.com/master5d/viberuler')
    expect(by.echo.href).toBe('https://github.com/master5d/Echo')
    for (const s of ['viberuler', 'echo']) expect(by[s].external).toBe(true)
    for (const s of ['astrolabe', 'openyoga']) {
      expect(by[s].closed).toBe(true)
      expect(by[s].href).toBe('')
    }
  })
  it('no link anywhere points at a private repo', () => {
    const all = JSON.stringify([getNeolab('ru'), getNeolab('en')])
    expect(all).not.toMatch(/github\.com\/master5d\/(astrolabe|openyoga|echo-sovrn|gate5-astrolabe-harness)/i)
  })
  it('home keeps its five cards; tools live only on the projects index', () => {
    expect(getNeolab('ru').projects.items).toHaveLength(5)
    expect(getNeolab('ru').projects.count).toBe('05')
    expect(src('components/neolab/projects-index.tsx')).toContain('projects.tools')
    expect(src('components/neolab/neolab-home.tsx')).not.toContain('projects.tools')
  })
  it('every locale names the tools chip and the closed-repo tag', () => {
    for (const loc of ['ru', 'en'] as const) {
      const p = getNeolab(loc).projectsPage
      expect(p.fieldNames.tools.length).toBeGreaterThan(0)
      expect(p.closedTag.length).toBeGreaterThan(0)
    }
  })
  it('a closed card is not a link', () => {
    const tsx = src('components/neolab/project-card.tsx')
    expect(tsx).toMatch(/closed/)
    expect(tsx).toMatch(/<div\s+className="nl-card nl-card--closed"/)
    expect(src('themes/neolab.css')).toMatch(/\.nl-card--closed:hover \{[^}]*border-color: var\(--border-color\)/)
  })
  it('case texts are carried over verbatim', () => {
    const txt = JSON.stringify(getNeolab('ru').projects.tools)
    expect(txt).toContain('ноль сетевых вызовов')
    expect(txt).toContain('без облака')
  })
})
