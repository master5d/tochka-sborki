// SHARED CHROME — identical copy lives in blog/lib/about-menu.ts. Keep in sync;
// see docs/superpowers/specs/2026-06-02-blog-split-design.md
// Strings and destinations of the header "About / О нас" mega-menu.
export type MenuLocale = 'ru' | 'en'

export interface AboutMenuStrings {
  label: string
  team: { title: string; name: string; role: string; cta: string }
  company: { title: string; about: string; contact: string }
  book: { title: string; note: string; cta: string }
}

const MENU: Record<MenuLocale, AboutMenuStrings> = {
  ru: {
    label: 'О нас',
    team: { title: 'Команда', name: 'Александр Мамаев', role: 'AI Solution Architect · коуч', cta: 'Познакомиться →' },
    company: { title: 'Компания', about: 'О нас', contact: 'Контакты' },
    book: { title: 'Забронировать', note: 'Бесплатно · 30 минут · Google Meet', cta: 'Выбрать время →' },
  },
  en: {
    label: 'About',
    team: { title: 'Team', name: 'Alexander Mamaev', role: 'AI Solution Architect · coach', cta: 'Get to know us →' },
    company: { title: 'Company', about: 'About us', contact: 'Contact' },
    book: { title: 'Book a call', note: 'Free · 30 minutes · Google Meet', cta: 'Pick a time →' },
  },
}

export function aboutMenu(locale: MenuLocale): AboutMenuStrings {
  return MENU[locale]
}

/** Menu destinations per locale (EN lives under /en/). */
export function aboutMenuLinks(locale: MenuLocale): {
  team: string
  company: { label: string; href: string }[]
  book: string
} {
  const base = locale === 'en' ? '/en' : ''
  const m = MENU[locale]
  return {
    team: `${base}/about/team/`,
    company: [
      { label: m.company.about, href: `${base}/about/` },
      { label: m.company.contact, href: `${base}/contact/` },
    ],
    book: `${base}/book/`,
  }
}
