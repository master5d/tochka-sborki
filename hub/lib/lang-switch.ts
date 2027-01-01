// Target of the header language switch. Infers the locale from the path (the shared
// header has no locale prop) and links to the mirrored route, trailingSlash-safe.
//
// `document: true` means a plain <a>, not a Next <Link>: the home page is chosen by
// the backend cover function (functions/_middleware.ts), and a client-side Link
// would fetch the floor's RSC files around it. A full load also skips the Link
// prefetch that would otherwise be spent on every view of a cover.
import { localeOf, twinPath } from './locale-path'

const COVER_PATH = /^(\/ru)?\/cover\/[^/]+\/?$/

export interface LangSwitchTarget {
  href: string
  label: 'EN' | 'RU'
  isEn: boolean
  document: boolean
}

export function langSwitchTarget(pathname: string): LangSwitchTarget {
  const isEn = localeOf(pathname) === 'en'
  const label = isEn ? 'RU' : 'EN'
  const href = COVER_PATH.test(pathname) ? (isEn ? '/ru/' : '/') : twinPath(pathname)
  return { href, label, isEn, document: href === '/' || href === '/ru/' }
}
