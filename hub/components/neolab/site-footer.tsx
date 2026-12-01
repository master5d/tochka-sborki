import type { Locale } from '@/lib/dictionaries'
import { getNeolab } from '@/lib/neolab'

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getNeolab(locale)
  const year = new Date().getFullYear()
  return (
    <footer className="nl nl-footer">
      <div className="nl-wrap">
        <div className="nl-footer__row">
          <span className="nl-label">{t.footer.line} / {year}</span>
          <span className="nl-label">
            <a href={locale === 'en' ? '/en/care/' : '/care/'}>{t.footer.care}</a>
          </span>
        </div>
        <p className="nl-label" style={{ marginTop: '0.75rem', textTransform: 'none', letterSpacing: '0.04em' }}>
          © {year} Alexander Mamaev. {t.footer.colophon}
        </p>
      </div>
    </footer>
  )
}
