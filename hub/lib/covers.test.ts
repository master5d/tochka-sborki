import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { coverWarnings } from '../scripts/cover-status.mjs'
import { describe, it, expect } from 'vitest'
import { COVERS, COVER_IDS, FLOOR, coverPath, isKnownCover, trendCovers } from './covers'

describe('covers registry', () => {
  // `cover.ps1 status` runs this script with plain node, where an import without an extension fails.
  it('cover-status.mjs runs under plain node', () => {
    const r = spawnSync(process.execPath, [join(__dirname, '..', 'scripts', 'cover-status.mjs')], { encoding: 'utf8' })
    expect(r.status, r.stderr).toBe(0)
  })
  it('has exactly one floor, and it is the floor id', () => {
    const floors = COVERS.filter((c) => c.kind === 'floor')
    expect(floors).toHaveLength(1)
    expect(floors[0].id).toBe(FLOOR)
  })

  it('ids are unique kebab-case', () => {
    expect(new Set(COVER_IDS).size).toBe(COVER_IDS.length)
    for (const id of COVER_IDS) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('every trend cover names its trend source (provenance, not a clone)', () => {
    expect(trendCovers().length).toBeGreaterThan(0)
    for (const c of trendCovers()) expect(c.trend).toMatch(/^trend-[a-z0-9]+(-[a-z0-9]+)*-\d{4}-\d{2}$/)
  })

  it('coverPath is hidden under /cover/ for both locales', () => {
    expect(coverPath('trend-adweek-2026-09', 'en')).toBe('/cover/trend-adweek-2026-09/')
    expect(coverPath('trend-adweek-2026-09', 'ru')).toBe('/ru/cover/trend-adweek-2026-09/')
  })

  it('isKnownCover rejects anything outside the registry', () => {
    expect(isKnownCover('trend-adweek-2026-09')).toBe(true)
    expect(isKnownCover(FLOOR)).toBe(true)
    expect(isKnownCover('trend-unknown-2030-01')).toBe(false)
    expect(isKnownCover(42)).toBe(false)
  })
})

it('records the Adweek deadline locally, even in a standalone checkout', () => {
  expect(trendCovers().find(c => c.id === 'trend-adweek-2026-09')?.until).toBe('2026-12-01')
})

it('warns from seven calendar days out, then reports expiration', () => {
  expect(coverWarnings(new Date('2026-11-24T05:59:59Z'))).toEqual([])
  expect(coverWarnings(new Date('2026-11-24T06:00:00Z'))).toContainEqual(expect.stringContaining('7 days left'))
  expect(coverWarnings(new Date('2026-12-02T06:00:00Z'))).toContainEqual(expect.stringContaining('expired'))
})

// Standalone CI and isolated worktrees do not mount the DesOps checkout.
const themes = process.env.MC_DESOPS_THEMES
if (themes) {
  it('matches each until against the supplied NAUTILUS themes', () => {
    for (const cover of trendCovers()) {
      const theme = JSON.parse(readFileSync(join(themes, cover.trend + '.json'), 'utf8'))
      expect(theme.until, cover.trend).toBe(cover.until)
    }
  })
} else {
  console.warn('NAUTILUS until: не проверено (MC_DESOPS_THEMES не задан)')
}
