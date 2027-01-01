// Site covers registry (spec 2026-09-11-site-covers-floor-ab). DATA ONLY — the
// Pages Function imports this file, so no React/Next imports may appear here.
// The floor is the base system theme; a trend cover is the owner's authored
// synthesis inspired by a DesOps trend (`trend` = provenance id, not a clone).

import { localeBase } from './locale-path.ts' // .ts: plain node loads this file (scripts/cover-status.mjs)

export type CoverLocale = 'ru' | 'en'

export type Cover =
  | { id: string; kind: 'floor' }
  | { id: string; kind: 'trend'; trend: string; until: string }
  /** The author's own home page: no trend behind it, so no end date. */
  | { id: string; kind: 'author' }

export const FLOOR = 'floor'

export const COVERS: readonly Cover[] = [
  { id: FLOOR, kind: 'floor' },
  { id: 'trend-adweek-2026-09', kind: 'trend', trend: 'trend-adweek-2026-09', until: '2026-12-01' },
  { id: 'lines-2027', kind: 'author' },
]

export const COVER_IDS: readonly string[] = COVERS.map((c) => c.id)

export const trendCovers = () => COVERS.filter((c) => c.kind === 'trend')

/** Every home that is built at a hidden path: all covers except the floor. */
export const hiddenCovers = () => COVERS.filter((c) => c.kind !== 'floor')

export const isKnownCover = (id: unknown): id is string => typeof id === 'string' && COVER_IDS.includes(id)

// Hidden, unlinked, noindex home of a cover. Not `/_cover/`: Next App Router treats
// `_folder` as private and never routes it.
export function coverPath(id: string, locale: CoverLocale): string {
  return `${localeBase(locale)}/cover/${id}/`
}
