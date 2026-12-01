import type { Locale } from '../lib/dictionaries'
import { NeolabHome } from './neolab/neolab-home'

// The floor home (what `/` and `/en/` serve when no cover is active) is the lab:
// mamaev.coach represents the self-directed neolab since 2026-11-30.
export function HomePage({ locale }: { locale: Locale }) {
  return <NeolabHome locale={locale} />
}
