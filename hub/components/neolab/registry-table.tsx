'use client'
import { useState } from 'react'
import type { Locale } from '@/lib/dictionaries'
import type { RegistryRow, Verdict } from '@/lib/projects/vibe-street'
import { CONFIDENCE_NAMES, FAMILY_NAMES, REGISTRY_PLAIN, isModelProposed } from '@/lib/projects/vibe-street.registry.plain'

interface Props {
  locale: Locale
  modelLabel: string
  rows: RegistryRow[]
  order: Verdict[]
  names: Record<Verdict, string>
  allLabel: string
  label: string
  columns: { mechanism: string; family: string; verdict: string; why: string }
}

/** Registry rows with a verdict filter. Initial state shows every row, so the
 *  static HTML (no JS) carries the whole registry. */
export function RegistryTable({ locale, modelLabel, rows, order, names, allLabel, label, columns }: Props) {
  const [verdict, setVerdict] = useState<Verdict | 'all'>('all')
  const sorted = [...rows].sort((a, b) => order.indexOf(a.verdict) - order.indexOf(b.verdict))
  const shown = verdict === 'all' ? sorted : sorted.filter((r) => r.verdict === verdict)
  const n = (v: Verdict) => rows.filter((r) => r.verdict === v).length

  return (
    <div className="nl-registry">
      <div className="nl-filters" role="group" aria-label={label}>
        <button type="button" className="nl-filter" aria-pressed={verdict === 'all'} onClick={() => setVerdict('all')}>
          {allLabel} {rows.length}
        </button>
        {order.map((v) => (
          <button key={v} type="button" className="nl-filter" aria-pressed={verdict === v} onClick={() => setVerdict(v)}>
            {names[v]} {n(v)}
          </button>
        ))}
      </div>
      <ul className="nl-rows" aria-label={label}>
        {shown.map((r) => {
          const plain = REGISTRY_PLAIN[r.id]?.[locale]
          const family = FAMILY_NAMES[r.family]?.[locale] ?? r.family
          const conf = r.confidence ? CONFIDENCE_NAMES[r.confidence]?.[locale] : null
          return (
            <li key={r.id} className="nl-row">
              <span className={`nl-v nl-v--${r.verdict}`}>
                <span className="sr-only">{columns.verdict}: </span>
                {names[r.verdict]}
              </span>
              <span>
                <span className="nl-row__mech" style={{ display: 'block' }}>{plain?.name ?? r.mechanism}</span>
                <span className="nl-row__fam" style={{ display: 'block' }}>
                  {family}{conf ? ` · ${conf}` : ''}{isModelProposed(r.id) ? ` · ${modelLabel}` : ''}
                </span>
              </span>
              <span className="nl-row__why">{plain?.why ?? r.why}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
