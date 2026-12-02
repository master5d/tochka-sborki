'use client'
import { usePathname } from 'next/navigation'
import { getNeolab, navItems } from '@/lib/neolab'
import { AboutMenu } from '@/components/about-menu'

/** Locale and section links from the path: the shared header in app/layout.tsx has no
 *  locale prop. One source of items for the desktop bar and the phone strip. */
function useNav() {
  const pathname = usePathname() || '/'
  const isEn = pathname === '/en' || pathname.startsWith('/en/')
  const base = isEn ? '/en' : ''
  const items = navItems(isEn ? 'en' : 'ru')
  const current = (href: string) => (href === `${base}/` ? pathname === `${base}/` || pathname === base : pathname.startsWith(href))
  return { isEn, base, items, current }
}

/** Top-bar wordmark + section nav. Plain <a> on purpose: the home pages are chosen by
 *  the cover function on the backend (lib/lang-switch.ts). */
export function HeaderNav() {
  const { isEn, base, items, current } = useNav()
  const t = getNeolab(isEn ? 'en' : 'ru')
  return (
    <div className="nl-head">
      <a href={`${base}/`} className="nl-head__mark" aria-label={`${t.mark.name} ${t.mark.sub} — ${isEn ? 'home' : 'на главную'}`}>
        <span>{t.mark.name}</span>
        <span className="nl-head__sub">{t.mark.sub}</span>
      </a>
      <nav aria-label={isEn ? 'Sections' : 'Разделы'} className="nl-head__nav">
        {items.map((i) => (
          <a key={i.href} href={i.href} aria-current={current(i.href) ? 'page' : undefined}>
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
        <a key={i.href} href={i.href} aria-current={current(i.href) ? 'page' : undefined}>
          {i.label}
        </a>
      ))}
    </nav>
  )
}
