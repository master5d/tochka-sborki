import type { CSSProperties, ReactNode } from 'react'
import { aboutMenuLinks, EMAIL, getAbout, TELEGRAM_URL } from '@/lib/about'
import { getNeolab } from '@/lib/neolab'
import { getIntent } from '@/lib/intent'
import { SITE, manifestPosts, postUrl } from '@/lib/site'
import { getColab } from '@/lib/colab'
import type { Locale } from '@/lib/dictionaries'
import { BookingEmbed } from '@/components/booking-embed'
import { ContactForm } from '@/components/contact-form'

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

const Section = ({ title, children, reveal }: { title: string; children: ReactNode; reveal?: boolean }) => (
  <section className={reveal ? 'nl-reveal' : undefined} style={{ marginTop: '3rem' }}>
    <h2 style={{ ...h2, margin: '0 0 1rem' }}>{title}</h2>
    {children}
  </section>
)

export function AboutPage({ locale }: { locale: Locale }) {
  const t = getAbout(locale).aboutPage
  const n = getNeolab(locale)
  const links = aboutMenuLinks(locale)
  const projectsHref = locale === 'en' ? '/en/projects/' : '/projects/'
  const body: CSSProperties = { color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }
  return (
    <Page wide>
      <p style={eyebrow}>{t.eyebrow}</p>
      <h1 style={{ ...h1, marginTop: '0.5rem' }}>{t.title}</h1>
      <p style={lead}>{t.lead}</p>
      <ul aria-label="fields" style={{ listStyle: 'none', padding: 0, margin: '1.5rem 0 0', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {n.fields.map(f => (
          <li key={f} style={{ ...eyebrow, color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '0.25rem 0.6rem' }}>{f}</li>
        ))}
      </ul>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '2rem' }}>
        <a href={projectsHref} style={cta}>{n.hero.ctaPrimary}</a>
        <a href={links.book} style={ghost}>{t.bookCta}</a>
      </div>

      <Section reveal title={n.principles.label}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))' }}>
          {n.principles.items.map(p => (
            <li key={p.title} style={card}>
              <h3 style={{ margin: '0 0 0.4rem', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{p.title}</h3>
              <p style={{ ...body, fontSize: 'var(--text-sm)' }}>{p.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section reveal title={`${n.record.label} · ${n.record.range}`}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))' }}>
          {n.record.stats.map(st => (
            <li key={st.label} style={card}>
              <span style={{ display: 'block', fontFamily: 'var(--font-display), system-ui, sans-serif', fontWeight: 900, fontSize: 'var(--text-xl)', color: 'var(--text-primary)' }}>{st.value}</span>
              <span style={{ display: 'block', fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{st.label}</span>
              <span style={{ display: 'block', marginTop: '0.35rem', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.45 }}>{st.note}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section reveal title={n.projects.label}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
          {n.projects.items.map(p => (
            <li key={p.slug} style={card}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{p.index} · {p.title}</h3>
                <a href={p.href} style={{ color: 'var(--text-accent)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }} {...(p.external ? { target: '_blank', rel: 'noopener' } : {})}>{p.cta}</a>
              </div>
              <p style={{ ...body, margin: '0.4rem 0 0', fontSize: 'var(--text-sm)' }}>{p.blurb}</p>
            </li>
          ))}
        </ul>
        <p style={{ margin: '1rem 0 0' }}><a href={projectsHref} style={{ color: 'var(--text-accent)' }}>{t.projectsCta}</a></p>
      </Section>

      <Section reveal title={`${n.operator.label}: ${n.operator.heading}`}>
        {n.operator.paragraphs.map(p => <p key={p} style={{ ...body, marginBottom: '0.75rem' }}>{p}</p>)}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem' }}>
          <a href={links.team} style={ghost}>{t.teamCta}</a>
          <a href={links.book} style={cta}>{t.bookCta}</a>
        </div>
      </Section>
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
    <Page wide>
      <p style={eyebrow}>{t.eyebrow}</p>
      <h1 style={{ ...h1, marginTop: '0.5rem' }}>{t.title}</h1>
      <p style={lead}>{t.lead}</p>

      <div style={{ display: 'grid', gap: '1.5rem', marginTop: '2.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(18rem, 1fr))', alignItems: 'start' }}>
        <section style={card} aria-labelledby="contact-book">
          <h2 id="contact-book" style={{ ...h2, margin: '0 0 0.5rem' }}>{t.book.title}</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0 0 1.25rem' }}>{t.book.text}</p>
          <a href={links.book} style={cta}>{t.book.cta}</a>
        </section>

        <section style={card} aria-labelledby="contact-form">
          <h2 id="contact-form" style={{ ...h2, margin: '0 0 0.5rem' }}>{t.form.title}</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0 0 1.25rem' }}>{t.form.intro}</p>
          <ContactForm fields={t.form.fields} submitLabel={t.form.submit} subject={t.form.mailSubject} note={t.form.note} />
        </section>
      </div>

      <aside style={{ marginTop: '2rem' }} aria-label={t.email.title}>
        <h3 style={{ margin: '0 0 0.4rem', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{t.email.title}</h3>
        <p style={{ margin: 0 }}>
          <a href={`mailto:${EMAIL}`} style={{ color: 'var(--text-accent)' }}>{EMAIL}</a>
        </p>
        <ul style={{ listStyle: 'none', padding: 0, margin: '0.75rem 0 0', display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
          {t.channels.map(c => (
            <li key={c.label}>
              <a href={c.href} target="_blank" rel="noopener" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}>{c.label}</a>
            </li>
          ))}
        </ul>
      </aside>

      <section style={{ marginTop: '3.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }} aria-labelledby="contact-expect">
        <p style={eyebrow}>{t.expect.label}</p>
        <h2 id="contact-expect" style={{ ...h2, margin: '0.5rem 0 1.25rem' }}>{t.expect.title}</h2>
        <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))' }}>
          {t.expect.steps.map((st, i) => (
            <li key={st.title} style={card}>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-accent)', fontSize: 'var(--text-sm)' }}>{String(i + 1).padStart(2, '0')}</span>
              <h3 style={{ margin: '0.25rem 0 0.4rem', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{st.title}</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.5 }}>{st.text}</p>
            </li>
          ))}
        </ol>
      </section>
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

export function IntentPage({ locale }: { locale: Locale }) {
  const t = getIntent(locale)
  const links = aboutMenuLinks(locale)
  const muted: CSSProperties = { color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }
  return (
    <Page wide>
      <p style={eyebrow}>{t.eyebrow}</p>
      <h1 style={{ ...h1, marginTop: '0.5rem' }}>{t.title}</h1>
      <p style={lead}>{t.lead}</p>
      <p style={{ ...muted, fontSize: 'var(--text-sm)', marginTop: '1rem' }}>{t.status}</p>

      {t.sections.map(sec => (
        <Section key={sec.id} title={sec.title}>
          {sec.intro && <p style={{ ...muted, marginBottom: '1rem', color: 'var(--text-primary)' }}>{sec.intro}</p>}
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem' }}>
            {sec.items.map((it, i) => (
              <li key={it.title ?? i} style={card}>
                {it.title && <h3 style={{ margin: '0 0 0.35rem', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{it.title}</h3>}
                <p style={{ ...muted, fontSize: 'var(--text-sm)' }}>{it.text}</p>
              </li>
            ))}
          </ul>
          {sec.note && <p style={{ ...muted, fontSize: 'var(--text-sm)', marginTop: '0.75rem', borderLeft: '2px solid var(--text-accent)', paddingLeft: '0.75rem' }}>{sec.note}</p>}
        </Section>
      ))}

      <p style={{ ...muted, fontSize: 'var(--text-xs)', marginTop: '3rem' }}>{t.source}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.5rem' }}>
        <a href={links.company[0].href} style={ghost}>{t.aboutCta}</a>
        <a href={links.book} style={cta}>{t.bookCta}</a>
      </div>
    </Page>
  )
}

export function ColabPage({ locale }: { locale: Locale }) {
  const t = getColab(locale)
  const published = new Set(manifestPosts(locale).map(post => postUrl(post.slug, locale)))
  const showLink = (href: string) =>
    (!href.startsWith(`${SITE.url}/blog/`) && !href.startsWith(`${SITE.url}/en/blog/`)) || published.has(href)
  const caseDetail: CSSProperties = { margin: '0.2rem 0 0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5 }
  return (
    <Page wide>
      <p style={eyebrow}>{t.eyebrow}</p>
      <h1 style={{ ...h1, marginTop: '0.5rem' }}>
        {t.titleLines.map(l => (
          <span key={l} style={{ display: 'block' }}>{l}</span>
        ))}
      </h1>
      <p style={lead}>
        {t.subtitleLead}
        <strong style={{ color: 'var(--text-primary)' }}>{t.subtitleBold}</strong>
        {t.subtitleTail}
      </p>
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', margin: '1.75rem 0 0' }}>
        <a href={t.contact.mailto} style={cta}>{t.ctaPrimary}</a>
        <a href={t.ctaSecondary.href} style={ghost}>{t.ctaSecondary.label}</a>
      </p>

      <Section title={t.situations.heading}>
        <ul style={{ ...caseDetail, margin: 0, paddingInlineStart: '1.25rem', display: 'grid', gap: '0.5rem' }}>
          {t.situations.items.map(item => <li key={item}>{item}</li>)}
        </ul>
      </Section>

      <section style={{ marginTop: '3.5rem' }} aria-labelledby="colab-services">
        <p style={eyebrow}>{t.servicesLabel}</p>
        <h2 id="colab-services" style={{ ...h2, margin: '0.5rem 0 1.25rem' }}>{t.servicesHeading}</h2>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 18rem), 1fr))' }}>
          {t.services.map(s => (
            <li key={s.label} style={card}>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-accent)', fontSize: 'var(--text-sm)' }}>{s.label}</span>
              <h3 style={{ margin: '0.25rem 0 0.5rem', fontSize: 'var(--text-lg)', color: 'var(--text-primary)' }}>{s.title}</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.5 }}>{s.body}</p>
              <p style={{ margin: '0.75rem 0 0', color: 'var(--text-primary)', fontSize: 'var(--text-sm)' }}>{s.deliverable}</p>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{s.duration}</p>
              {s.href && s.hrefLabel && showLink(s.href) ? (
                <p style={{ margin: '0.75rem 0 0' }}>
                  <a href={s.href} style={{ color: 'var(--text-accent)', fontSize: 'var(--text-sm)' }}>{s.hrefLabel}</a>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <Section title={t.cases.heading}>
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 18rem), 1fr))' }}>
          {t.cases.items.map(item => (
            <article key={item.title} style={card}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: 'var(--text-lg)' }}>{item.title}</h3>
              <dl style={{ margin: 0 }}>
                <dt><strong>{t.cases.labels.problem}</strong></dt>
                <dd style={caseDetail}>{item.problem}</dd>
                <dt><strong>{t.cases.labels.work}</strong></dt>
                <dd style={caseDetail}>{item.work}</dd>
                <dt><strong>{t.cases.labels.evidence}</strong></dt>
                <dd style={caseDetail}>{item.evidence}</dd>
              </dl>
              <a href={item.href} style={{ color: 'var(--text-accent)' }}>{item.linkLabel}</a>
            </article>
          ))}
        </div>
      </Section>

      <section style={{ marginTop: '3.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }} aria-labelledby="colab-process">
        <p style={eyebrow}>{t.processLabel}</p>
        <h2 id="colab-process" style={{ ...h2, margin: '0.5rem 0 1.25rem' }}>{t.processHeading}</h2>
        <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))' }}>
          {t.process.map(([n, text]) => (
            <li key={n} style={card}>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-accent)', fontSize: 'var(--text-sm)' }}>{n}</span>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--text-primary)', fontSize: 'var(--text-sm)', lineHeight: 1.5 }}>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section style={{ marginTop: '3.5rem', ...card }} aria-labelledby="colab-contact">
        <h2 id="colab-contact" style={{ ...h2, margin: '0 0 0.5rem' }}>{t.contact.heading}</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0 0 1.25rem' }}>{t.contact.body}</p>
        <a href={t.contact.mailto} style={cta}>{t.contact.cta}</a>
      </section>
    </Page>
  )
}
