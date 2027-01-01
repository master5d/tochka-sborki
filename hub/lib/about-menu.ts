// SHARED CHROME — identical copies live in hub/ and blog/. Keep in sync;
// see docs/superpowers/specs/2026-06-02-blog-split-design.md
// Strings and destinations of the header "About / О нас" mega-menu.
import { localeBase } from './locale-path'

export type MenuLocale = 'ru' | 'en'

export interface AboutMenuStrings {
  label: string
  team: { title: string; name: string; role: string; cta: string }
  company: { title: string; contact: string; care: string }
  book: { title: string; note: string; cta: string }
}

const MENU: Record<MenuLocale, AboutMenuStrings> = {
  ru: {
    label: 'Обо мне',
    team: { title: 'Автор', name: 'Александр Мамаев', role: 'AI Solution Architect · коуч', cta: 'Познакомиться →' },
    company: { title: 'Связь', contact: 'Контакты', care: 'Служба заботы' },
    book: { title: 'Забронировать', note: 'Бесплатно · 30 минут · Google Meet', cta: 'Выбрать время →' },
  },
  en: {
    label: 'About',
    team: { title: 'Author', name: 'Alexander Mamaev', role: 'AI Solution Architect · coach', cta: 'Get to know me →' },
    company: { title: 'Get in touch', contact: 'Contact', care: 'Care desk' },
    book: { title: 'Book a call', note: 'Free · 30 minutes · Google Meet', cta: 'Pick a time →' },
  },
}

export function aboutMenu(locale: MenuLocale): AboutMenuStrings {
  return MENU[locale]
}

/** Menu destinations per locale (RU lives under /ru/). */
export function aboutMenuLinks(locale: MenuLocale): {
  team: string
  company: { label: string; href: string }[]
  book: string
} {
  const base = localeBase(locale)
  const m = MENU[locale]
  return {
    team: `${base}/about/`,
    company: [
      { label: m.company.contact, href: `${base}/contact/` },
      { label: m.company.care, href: `${base}/care/` },
    ],
    book: `${base}/book/`,
  }
}
