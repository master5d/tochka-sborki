'use client'
import { usePathname } from 'next/navigation'
import { localeBase, localeOf } from '@/lib/locale-path'

/** Wordmark of the blog header: the home page in the language being read. */
export function HomeLink() {
  const base = localeBase(localeOf(usePathname() || '/'))
  return (
    <a
      href={`${base}/`}
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-xs)',
        letterSpacing: '0.04em',
        color: 'var(--text-primary)',
        textDecoration: 'none',
      }}
    >
      mamaev.coach
    </a>
  )
}
