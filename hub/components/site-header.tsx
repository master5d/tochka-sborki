import { ThemeCycle } from '@/components/theme-cycle'
import { HeaderLangSwitch } from '@/components/header-lang-switch'
import { HeaderNav, HeaderSubnav } from '@/components/header-nav'

/** Thin top bar: lab wordmark + section nav + EN/RU switch + theme toggle. */
export function SiteHeader() {
  return (
    <header
      style={{
        viewTransitionName: 'site-header',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap', // на телефоне полоса разделов (HeaderSubnav) уходит второй строкой
        gap: '0.4rem 1rem',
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
      <HeaderNav />
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <HeaderLangSwitch />
        <ThemeCycle />
      </div>
      <HeaderSubnav />
    </header>
  )
}
