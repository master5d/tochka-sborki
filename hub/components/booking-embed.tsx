import { BOOKING, bookingEmbedState, getAbout, TELEGRAM_URL } from '@/lib/about'
import type { Locale } from '@/lib/dictionaries'

const button = {
  display: 'inline-block',
  padding: '0.6rem 1.1rem',
  fontFamily: 'var(--font-mono)',
  fontSize: 'var(--text-sm)',
  fontWeight: 700,
  color: 'var(--text-on-accent)',
  background: 'var(--text-accent)',
  borderRadius: 'var(--radius)',
  textDecoration: 'none',
} as const

/** Google Calendar appointment schedule, framed. Not a valid embed URL → a fallback card (page never breaks). */
export function BookingEmbed({ locale, embedUrl = BOOKING.embedUrl }: { locale: Locale; embedUrl?: string }) {
  const t = getAbout(locale).bookPage.schedule
  const state = bookingEmbedState(embedUrl)

  if (state.kind === 'fallback') {
    return (
      <div style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', background: 'var(--bg-surface)', padding: '1.5rem' }}>
        <h3 style={{ margin: '0 0 0.5rem' }}>{t.fallbackTitle}</h3>
        <p style={{ color: 'var(--text-secondary)', margin: '0 0 1rem' }}>{t.fallbackText}</p>
        <a href={TELEGRAM_URL} target="_blank" rel="noopener" style={button}>Telegram</a>
      </div>
    )
  }

  return (
    <div>
      <iframe
        src={state.url}
        title={t.iframeTitle}
        loading="lazy"
        style={{
          display: 'block',
          width: '100%',
          height: '700px',
          border: 0,
          borderRadius: 'var(--radius)',
          background: 'var(--bg-surface)',
        }}
      />
      <p style={{ margin: '0.75rem 0 0', fontSize: 'var(--text-sm)' }}>
        <a href={BOOKING.shortUrl} target="_blank" rel="noopener" style={{ color: 'var(--text-accent)' }}>
          {t.open}
        </a>
      </p>
    </div>
  )
}
