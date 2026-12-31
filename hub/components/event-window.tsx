'use client'

import { useLayoutEffect, useState, type ReactNode } from 'react'
import { siteDay } from '../../blog/lib/site-day.mjs'

// Only mounted for a still-open window at build time. With JS, keep the
// dated fragment hidden until the local check. No-JS readers get the export.
export function EventWindow({ end, children, after }: { end: string; children: ReactNode; after: ReactNode }) {
  const [ended, setEnded] = useState<boolean | null>(null)
  useLayoutEffect(() => {
    const check = () => setEnded(siteDay() > end)
    check()
    const timer = window.setInterval(check, 60_000)
    window.addEventListener('pageshow', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('pageshow', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [end])
  return (
    <>
      {ended === null && <style>{'@media (scripting: enabled) { [data-check-event] { visibility: hidden } }'}</style>}
      <div data-check-event={ended === null ? '' : undefined}>{ended ? after : children}</div>
    </>
  )
}
