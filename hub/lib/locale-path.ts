// SHARED CHROME — identical copies live in hub/ and blog/ (hub/lib/locale-path.test.ts guards drift).
// English lives at the root, Russian under /ru/ (owner, 2026-12-31). The only place
// that knows the prefix: everything else asks here.
export type PathLocale = 'ru' | 'en'

/** '' for English, '/ru' for Russian. */
export const localeBase = (locale: PathLocale): string => (locale === 'ru' ? '/ru' : '')

export function localeOf(pathname: string): PathLocale {
  return pathname === '/ru' || pathname.startsWith('/ru/') ? 'ru' : 'en'
}

/** The same page in the other language, trailing slash kept. */
export function twinPath(pathname: string): string {
  return localeOf(pathname) === 'ru' ? pathname.replace(/^\/ru(\/|$)/, '/') || '/' : `/ru${pathname}`
}
