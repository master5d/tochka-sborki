import type { ReactNode } from 'react'
import type { Locale } from '@/lib/dictionaries'
import { afterEvent, type EventConfig } from '@/lib/events'
import { CaptureForm } from './capture-form'
import { EventWindow } from './event-window'

export function EventContent({ event, locale, card, children }: {
  event: EventConfig; locale: Locale; card?: boolean; children: ReactNode
}) {
  if (!event.ends_on || event.after_end !== 'form') return children
  const next = event.ended ? event : afterEvent(event, locale)
  const after = card
    ? <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{next.whenLabel}</p>
    : <CaptureForm config={next.capture} locale={locale} />
  if (event.ended) return after
  return <EventWindow end={event.ends_on} after={after}>{children}</EventWindow>
}
