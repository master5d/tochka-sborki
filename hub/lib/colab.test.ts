import { describe, it, expect } from 'vitest'
import { getColab } from './colab'

const keysOf = (o: unknown, prefix = ''): string[] =>
  typeof o === 'object' && o !== null && !Array.isArray(o)
    ? Object.entries(o).flatMap(([k, v]) => keysOf(v, `${prefix}${k}.`))
    : Array.isArray(o)
      ? o.flatMap((v, i) => keysOf(v, `${prefix}${i}.`))
      : [prefix]

describe('colab content', () => {
  it('ru and en have the same shape', () => {
    expect(keysOf(getColab('en'), '').sort()).toEqual(keysOf(getColab('ru'), '').sort())
  })
  it('no string is empty', () => {
    for (const loc of ['ru', 'en'] as const) {
      const walk = (o: unknown, path: string): void => {
        if (typeof o === 'string') expect(o.trim().length, `${loc}/${path}`).toBeGreaterThan(0)
        else if (Array.isArray(o)) o.forEach((v, i) => walk(v, `${path}.${i}`))
        else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => walk(v, `${path}.${k}`))
      }
      walk(getColab(loc), '')
    }
  })
  it.each(['ru', 'en'] as const)('%s: 4 formats and 5 process steps', loc => {
    const c = getColab(loc)
    expect(c.services).toHaveLength(4)
    expect(c.process).toHaveLength(5)
  })
  it('Practice OS links the manifesto in its own locale', () => {
    expect(getColab('ru').services[3].href).toBe('https://mamaev.coach/blog/assembly-point/')
    expect(getColab('en').services[3].href).toBe('https://mamaev.coach/en/blog/assembly-point/')
  })
  it('contact is a mailto draft to the lab address; course link per locale', () => {
    for (const loc of ['ru', 'en'] as const) {
      expect(getColab(loc).contact.mailto.startsWith('mailto:sasha@mamaev.coach?subject=')).toBe(true)
    }
    expect(getColab('ru').ctaSecondary.href).toBe('https://ai.synergify.com')
    expect(getColab('en').ctaSecondary.href).toBe('https://ai.synergify.com/en/')
  })
  it.each(['ru', 'en'] as const)('%s: cases link to public project evidence', loc => {
    const prefix = loc === 'en' ? '/en' : ''
    expect(getColab(loc).cases.items.map(({ title, href }) => [title, href])).toEqual([
      ['ECHO', 'https://github.com/master5d/Echo'],
      ['Vibe-Street', `${prefix}/projects/vibe-street/`],
    ])
  })
  it('services heading matches the number of formats', () => {
    expect(getColab('ru').servicesHeading).toBe('Четыре формата работы')
    expect(getColab('en').servicesHeading).toBe('Four engagement formats')
  })
})
