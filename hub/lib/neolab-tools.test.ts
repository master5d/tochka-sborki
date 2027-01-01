import { describe, it, expect } from 'vitest'
import { LAB_URL, getNeolab, navItems } from './neolab'

describe('the lab lives on viberuler.dev', () => {
  it('no link anywhere points at a private repo', () => {
    const all = JSON.stringify([getNeolab('ru'), getNeolab('en')])
    expect(all).not.toMatch(/github\.com\/master5d\/(astrolabe|openyoga|echo-sovrn|gate5-astrolabe-harness)/i)
  })
  it.each([['en', ''], ['ru', '/ru']] as const)('%s navigation: writing, events, work, then the lab on its own site', (loc, base) => {
    expect(navItems(loc).map(i => i.href)).toEqual([`${base}/blog/`, `${base}/events/`, `${base}/colab/`, LAB_URL])
  })
})
