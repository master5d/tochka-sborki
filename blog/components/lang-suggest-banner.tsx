'use client'
// SHARED CHROME — mirror of hub/components/lang-suggest-banner.tsx. Keep in sync; see docs/superpowers/specs/2026-06-02-blog-split-design.md
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { dictionaries, type Locale } from '../lib/dictionaries'
import { localeOf, twinPath } from '../lib/locale-path'

// New key with the language swap: an old answer was given about other addresses.
const PREF_KEY = 'lang-preference-2027'

function browserPrefersRussian(): boolean {
  if (typeof navigator === 'undefined') return false
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
  return langs.some(l => l?.toLowerCase().startsWith('ru'))
}

export function LangSuggestBanner({ russianOnly = [] }: { russianOnly?: string[] }) {
  const pathname = usePathname() || '/'
  const locale = localeOf(pathname)
  const otherLocale: Locale = locale === 'ru' ? 'en' : 'ru'
  const t = dictionaries[locale].langSuggest

  const [show, setShow] = useState(false)

  useEffect(() => {
    let stored: string | null = null
    try { stored = localStorage.getItem(PREF_KEY) } catch { /* ignore */ }
    if (stored === 'ru' || stored === 'en' || stored === 'dismissed') {
      setShow(false)
      return
    }
    const prefersRu = browserPrefersRussian()
    const mismatch = (locale === 'ru' && !prefersRu) || (locale === 'en' && prefersRu)
    setShow(mismatch)
  }, [locale])

  function handleSwitch() {
    try { localStorage.setItem(PREF_KEY, otherLocale) } catch { /* ignore */ }
    window.location.href = twinPath(pathname)
  }

  function handleDismiss() {
    try { localStorage.setItem(PREF_KEY, 'dismissed') } catch { /* ignore */ }
    setShow(false)
  }

  // Blog only: never offer a translation that does not exist.
  if (!show || russianOnly.some((s) => pathname.startsWith(`/ru/blog/${s}`))) return null

  return (
    <div
      role="region"
      aria-label="Language suggestion"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        background: 'var(--bg-surface, var(--bg-secondary))',
        borderTop: '1px solid var(--border-color)',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.25rem',
        flexWrap: 'wrap',
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-sm)',
      }}
    >
      <style>{`
        @media (max-width: 720px) {
          .lang-suggest-message { font-size: 0.8rem !important; text-align: center; flex-basis: 100%; }
        }
      `}</style>
      <span className="lang-suggest-message" style={{ color: 'var(--text-primary)' }}>
        {t.message}
      </span>
      <button
        type="button"
        onClick={handleSwitch}
        style={{
          padding: '0.4rem 0.85rem',
          background: 'var(--text-accent)',
          color: 'var(--text-on-accent)',
          border: '1px solid var(--text-accent)',
          borderRadius: 'var(--radius)',
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          fontWeight: 700,
          cursor: 'pointer',
          letterSpacing: '0.04em',
        }}
      >
        {t.switchAction}
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        style={{
          padding: '0.4rem 0.75rem',
          background: 'transparent',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius)',
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          cursor: 'pointer',
        }}
      >
        {t.dismissAction}
      </button>
    </div>
  )
}
