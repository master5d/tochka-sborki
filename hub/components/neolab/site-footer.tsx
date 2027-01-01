import { TELEGRAM_URL } from '@/lib/about'
import type { Locale } from '@/lib/dictionaries'
import { localeBase } from '@/lib/locale-path'
import { LAB_URL, getNeolab } from '@/lib/neolab'

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getNeolab(locale)
  const base = localeBase(locale)
  const feed = locale === 'ru' ? '/blog/rss.xml' : '/blog/feed.xml'
  return (
    <footer className="ln-footer">
      <div className="ln-wrap">
        <span>© {new Date().getFullYear()} {t.footer.line}</span>
        <a rel="me" href={LAB_URL}>viberuler.dev</a>
        <a rel="me" href="https://github.com/master5d">GitHub</a>
        <a rel="me" href="https://www.linkedin.com/in/sashamamaev/">LinkedIn</a>
        <a rel="me" href={TELEGRAM_URL}>Telegram</a>
        <a href={feed}>RSS</a>
        <a href={`${base}/care/`}>{t.footer.care}</a>
      </div>
    </footer>
  )
}
