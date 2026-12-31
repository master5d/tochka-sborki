import { siteDay } from '../../blog/lib/site-day.mjs'
import { trendCovers } from '../lib/covers.ts'

export function coverWarnings(now = new Date()) {
  const today = Date.parse(siteDay(now))
  return trendCovers().flatMap(({ id, until }) => {
    const days = (Date.parse(until) - today) / 86_400_000
    if (days > 7) return []
    return [days < 0 ? `${id}: expired after ${until}, serving floor` : `${id}: valid through ${until} (${days} days left)`]
  })
}

if (import.meta.main) {
  for (const warning of coverWarnings()) console.log(warning)
}
