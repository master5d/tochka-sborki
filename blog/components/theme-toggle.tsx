'use client'
// One header button: cycles light → dark → system. Blog copy of hub/components/theme-cycle.tsx (blog uses its own ThemeProvider).
import { useEffect, useState, type CSSProperties } from 'react'
import { usePathname } from 'next/navigation'
import { useTheme } from '@/components/theme-provider'
import { nextTheme, themeButtonText } from '@/lib/theme-cycle'
import { withThemeTransition } from '@/lib/page-motion'

const buttonStyle: CSSProperties = {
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

export function ThemeToggle() {
  const { pref, setPref } = useTheme()
  const pathname = usePathname() || '/'
  const locale = pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'ru'
  const [mounted, setMounted] = useState(false)
  // pref is corrected from storage in an effect; render after mount to avoid a hydration mismatch
  useEffect(() => setMounted(true), [])
  if (!mounted) return <span aria-hidden="true" style={{ ...buttonStyle, visibility: 'hidden' }}>🖥️</span>

  const { glyph, label } = themeButtonText(locale, pref)
  return (
    <button type="button" aria-label={label} title={label} onClick={() => withThemeTransition(() => setPref(nextTheme(pref)))} style={buttonStyle}>
      <span aria-hidden="true">{glyph}</span>
    </button>
  )
}
