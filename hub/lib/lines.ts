// The home page of the author: six interests as six lines, everything made or planned as
// stations on them. A station on several lines is an interchange.
// Essays come from the blog manifest and events from lib/events.ts, so a new post or event
// appears with no edit here. Projects and collections are added below by hand.
// Public facts only: no employer name, no private repository, nothing about health.
import type { Locale } from './dictionaries'
import { listEvents } from './events'
import type { Line, LineId, Station } from './line-ids'
import { localeBase } from './locale-path'
import { manifestPosts, type ManifestPost } from './site'

export interface LinesCopy {
  seo: { title: string; description: string }
  name: string
  intro: [string, string]
  lines: Line[]
  kinds: Record<'event' | 'essay' | 'tool' | 'app' | 'collection' | 'course' | 'job', string>
  next: string
  now: string
  map: string
  show: string
  allEssays: string
  end: { title: string; book: string }
}

const COPY: Record<Locale, LinesCopy> = {
  en: {
    seo: {
      title: 'Alexander Mamaev',
      description: 'Autonomous vehicles, coaching, an open school, voice, AI agents and shelves of collected things: everything I work on, on one map.',
    },
    name: 'Alexander Mamaev',
    intro: [
      'I deliberately left the teacher-dependency model. Not because the path was bad, but because a strong teacher raises another teacher, not a follower.',
      'The same principle now lives in the tools I build: AI amplifies your voice, it doesn’t replace it.',
    ],
    lines: [
      { id: 'road', name: 'Road', text: 'I work in the driver’s seat of autonomous vehicles. Before that, more than a decade of professional passenger driving.' },
      { id: 'practice', name: 'Practice', text: 'Thirteen years as a coach. I used to teach Kundalini yoga, and I left the model where a student depends on the teacher.' },
      { id: 'school', name: 'School', text: 'Tochka Sborki: an open, free course on building with AI, for people who never called themselves technical.' },
      { id: 'voice', name: 'Voice', text: 'Dictation that follows Russian and English in one sentence, and live transcripts for client sessions. Speech is recognised on your own machine.' },
      { id: 'agents', name: 'Agents', text: 'Rooms where people and their AI agents build together, and a lab where agents work under rules I wrote.' },
      { id: 'shelves', name: 'Shelves', text: 'A library, a hand-sorted collection for designers and artists, and the question of how to teach taste to a machine.' },
    ],
    kinds: { event: 'Event', essay: 'Essay', tool: 'Tool', app: 'App', collection: 'Collection', course: 'Course', job: 'Day job' },
    next: 'Next',
    now: 'Now',
    map: 'Map of interests',
    show: 'Show only this line',
    allEssays: 'All essays',
    end: { title: 'Get on at any station', book: 'Book a free call' },
  },
  ru: {
    seo: {
      title: 'Александр Мамаев',
      description: 'Беспилотные автомобили, коучинг, открытая школа, голос, AI-агенты и полки собранного: всё, чем я занимаюсь, на одной карте.',
    },
    name: 'Александр Мамаев',
    intro: [
      'Я намеренно ушёл из модели зависимости от учителя. Не потому что путь был плохим, а потому что сильный учитель растит не последователя, а другого учителя.',
      'Тот же принцип теперь в инструментах, которые я строю: AI усиливает твой голос, а не заменяет.',
    ],
    lines: [
      { id: 'road', name: 'Дорога', text: 'Работаю за рулём беспилотных автомобилей. До этого больше десяти лет профессионально возил пассажиров.' },
      { id: 'practice', name: 'Практика', text: 'Тринадцать лет в коучинге. Раньше преподавал кундалини-йогу и ушёл из модели, где ученик зависит от учителя.' },
      { id: 'school', name: 'Школа', text: 'Точка Сборки: открытый бесплатный курс о том, как строить с AI, для тех, кто не считал себя технарём.' },
      { id: 'voice', name: 'Голос', text: 'Диктовка, которая понимает русский и английский в одной фразе, и живая расшифровка сессий с клиентом. Речь распознаётся на твоём компьютере.' },
      { id: 'agents', name: 'Агенты', text: 'Комнаты, где люди строят вместе со своими AI-агентами, и лаба, где агенты работают по моим правилам.' },
      { id: 'shelves', name: 'Полки', text: 'Библиотека, собранная руками коллекция для дизайнеров и художников и вопрос, как научить машину вкусу.' },
    ],
    kinds: { event: 'Событие', essay: 'Эссе', tool: 'Инструмент', app: 'Приложение', collection: 'Коллекция', course: 'Курс', job: 'Работа' },
    next: 'Скоро',
    now: 'Сейчас',
    map: 'Карта интересов',
    show: 'Показать только эту линию',
    allEssays: 'Все эссе',
    end: { title: 'Садись на любой станции', book: 'Бесплатный звонок' },
  },
}

export const getLines = (locale: Locale): LinesCopy => COPY[locale]

type Bi = Record<Locale, string>
interface Made { key: string; when: 'now' | string; lines: LineId[]; kind: keyof LinesCopy['kinds']; title: Bi | string; note: Bi; href?: string | Bi }

/** `when` is the month the thing became public. */
export const MADE: readonly Made[] = [
  { key: 'av', when: 'now', lines: ['road'], kind: 'job', title: { en: 'Autonomous vehicle operations', ru: 'Работа с беспилотными автомобилями' }, note: { en: 'Rotating shifts. The work itself is confidential.', ru: 'Сменный график. Сама работа конфиденциальна.' } },
  { key: 'pitch', when: 'now', lines: ['agents'], kind: 'app', title: 'pitch', note: { en: 'Rooms for people and their agents: invite tickets, consent first, signed receipts.', ru: 'Комнаты для людей и их агентов: вход по приглашению, сначала согласие, подписанные квитанции.' }, href: 'https://ptch.dev' },
  { key: 'mindmap', when: '2026-12', lines: ['agents', 'shelves'], kind: 'tool', title: 'MindMap', note: { en: 'A visual editor and project boards that live on your own computer.', ru: 'Визуальный редактор и доски проектов, которые живут на твоём компьютере.' }, href: 'https://master5d.github.io/sovern-mindmap/' },
  { key: 'melori', when: '2026-12', lines: ['practice', 'voice'], kind: 'app', title: 'Melori', note: { en: 'A copilot for one-to-one sessions: live transcript on your device, recorded consent, client notes.', ru: 'Помощник на сессиях один на один: расшифровка на твоём устройстве, записанное согласие, заметки по клиенту.' }, href: 'https://github.com/master5d/melori' },
  { key: 'videofab', when: '2026-12', lines: ['voice'], kind: 'tool', title: 'videofab', note: { en: 'Turns long recordings into short vertical clips.', ru: 'Превращает длинные записи в короткие вертикальные ролики.' }, href: 'https://github.com/master5d/videofab' },
  { key: 'inspo', when: '2026-10', lines: ['shelves'], kind: 'collection', title: 'inspo', note: { en: '428 links for designers, artists and makers, gathered over years of bookmarking.', ru: '428 ссылок для дизайнеров, художников и мастеров, собранных за годы закладок.' }, href: 'https://github.com/master5d/inspo' },
  { key: 'library', when: '2026-09', lines: ['shelves'], kind: 'collection', title: { en: 'The library', ru: 'Библиотека' }, note: { en: 'Shelves, formats and a wishlist.', ru: 'Полки, форматы и список желаний.' }, href: 'https://master5d.github.io/library-site/' },
  { key: 'viberuler', when: '2026-07', lines: ['agents'], kind: 'tool', title: 'viberuler', note: { en: 'A ruler for people who build with AI. The whole lab now lives there.', ru: 'Линейка для тех, кто строит с AI. Там же теперь живёт вся лаба.' }, href: 'https://viberuler.dev/' },
  { key: 'course', when: '2026-05', lines: ['practice', 'school'], kind: 'course', title: { en: 'Tochka Sborki', ru: 'Точка Сборки' }, note: { en: 'The course itself: open, free, at your own pace.', ru: 'Сам курс: открытый, бесплатный, в своём темпе.' }, href: { en: 'https://ai.synergify.com/en/', ru: 'https://ai.synergify.com/' } },
  { key: 'design-skills', when: '2026-03', lines: ['agents', 'shelves'], kind: 'tool', title: 'claude-design-skills', note: { en: 'Design skills for an AI agent: interfaces, type and motion.', ru: 'Навыки дизайна для AI-агента: интерфейсы, шрифт и движение.' }, href: 'https://github.com/master5d/claude-design-skills' },
]

/** Lines of an event, by slug. Every event must be here: a test checks it. */
export const EVENT_LINES: Record<string, LineId[]> = {
  'ai-for-healers': ['practice', 'school', 'agents'],
  'retreat-inner-evolution': ['practice', 'school'],
}

const CATEGORY_LINES: Record<string, LineId[]> = {
  ai: ['school', 'agents'],
  agents: ['agents'],
  infra: ['agents'],
  practice: ['practice', 'school'],
  inner: ['practice', 'school'],
}

/** Essays whose subject says more than their blog category. */
const ESSAY_LINES: Record<string, LineId[]> = {
  echo: ['voice', 'agents'],
  'second-brain': ['agents', 'shelves'],
  'desops-hub': ['agents', 'shelves'],
  'diagram-canvas': ['agents', 'shelves'],
}

export const essayLines = (p: Pick<ManifestPost, 'slug' | 'category'>): LineId[] =>
  ESSAY_LINES[p.slug] ?? CATEGORY_LINES[p.category ?? ''] ?? ['school']

const ESSAYS_SHOWN = 8

const MONTHS: Record<Locale, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
}

const pick = (v: Bi | string, locale: Locale): string => (typeof v === 'string' ? v : v[locale])
const rank = (when: string): string => (when === 'next' ? '~2' : when === 'now' ? '~1' : when)

/** Pure: build and order the stations. `label` is empty when it repeats the row above. */
export function stationsFrom(
  locale: Locale,
  posts: ManifestPost[],
  events: { slug: string; title: string; locationLabel: string; whenLabel: string; ended?: boolean }[],
): Station[] {
  const t = COPY[locale]
  const base = localeBase(locale)
  const all: Omit<Station, 'label'>[] = [
    ...events.filter((e) => !e.ended).map((e) => ({
      key: `event-${e.slug}`, when: 'next', lines: EVENT_LINES[e.slug] ?? [], kind: t.kinds.event, title: e.title,
      note: `${e.locationLabel}. ${e.whenLabel}`, href: `${base}/events/${e.slug}/`,
    })),
    ...MADE.map((m) => ({
      key: m.key, when: m.when, lines: m.lines, kind: t.kinds[m.kind], title: pick(m.title, locale),
      note: m.note[locale], href: m.href === undefined ? undefined : pick(m.href, locale),
    })),
    ...posts.slice(0, ESSAYS_SHOWN).map((p) => ({
      key: `essay-${p.slug}`, when: p.date.slice(0, 7), lines: essayLines(p), kind: t.kinds.essay,
      title: locale === 'en' ? p.en!.title : p.title, href: `${base}/blog/${p.slug}/`,
    })),
  ]
  all.sort((a, b) => (rank(a.when) < rank(b.when) ? 1 : rank(a.when) > rank(b.when) ? -1 : 0))
  return all.map((s, i) => {
    const label = s.when === 'next' ? t.next : s.when === 'now' ? t.now : `${MONTHS[locale][Number(s.when.slice(5)) - 1]} ${s.when.slice(0, 4)}`
    return { ...s, label: i > 0 && all[i - 1].when === s.when ? '' : label }
  })
}

export const getStations = (locale: Locale): Station[] => stationsFrom(locale, manifestPosts(locale), listEvents(locale))
