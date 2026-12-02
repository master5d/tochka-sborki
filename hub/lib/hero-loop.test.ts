import { describe, it, expect } from 'vitest'
import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { shouldPlayLoop, loopAssets } from './hero-loop'
import { getNeolab } from './neolab'

const pub = (p: string) => join(__dirname, '..', 'public', p)

describe('hero loop launch rules', () => {
  const ok = { reduceMotion: false, saveData: false, width: 1280 }
  it('plays on a wide screen with no restrictions', () => {
    expect(shouldPlayLoop(ok)).toBe(true)
    expect(shouldPlayLoop({ ...ok, width: 721 })).toBe(true)
  })
  it('shows only the poster under reduce, Save-Data and narrow screens', () => {
    expect(shouldPlayLoop({ ...ok, reduceMotion: true })).toBe(false)
    expect(shouldPlayLoop({ ...ok, saveData: true })).toBe(false)
    expect(shouldPlayLoop({ ...ok, width: 720 })).toBe(false)
    expect(shouldPlayLoop({ ...ok, width: 390 })).toBe(false)
  })
})

describe('hero loop assets', () => {
  it.each(['light', 'dark'] as const)('%s: files exist inside the budget', (theme) => {
    const { src, poster } = loopAssets(theme)
    expect(existsSync(pub(src))).toBe(true)
    expect(existsSync(pub(poster))).toBe(true)
    expect(statSync(pub(src)).size).toBeLessThanOrEqual(700 * 1024)
    expect(statSync(pub(poster)).size).toBeLessThanOrEqual(70 * 1024) // постер = LCP-кандидат: лёгкий (замер медленной сети 2026-12-02)
  })
  it('day for light, night for dark', () => {
    expect(loopAssets('light').src).toContain('day')
    expect(loopAssets('dark').src).toContain('night')
  })
})

describe('hero loop copy', () => {
  it.each(['ru', 'en'] as const)('%s has pause/play labels', (loc) => {
    const h = getNeolab(loc).hero
    expect(h.loopPause.length).toBeGreaterThan(0)
    expect(h.loopPlay.length).toBeGreaterThan(0)
  })
})
