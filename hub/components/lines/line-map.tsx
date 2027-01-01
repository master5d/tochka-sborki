'use client'
import { useState, type CSSProperties } from 'react'
import { LINE_IDS, type Line, type LineId, type Station } from '@/lib/line-ids'

const at = (i: number) => ({ '--i': i }) as CSSProperties

interface Props {
  label: string
  showLabel: string
  lines: Line[]
  stations: Station[]
  newTab: string
}

/** The map: one list for desktop and phone. Without JavaScript it is the full map;
 *  pressing a line name keeps that line and dims the rest. */
export function LineMap({ label, showLabel, lines, stations, newTab }: Props) {
  const [only, setOnly] = useState<LineId | null>(null)
  const off = (id: LineId) => only !== null && only !== id
  const bar = (id: LineId, i: number) => <i key={id} className={`ln-bar ln-${id}${off(id) ? ' is-off' : ''}`} style={at(i)} />
  const bars = (to: number) => LINE_IDS.slice(0, to).map(bar)

  return (
    <div role="group" aria-label={label}>
      <ul className="ln-list" role="list">
        {lines.map((l, i) => (
          <li key={l.id} className={`ln-row ln-vec${off(l.id) ? ' is-dim' : ''}`}>
            <div className="ln-track" aria-hidden="true">
              {bars(i)}
              <i className={`ln-bend ln-${l.id}${off(l.id) ? ' is-off' : ''}`} style={at(i)} />
            </div>
            <div className="ln-what">
              <h2 className={`ln-${l.id}`}>
                <button type="button" aria-pressed={only === l.id} title={showLabel} onClick={() => setOnly(only === l.id ? null : l.id)}>
                  {l.name}
                </button>
              </h2>
              <p>{l.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="ln-row ln-gap" aria-hidden="true"><div className="ln-track">{bars(LINE_IDS.length)}</div></div>
      <ol className="ln-list" role="list">
        {stations.map((s) => {
          const on = s.lines.map((id) => LINE_IDS.indexOf(id)).sort((a, b) => a - b)
          const first = on[0]
          const last = on[on.length - 1]
          const names = s.lines.map((id) => lines.find((l) => l.id === id)!.name).join(', ')
          const external = s.href?.startsWith('http')
          return (
            <li key={s.key} className={`ln-row ln-st${only && !s.lines.includes(only) ? ' is-dim' : ''}`}>
              <div className="ln-track" aria-hidden="true">
                {bars(LINE_IDS.length)}
                {last > first && <i className="ln-cap" style={{ '--a': first, '--b': last } as CSSProperties} />}
                {on.map((i) => <i key={i} className={`ln-dot ln-${LINE_IDS[i]}`} style={at(i)} />)}
              </div>
              <span className="ln-when">{s.repeat ? <span className="sr-only">{s.label}</span> : s.label}</span>
              <div className="ln-body">
                <h3>
                  {s.href
                    ? <a href={s.href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>{s.title}{external && <span className="sr-only"> ({newTab})</span>}</a>
                    : s.title}
                </h3>
                {s.note && <p>{s.note}</p>}
                <span className="sr-only">{names}</span>
              </div>
              <span className="ln-kind">{s.kind}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
