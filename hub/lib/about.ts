// Content of the "About / Team / Contact / Book" surface of mamaev.coach.
// Bilingual config like lib/neolab.ts — hub has no MDX. Honesty rule of the site:
// only facts the owner already publishes (bio, founder text, socials); nothing
// invented. DRAFT copy is marked so the owner can review it.
import { dictionaries, type Locale } from './dictionaries'
import { SITE } from './site'
import { aboutMenu, aboutMenuLinks, type AboutMenuStrings } from './about-menu'

export { aboutMenuLinks }

export const BOOKING = {
  /** Google appointment-schedule embed form (the short link answers X-Frame-Options: SAMEORIGIN and cannot be framed). */
  embedUrl:
    'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3auy4qiUriHFUPy-crroTsoEfs7-upfogZSO-2DovlB7KtQa6_1NItJSiFtYsbvC5Wwh5mjQ2T?gv=true',
  /** Public short link: opens the same schedule in a new tab (fallback button). */
  shortUrl: 'https://calendar.app.google/Wsfi92wSAxNBsfccA',
} as const

export type BookingEmbedState = { kind: 'embed'; url: string } | { kind: 'fallback' }

/** Only an https Google Calendar URL may be framed; anything else (empty, foreign host, http) falls back to the link. */
export function bookingEmbedState(url: string): BookingEmbedState {
  try {
    const u = new URL(url)
    if (u.protocol === 'https:' && u.hostname === 'calendar.google.com') return { kind: 'embed', url }
  } catch {
    /* not a URL */
  }
  return { kind: 'fallback' }
}

export const TELEGRAM_URL = 'https://t.me/ku_shaman'
const EMAIL = 'sasha@mamaev.coach'

export interface AboutContent {
  menu: AboutMenuStrings
  aboutPage: { eyebrow: string; title: string; lead: string; paragraphs: string[]; teamCta: string; bookCta: string }
  teamPage: { eyebrow: string; title: string; name: string; role: string; paragraphs: string[]; bookCta: string; contactCta: string }
  contactPage: {
    eyebrow: string
    title: string
    lead: string
    channels: { label: string; href: string; hint: string }[]
    bookCta: string
  }
  bookPage: {
    eyebrow: string
    title: string
    lead: string
    cta: string
    facts: { value: string; label: string }[]
    expect: { title: string; items: string[] }
    testimonials: { title: string; placeholder: string }
    schedule: { title: string; note: string; open: string; fallbackTitle: string; fallbackText: string; iframeTitle: string }
    host: { title: string; text: string; link: string }
    bottom: { title: string; contact: string }
  }
}

const CONTENT: Record<Locale, AboutContent> = {
  ru: {
    menu: aboutMenu('ru'),
    aboutPage: {
      eyebrow: 'О нас',
      title: 'mamaev.coach',
      lead: dictionaries.ru.bio,
      paragraphs: [
        'Здесь собраны курс по vibe-кодингу «Точка Сборки», агентский инжиниринг для команд, блог и живые события.',
        'Принцип один: AI усиливает ваш голос, а не заменяет его. Суверенность и агентность — не лозунги, а способ строить инструменты.',
      ],
      teamCta: 'Познакомиться с командой →',
      bookCta: 'Забронировать звонок',
    },
    teamPage: {
      eyebrow: 'Команда',
      title: SITE.name,
      name: SITE.name,
      role: 'AI Solution Architect, vibe coder, коуч',
      paragraphs: dictionaries.ru.founder.paragraphs,
      bookCta: 'Забронировать звонок',
      contactCta: 'Контакты',
    },
    contactPage: {
      eyebrow: 'Контакты',
      title: 'Как со мной связаться',
      lead: 'Быстрее всего — Telegram. Для писем — почта. Для знакомства и обсуждения задачи — бесплатный звонок на 30 минут.',
      channels: [
        { label: 'Telegram', href: TELEGRAM_URL, hint: 'быстрый вопрос, обсудить пост' },
        { label: 'Email', href: `mailto:${EMAIL}`, hint: EMAIL },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sashamamaev/', hint: 'профессиональный контакт' },
        { label: 'GitHub', href: 'https://github.com/master5d', hint: 'код и open source' },
      ],
      bookCta: 'Забронировать звонок',
    },
    bookPage: {
      eyebrow: 'Знакомство',
      title: 'Забронируйте бесплатный звонок',
      lead: '30 минут в Google Meet: расскажете о задаче — разберём, где в ней может помочь AI и с чего начать.',
      cta: 'Выбрать время',
      facts: [
        { value: '30 мин', label: 'длительность' },
        { value: 'Бесплатно', label: 'без оплаты' },
        { value: 'Meet', label: 'видеозвонок' },
      ],
      expect: {
        title: 'Чего ожидать',
        items: [
          'Вы коротко описываете задачу и то, что хотите получить.',
          'Мы смотрим, где в ней может помочь AI, а где не нужен.',
          'Честно говорю, подхожу ли я для этой задачи, и что сделал бы первым шагом.',
        ],
      },
      testimonials: { title: 'Отзывы', placeholder: 'Отзывы появятся здесь скоро.' },
      schedule: {
        title: 'Выберите время',
        note: 'Время показывается в вашем часовом поясе. После записи придёт приглашение со ссылкой на Google Meet.',
        open: 'Открыть календарь в новой вкладке',
        fallbackTitle: 'Запись скоро откроется',
        fallbackText: 'Пока календарь не подключён, напишите в Telegram — договоримся о времени.',
        iframeTitle: 'Запись на звонок — Google Календарь',
      },
      host: { title: 'С кем вы говорите', text: 'Александр Мамаев — AI Solution Architect, vibe coder, коуч. Строю agent-системы и учу делать то же самое.', link: 'Подробнее о команде →' },
      bottom: { title: 'Не готовы к звонку?', contact: 'Напишите в Telegram или на почту' },
    },
  },
  en: {
    menu: aboutMenu('en'),
    aboutPage: {
      eyebrow: 'About',
      title: 'mamaev.coach',
      lead: dictionaries.en.bio,
      paragraphs: [
        'The “Assembly Point” vibe-coding course, agent engineering for teams, the blog and live events all live here.',
        'One principle: AI amplifies your voice, it does not replace it. Sovereignty and agency are not slogans, they are how the tools get built.',
      ],
      teamCta: 'Meet the team →',
      bookCta: 'Book a call',
    },
    teamPage: {
      eyebrow: 'Team',
      title: SITE.nameEn,
      name: SITE.nameEn,
      role: 'AI Solution Architect, vibe coder, coach',
      paragraphs: dictionaries.en.founder.paragraphs,
      bookCta: 'Book a call',
      contactCta: 'Contact',
    },
    contactPage: {
      eyebrow: 'Contact',
      title: 'How to reach me',
      lead: 'Telegram is fastest. Email for longer notes. For a first conversation about your task, book a free 30-minute call.',
      channels: [
        { label: 'Telegram', href: TELEGRAM_URL, hint: 'a quick question, discuss a post' },
        { label: 'Email', href: `mailto:${EMAIL}`, hint: EMAIL },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sashamamaev/', hint: 'professional contact' },
        { label: 'GitHub', href: 'https://github.com/master5d', hint: 'code and open source' },
      ],
      bookCta: 'Book a call',
    },
    bookPage: {
      eyebrow: 'Intro call',
      title: 'Book a free call',
      lead: '30 minutes on Google Meet: tell me about your task — we look at where AI can help and where to start.',
      cta: 'Pick a time',
      facts: [
        { value: '30 min', label: 'duration' },
        { value: 'Free', label: 'no cost' },
        { value: 'Meet', label: 'video call' },
      ],
      expect: {
        title: 'What to expect',
        items: [
          'You briefly describe your task and what you want to get out of it.',
          'We look at where AI can help and where it is not needed.',
          'I tell you honestly whether I am a fit for it and what I would do first.',
        ],
      },
      testimonials: { title: 'Testimonials', placeholder: 'Testimonials will appear here soon.' },
      schedule: {
        title: 'Pick a time',
        note: 'Times are shown in your time zone. After booking you get an invite with a Google Meet link.',
        open: 'Open the calendar in a new tab',
        fallbackTitle: 'Booking opens soon',
        fallbackText: 'Until the calendar is connected, message me on Telegram and we will find a time.',
        iframeTitle: 'Book a call — Google Calendar',
      },
      host: { title: 'Who you will talk to', text: 'Alexander Mamaev — AI Solution Architect, vibe coder, coach. I build agent systems and teach others to do the same.', link: 'More about the team →' },
      bottom: { title: 'Not ready for a call?', contact: 'Message me on Telegram or by email' },
    },
  },
}

export function getAbout(locale: Locale): AboutContent {
  return CONTENT[locale]
}

export type PageKey = 'about' | 'team' | 'contact' | 'book'

const PATHS: Record<PageKey, string> = { about: '/about/', team: '/about/team/', contact: '/contact/', book: '/book/' }

const META: Record<PageKey, Record<Locale, { title: string; description: string }>> = {
  about: {
    ru: { title: 'О нас — mamaev.coach', description: 'Курс по vibe-кодингу, агентский инжиниринг, блог и события. AI усиливает ваш голос, а не заменяет его.' },
    en: { title: 'About — mamaev.coach', description: 'A vibe-coding course, agent engineering, a blog and live events. AI amplifies your voice, it does not replace it.' },
  },
  team: {
    ru: { title: 'Команда — Александр Мамаев', description: 'AI Solution Architect, vibe coder, коуч. Строю agent-системы и учу делать то же самое.' },
    en: { title: 'Team — Alexander Mamaev', description: 'AI Solution Architect, vibe coder, coach. I build agent systems and teach others to do the same.' },
  },
  contact: {
    ru: { title: 'Контакты — mamaev.coach', description: 'Telegram, почта, LinkedIn, GitHub и бесплатный звонок на 30 минут.' },
    en: { title: 'Contact — mamaev.coach', description: 'Telegram, email, LinkedIn, GitHub and a free 30-minute call.' },
  },
  book: {
    ru: { title: 'Забронировать звонок — mamaev.coach', description: 'Бесплатный звонок на 30 минут в Google Meet: разберём задачу и где в ней может помочь AI.' },
    en: { title: 'Book a call — mamaev.coach', description: 'A free 30-minute Google Meet call: we look at your task and where AI can help.' },
  },
}

/** Next `metadata` for an info page: title, description, canonical and RU/EN alternates. */
export function pageMeta(locale: Locale, key: PageKey) {
  const url = (l: Locale) => `${SITE.url}${l === 'en' ? '/en' : ''}${PATHS[key]}`
  return {
    title: META[key][locale].title,
    description: META[key][locale].description,
    alternates: { canonical: url(locale), languages: { 'ru-RU': url('ru'), 'en-US': url('en'), 'x-default': url('ru') } },
  }
}

/** Public paths (RU) of the info pages, for the sitemap. */
export const INFO_PATHS: string[] = Object.values(PATHS)

/** Sitemap rows for the info pages (RU url + EN alternate). */
export function infoSitemapEntries(lastModified: string) {
  return INFO_PATHS.map(p => ({
    url: `${SITE.url}${p}`,
    lastModified,
    alternates: { languages: { en: `${SITE.url}/en${p}` } },
  }))
}
