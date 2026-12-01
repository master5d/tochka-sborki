import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { REGISTRY, registryCounts, vibeStreetWiki } from './vibe-street'
import { neolab } from '../neolab'
import { FAMILY_NAMES, REGISTRY_PLAIN } from './vibe-street.registry.plain'

// The vibe-street repo is private for capital sums, positions, lane mandates and
// council memos. The public edition must carry none of them; this guard reads
// every string the page renders.
const PRIVATE = [/\$\s?\d/, /\d\s?(usd|usdc|usdt)\b/i, /\biond\b/i, /tailscale|taile5b8dd|sovrn-mini|ts\.net/i, /\b\d{2,}\s?(shares|акци)/i]

function allText(locale: 'ru' | 'en'): string {
  const w = vibeStreetWiki(locale)
  return JSON.stringify(w) + JSON.stringify(REGISTRY.rows) + JSON.stringify(REGISTRY_PLAIN)
}

describe('vibe-street public wiki', () => {
  for (const locale of ['ru', 'en'] as const) {
    it(`${locale}: carries no private markers`, () => {
      const text = allText(locale)
      for (const re of PRIVATE) expect(text, String(re)).not.toMatch(re)
    })
    it(`${locale}: the same sections as the other locale`, () => {
      const other = locale === 'ru' ? 'en' : 'ru'
      expect(vibeStreetWiki(locale).sections.map((s) => s.id)).toEqual(vibeStreetWiki(other).sections.map((s) => s.id))
    })
  }

  it('every registry row has a plain retelling in both locales and a named family', () => {
    for (const r of REGISTRY.rows) {
      for (const locale of ['ru', 'en'] as const) {
        const p = REGISTRY_PLAIN[r.id]?.[locale]
        expect(p?.name, `${r.id} ${locale} name`).toBeTruthy()
        expect(p?.why, `${r.id} ${locale} why`).toBeTruthy()
        expect(p!.why, `${r.id} ${locale}: no shorthand`).not.toMatch(/\b(IR|DSR|OOS|IS|CI|maxDD|Sharpe)\b/)
      }
      expect(FAMILY_NAMES[r.family], r.family).toBeDefined()
    }
    expect(Object.keys(REGISTRY_PLAIN).sort()).toEqual(REGISTRY.rows.map((r) => r.id).sort())
  })

  it('registry counts add up and match the home stat', () => {
    const c = registryCounts()
    const sum = Object.values(c.verdicts).reduce((a, b) => a + b, 0)
    expect(sum).toBe(c.total)
    for (const locale of ['ru', 'en'] as const) {
      const stat = neolab[locale].record.stats.find((s) => s.value === String(c.total))
      expect(stat, 'home stat must equal the registry total').toBeDefined()
      expect(stat!.note).toContain(String(c.verdicts.survived))
      expect(stat!.note).toContain(String(c.total - c.verdicts.survived))
    }
  })

  it('has routes in both locales and the projects index links the wiki', () => {
    const app = join(__dirname, '..', '..', 'app')
    for (const p of ['projects/page.tsx', 'projects/vibe-street/page.tsx', 'en/projects/page.tsx', 'en/projects/vibe-street/page.tsx']) {
      expect(existsSync(join(app, p)), p).toBe(true)
    }
    expect(neolab.ru.projects.items.find((p) => p.slug === 'vibe-street')?.href).toBe('/projects/vibe-street/')
    expect(neolab.en.projects.items.find((p) => p.slug === 'vibe-street')?.href).toBe('/en/projects/vibe-street/')
    expect(readFileSync(join(app, 'sitemap.ts'), 'utf8')).toContain('/projects/vibe-street/')
  })

  it('project count label matches the list', () => {
    for (const locale of ['ru', 'en'] as const) {
      expect(neolab[locale].projects.count).toBe(String(neolab[locale].projects.items.length).padStart(2, '0'))
    }
  })
})
