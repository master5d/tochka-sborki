'use client'
// SHARED CHROME — mirror of hub/components/header-lang-switch.tsx. Keep in sync; see docs/superpowers/specs/2026-06-02-blog-split-design.md
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { localeOf, twinPath } from '@/lib/locale-path'

/**
 * Inline EN/RU switch for the top bar. Infers the current locale from the path
 * (so the shared header needs no locale prop), and links to the mirrored route.
 * trailingSlash-safe: '/' ↔ '/ru/', '/blog/x/' ↔ '/ru/blog/x/'.
 */
export function HeaderLangSwitch({ russianOnly = [] }: { russianOnly?: string[] }) {
  const pathname = usePathname() || '/'
  const isEn = localeOf(pathname) === 'en'
  // Blog only: a post without a translation sends the reader to the English index.
  const href = russianOnly.some((s) => pathname.startsWith(`/ru/blog/${s}`)) ? '/blog/' : twinPath(pathname)
  const label = isEn ? 'RU' : 'EN'

  return (
    <Link
      href={href}
      aria-label={`${label}, ${isEn ? 'switch to Russian' : 'переключить на английский'}`}
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-xs)',
        color: 'var(--text-secondary)',
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius)',
        padding: '0.3rem 0.55rem',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        textDecoration: 'none',
        lineHeight: 1,
      }}
    >
      {label}
    </Link>
  )
}
