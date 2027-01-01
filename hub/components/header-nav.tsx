'use client'
import { usePathname } from 'next/navigation'
import { getNeolab, navItems } from '@/lib/neolab'
import { AboutMenu } from '@/components/about-menu'
import { localeBase, localeOf } from '@/lib/locale-path'

/** Locale and section links from the path: the shared header in app/layout.tsx has no
 *  locale prop. One source of items for the desktop bar and the phone strip. */
function useNav() {
  const pathname = usePathname() || '/'
  const locale = localeOf(pathname)
  const isEn = locale === 'en'
  const base = localeBase(locale)
  const items = navItems(locale)
  const current = (href: string) => pathname.startsWith(href)
  return { isEn, base, items, current }
}

/** Top-bar wordmark + section nav. Plain <a> on purpose: the home pages are chosen by
 *  the cover function on the backend (lib/lang-switch.ts). */
export function HeaderNav() {
  const { isEn, base, items, current } = useNav()
  const t = getNeolab(isEn ? 'en' : 'ru')
  return (
    <div className="nl-head">
      <a href={`${base}/`} className="nl-head__mark" aria-label={`${t.mark} — ${isEn ? 'home' : 'на главную'}`}>
        {t.mark}
      </a>
      <nav aria-label={isEn ? 'Sections' : 'Разделы'} className="nl-head__nav">
        {items.map((i) => (
          <a key={i.href} href={i.href} rel={i.href.startsWith('http') ? 'me' : undefined} aria-current={current(i.href) ? 'page' : undefined}>
            {i.label}
          </a>
        ))}
      </nav>
      <AboutMenu />
    </div>
  )
}

/** Phone strip (≤640px): the same sections in one scrollable row under the bar.
 *  Hidden by CSS elsewhere (display: none leaves it out of the accessibility tree). */
export function HeaderSubnav() {
  const { isEn, items, current } = useNav()
  return (
    <nav aria-label={isEn ? 'Sections' : 'Разделы'} className="nl-subnav">
      {items.map((i) => (
        <a key={i.href} href={i.href} rel={i.href.startsWith('http') ? 'me' : undefined} aria-current={current(i.href) ? 'page' : undefined}>
          {i.label}
        </a>
      ))}
    </nav>
  )
}
