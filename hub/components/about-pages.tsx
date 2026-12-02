import type { CSSProperties, ReactNode } from 'react'
import { aboutMenuLinks, getAbout, TELEGRAM_URL } from '@/lib/about'
import type { Locale } from '@/lib/dictionaries'
import { BookingEmbed } from '@/components/booking-embed'

// Static info pages: About, Team, Contact, Book (RU + EN share these components). Tokens only.

const eyebrow: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  color: 'var(--text-accent)',
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  margin: 0,
  fontSize: '0.75rem',
}
const h1: CSSProperties = {
  fontFamily: 'var(--font-display), system-ui, sans-serif',
  fontSize: 'clamp(2rem, 5vw, 3rem)',
  fontWeight: 900,
  lineHeight: 1.05,
  letterSpacing: '-0.03em',
  color: 'var(--text-primary)',
}
const h2: CSSProperties = { fontFamily: 'var(--font-display), system-ui, sans-serif', fontSize: 'var(--text-xl)', fontWeight: 900, color: 'var(--text-primary)' }
const lead: CSSProperties = { color: 'var(--text-secondary)', fontSize: 'var(--text-lg)', lineHeight: 1.5 }
const card: CSSProperties = {
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
  background: 'var(--bg-surface)',
  padding: '1.25rem 1.5rem',
}
const cta: CSSProperties = {
  display: 'inline-block',
  padding: '0.65rem 1.2rem',
  fontFamily: 'var(--font-mono)',
  fontSize: 'var(--text-sm)',
  fontWeight: 700,
  color: 'var(--text-on-accent)',
  background: 'var(--text-accent)',
  borderRadius: 'var(--radius)',
  textDecoration: 'none',
}
const ghost: CSSProperties = { ...cta, color: 'var(--text-primary)', background: 'transparent', border: '1px solid var(--border-color)' }

function Page({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <main style={{ maxWidth: wide ? '52rem' : '42rem', margin: '0 auto', padding: '4rem 1.5rem' }}>{children}</main>
  )
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section style={{ marginTop: '3rem' }}>
    <h2 style={{ ...h2, margin: '0 0 1rem' }}>{title}</h2>
    {children}
  </section>
)

export function AboutPage({ locale }: { locale: Locale }) {
  const t = getAbout(locale).aboutPage
  const links = aboutMenuLinks(locale)
  return (
    <Page>
      <p style={eyebrow}>{t.eyebrow}</p>
      <h1 style={{ ...h1, marginTop: '0.5rem' }}>{t.title}</h1>
      <p style={lead}>{t.lead}</p>
      {t.paragraphs.map(p => (
        <p key={p} style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p}</p>
      ))}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '2rem' }}>
        <a href={links.team} style={ghost}>{t.teamCta}</a>
        <a href={links.book} style={cta}>{t.bookCta}</a>
      </div>
    </Page>
  )
}

export function TeamPage({ locale }: { locale: Locale }) {
  const t = getAbout(locale).teamPage
  const links = aboutMenuLinks(locale)
  return (
    <Page>
      <p style={eyebrow}>{t.eyebrow}</p>
      <h1 style={{ ...h1, marginTop: '0.5rem', marginBottom: '0.25rem' }}>{t.name}</h1>
      <p style={{ ...lead, marginTop: 0 }}>{t.role}</p>
      {t.paragraphs.map(p => (
        <p key={p} style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p}</p>
      ))}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '2rem' }}>
        <a href={links.book} style={cta}>{t.bookCta}</a>
        <a href={links.company[1].href} style={ghost}>{t.contactCta}</a>
      </div>
    </Page>
  )
}

export function ContactPage({ locale }: { locale: Locale }) {
  const t = getAbout(locale).contactPage
  const links = aboutMenuLinks(locale)
  return (
    <Page>
      <p style={eyebrow}>{t.eyebrow}</p>
      <h1 style={{ ...h1, marginTop: '0.5rem' }}>{t.title}</h1>
      <p style={lead}>{t.lead}</p>
      <ul style={{ listStyle: 'none', padding: 0, margin: '2rem 0', display: 'grid', gap: '0.75rem' }}>
        {t.channels.map(c => (
          <li key={c.label}>
            <a href={c.href} style={{ ...card, display: 'block', textDecoration: 'none' }} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
              <span style={{ display: 'block', fontWeight: 700, color: 'var(--text-primary)' }}>{c.label}</span>
              <span style={{ display: 'block', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{c.hint}</span>
            </a>
          </li>
        ))}
      </ul>
      <a href={links.book} style={cta}>{t.bookCta}</a>
    </Page>
  )
}

export function BookPage({ locale }: { locale: Locale }) {
  const t = getAbout(locale).bookPage
  const links = aboutMenuLinks(locale)
  return (
    <Page wide>
      <p style={eyebrow}>{t.eyebrow}</p>
      <h1 style={{ ...h1, marginTop: '0.5rem' }}>{t.title}</h1>
      <p style={lead}>{t.lead}</p>
      <a href="#schedule" style={cta}>{t.cta}</a>

      <ul style={{ listStyle: 'none', padding: 0, margin: '2.5rem 0 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(9rem, 1fr))', gap: '0.75rem' }}>
        {t.facts.map(f => (
          <li key={f.label} style={card}>
            <span style={{ display: 'block', fontWeight: 900, fontSize: 'var(--text-xl)', color: 'var(--text-primary)' }}>{f.value}</span>
            <span style={{ display: 'block', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{f.label}</span>
          </li>
        ))}
      </ul>

      <Section title={t.expect.title}>
        <ol style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)', lineHeight: 1.6, display: 'grid', gap: '0.5rem' }}>
          {t.expect.items.map(i => <li key={i}>{i}</li>)}
        </ol>
      </Section>

      <Section title={t.testimonials.title}>
        {/* ЗАГЛУШКА: реальные отзывы владельца вносятся сюда позже; выдуманных цитат нет */}
        <div data-testid="testimonials-placeholder" style={{ ...card, borderStyle: 'dashed', color: 'var(--text-secondary)' }}>
          {t.testimonials.placeholder}
        </div>
      </Section>

      <section id="schedule" style={{ marginTop: '3rem', scrollMarginTop: '5rem' }}>
        <h2 style={{ ...h2, margin: '0 0 0.5rem' }}>{t.schedule.title}</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '0 0 1rem' }}>{t.schedule.note}</p>
        <BookingEmbed locale={locale} />
      </section>

      <Section title={t.host.title}>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: 0 }}>{t.host.text}</p>
        <a href={links.team} style={{ color: 'var(--text-accent)' }}>{t.host.link}</a>
      </Section>

      <Section title={t.bottom.title}>
        <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>
          <a href={TELEGRAM_URL} target="_blank" rel="noopener" style={{ color: 'var(--text-accent)' }}>{t.bottom.contact}</a>
          {' · '}
          <a href={links.company[1].href} style={{ color: 'var(--text-accent)' }}>{getAbout(locale).menu.company.contact}</a>
        </p>
      </Section>
    </Page>
  )
}
