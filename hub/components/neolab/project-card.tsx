import type { NeolabProject } from '@/lib/neolab'

interface Props {
  project: NeolabProject
  fieldName: string
  wikiTag: string
  newTab: string
  closedTag?: string
}

export function ProjectCard({ project: p, fieldName, wikiTag, newTab, closedTag }: Props) {
  const body = (
    <>
      <span className="nl-card__index" aria-hidden="true">/{p.index}</span>
      <span>
        <span style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="nl-tag">{fieldName}</span>
          <span className="nl-tag">{p.years}</span>
          {p.hasWiki ? <span className="nl-tag nl-tag--accent">{wikiTag}</span> : null}
          {p.closed && closedTag ? <span className="nl-tag">{closedTag}</span> : null}
        </span>
        <span className="nl-card__title" style={{ display: 'block' }}>{p.title}</span>
        <span className="nl-body" style={{ display: 'block' }}>{p.blurb}</span>
        <span className="nl-card__cmd" style={{ display: 'block' }} aria-hidden="true">{p.command}</span>
      </span>
      {p.cta ? (
        <span className="nl-card__cta">
          {p.cta}
          {p.external ? <span className="sr-only"> ({newTab})</span> : null}
        </span>
      ) : null}
    </>
  )
  // закрытый репо: карточка без ссылки
  if (p.closed) {
    return (
      <div className="nl-card nl-card--closed" aria-label={p.title}>
        {body}
      </div>
    )
  }
  return (
    <a
      className="nl-card"
      href={p.href}
      {...(p.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {body}
    </a>
  )
}
