// blog/lib/blog-strings.ts
// Подписи новой оболочки блога (индекс, пост). Живут отдельно от lib/dictionaries.ts:
// тот — SHARED CHROME (копия hub/), его не расходим с hub.
import type { Locale } from './dictionaries'
import type { Category } from './posts'

export type ShellStrings = {
  indexLead: string
  categories: Record<Category, string>
  allLabel: string
  latestLabel: string
  noTopicPosts: string
  topicFilterLabel: string
  keyTakeaways: string
  onThisPage: string
  discussLabel: string
  discussCta: string
  shownLabel: string
  faqLabel: string
  aiAssistedLabel: string
  authorPath: string
  aboutAuthor: { heading: string; name: string; line: string }
}

const STRINGS: Record<Locale, ShellStrings> = {
  ru: {
    indexLead: 'Тексты об AI, агентской инженерии и практике — раз в пару недель, по делу.',
    categories: { ai: 'ИИ', agents: 'Агенты', infra: 'Инфраструктура', practice: 'Практика', inner: 'Внутреннее' },
    allLabel: 'Все',
    latestLabel: 'Новое',
    noTopicPosts: 'Нет текстов в этой теме.',
    topicFilterLabel: 'Тема',
    keyTakeaways: 'Главное',
    onThisPage: 'На странице',
    discussLabel: 'Обсудить',
    discussCta: 'Написать в Telegram',
    shownLabel: 'Показано текстов:',
    faqLabel: 'Частые вопросы',
    aiAssistedLabel: 'Текст подготовлен с помощью ИИ',
    authorPath: '/about/team/',
    aboutAuthor: {
      heading: 'Об авторе',
      name: 'Александр Мамаев',
      line: 'Vibe coder, AI builder, коуч. Строю agent-системы и учу делать то же самое.',
    },
  },
  en: {
    indexLead: 'Essays on AI, agent engineering and practice — every couple of weeks, to the point.',
    categories: { ai: 'AI', agents: 'Agents', infra: 'Infrastructure', practice: 'Practice', inner: 'Inner work' },
    allLabel: 'All',
    latestLabel: 'Latest',
    noTopicPosts: 'No posts in this topic yet.',
    topicFilterLabel: 'Topic',
    keyTakeaways: 'Key takeaways',
    onThisPage: 'On this page',
    discussLabel: 'Discuss',
    discussCta: 'Message on Telegram',
    shownLabel: 'Posts shown:',
    faqLabel: 'FAQ',
    aiAssistedLabel: 'This text was prepared with the help of AI',
    authorPath: '/en/about/team/',
    aboutAuthor: {
      heading: 'About the author',
      name: 'Alexander Mamaev',
      line: 'Vibe coder, AI builder, coach. I build agent systems and teach others to do the same.',
    },
  },
}

export function getShellStrings(locale: Locale): ShellStrings {
  return STRINGS[locale]
}
