'use client'
import { usePathname } from 'next/navigation'
import { getNeolab } from '@/lib/neolab'
import { AboutMenu } from '@/components/about-menu'

/** Top-bar wordmark + section nav. Locale comes from the path: the shared
 *  header in app/layout.tsx has no locale prop. Plain <a> on purpose: the home
 *  pages are chosen by the cover function on the backend (lib/lang-switch.ts). */
export function HeaderNav() {
  const pathname = usePathname() || '/'
  const isEn = pathname === '/en' || pathname.startsWith('/en/')
  const t = getNeolab(isEn ? 'en' : 'ru')
  const base = isEn ? '/en' : ''
  const items = [
    { href: `${base}/projects/`, label: t.nav.projects },
    { href: `${base}/blog/`, label: t.nav.blog },
    { href: `${base}/events/`, label: t.nav.events },
  ]
  return (
    <div className="nl-head">
      <a href={`${base}/`} className="nl-head__mark" aria-label="mamaev.coach — home">
        <span>{t.mark.name}</span>
        <span className="nl-head__sub">{t.mark.sub}</span>
      </a>
      <nav aria-label={isEn ? 'Sections' : 'Разделы'} className="nl-head__nav">
        {items.map((i) => (
          <a key={i.href} href={i.href} aria-current={pathname.startsWith(i.href) ? 'page' : undefined}>
            {i.label}
          </a>
        ))}
      </nav>
      <AboutMenu />
    </div>
  )
}
