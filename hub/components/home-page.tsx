import type { Locale } from '../lib/dictionaries'
import { NeolabHome } from './neolab/neolab-home'

// The floor home (what `/` and `/ru/` serve when no cover is active) is the lab page of
// 2026-11-30. It stays as the rollback target; the author's home is the cover `lines-2027`.
export function HomePage({ locale }: { locale: Locale }) {
  return <NeolabHome locale={locale} />
}
