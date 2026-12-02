'use client'
import { useState } from 'react'
import type { NeolabProject, ProjectField } from '@/lib/neolab'
import { ProjectCard } from './project-card'

interface Props {
  items: NeolabProject[]
  fieldNames: Record<ProjectField, string>
  label: string
  allLabel: string
  newTab: string
  closedTag?: string
}

/** Filter chips with counts over the project list. Without JS every card is
 *  visible (the initial state is "all"), so the static export stays complete. */
export function FieldFilter({ items, fieldNames, label, allLabel, newTab, closedTag }: Props) {
  const [field, setField] = useState<ProjectField | 'all'>('all')
  const fields = [...new Set(items.map((p) => p.field))]
  const shown = field === 'all' ? items : items.filter((p) => p.field === field)
  const count = (n: number) => String(n).padStart(2, '0')

  return (
    <>
      <div className="nl-filters" role="group" aria-label={label}>
        <button type="button" className="nl-filter" aria-pressed={field === 'all'} onClick={() => setField('all')}>
          {allLabel} {count(items.length)}
        </button>
        {fields.map((f) => (
          <button key={f} type="button" className="nl-filter" aria-pressed={field === f} onClick={() => setField(f)}>
            {fieldNames[f]} {count(items.filter((p) => p.field === f).length)}
          </button>
        ))}
      </div>
      <div className="nl-projects">
        {shown.map((p) => (
          <ProjectCard key={p.slug} project={p} fieldName={fieldNames[p.field]} wikiTag="wiki" newTab={newTab} closedTag={closedTag} />
        ))}
      </div>
    </>
  )
}
