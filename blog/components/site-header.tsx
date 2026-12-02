// SHARED CHROME — mirror of hub/components/site-header.tsx. Keep in sync; see docs/superpowers/specs/2026-06-02-blog-split-design.md
import { ThemeToggle } from '@/components/theme-toggle'
import { HeaderLangSwitch } from '@/components/header-lang-switch'
import { AboutMenu } from '@/components/about-menu'

/** Thin top bar: wordmark home-link + About menu + EN/RU switch + theme toggle. */
export function SiteHeader() {
  return (
    <header
      style={{
        viewTransitionName: 'site-header',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        padding: '0.75rem 1.5rem',
        borderBottom: '1px solid var(--border-color)',
        background: 'rgba(var(--bg-primary-rgb), 0.85)', // Slightly more opaque for better legibility
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 1000, // Force topmost layer
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', minWidth: 0 }}>
      <a
        href="/"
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
      <AboutMenu />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <HeaderLangSwitch />
        <ThemeToggle />
      </div>
    </header>
  )
}
