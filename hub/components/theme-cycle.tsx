'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { nextTheme, themeButtonText } from '@/lib/theme-cycle'
import { withThemeTransition } from '@/lib/page-motion'

export const themeButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: '2.25rem',
  padding: '0.3rem 0.6rem',
  cursor: 'pointer',
  background: 'var(--bg-surface)',
  color: 'var(--text-primary)',
  border: '1px solid var(--border-color)',
  borderRadius: '20px',
  fontFamily: 'var(--font-mono)',
  fontSize: 'var(--text-sm)',
  lineHeight: 1,
}

/** One header button: cycles light → dark → system (replaces the three-button toggle). */
export function ThemeCycle() {
  const { theme, setTheme } = useTheme()
  const pathname = usePathname() || '/'
  const locale = pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'ru'
  const [mounted, setMounted] = useState(false)
  // theme is only known on the client; render after mount to avoid a hydration mismatch
  useEffect(() => setMounted(true), [])
  if (!mounted) return <span aria-hidden="true" style={{ ...themeButtonStyle, visibility: 'hidden' }}>🖥️</span>

  const { glyph, label } = themeButtonText(locale, theme)
  return (
    <button type="button" aria-label={label} title={label} onClick={() => withThemeTransition(() => flushSync(() => setTheme(nextTheme(theme))))} style={themeButtonStyle}>
      <span aria-hidden="true">{glyph}</span>
    </button>
  )
}
