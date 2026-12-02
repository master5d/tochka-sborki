// blog/lib/blog-shell.ts
// Чистая логика оболочки блога (фильтр тем, «Latest», оглавление, «По теме»). Без DOM — тестируется vitest.
import { CATEGORIES, localizedPost, stripOrigin, type Category, type Locale, type Post } from './posts'

export type Topic = Category | 'all'

/** Значение из ?topic= → тема; неизвестное и пустое — «Все». */
export function parseTopic(raw: string | null | undefined): Topic {
  return (CATEGORIES as readonly string[]).includes(raw ?? '') ? (raw as Category) : 'all'
}

type Categorised = { category?: Category }

/** Тема из URL, но только если в этой локали у неё есть посты (иначе «Все»: пустая выдача без pill сбивает). */
export function resolveTopic(raw: string | null | undefined, available: Category[]): Topic {
  const t = parseTopic(raw)
  return t === 'all' || available.includes(t) ? t : 'all'
}

export function filterByTopic<T extends Categorised>(posts: T[], topic: Topic): T[] {
  return topic === 'all' ? posts : posts.filter(p => p.category === topic)
}

/** Первый пост — «Latest», остальные — сетка. Вход уже отсортирован по дате (getAllPosts). */
export function splitLatest<T>(posts: T[]): { latest: T | null; rest: T[] } {
  return { latest: posts[0] ?? null, rest: posts.slice(1) }
}

/** Темы, у которых есть хотя бы один пост, в порядке CATEGORIES. */
export function availableTopics(posts: Categorised[]): Category[] {
  return CATEGORIES.filter(c => posts.some(p => p.category === c))
}

export type TocItem = { id: string; text: string }

function slugify(text: string): string {
  const s = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
  return s || 'section'
}

/**
 * Заголовки h2 → пункты оглавления с уникальными id (повторы получают -2, -3).
 * `taken` — id, уже стоящие в документе: сгенерированный id их не повторяет.
 */
export function buildToc(headings: string[], taken: ReadonlySet<string> = new Set()): TocItem[] {
  const seen = new Map<string, number>()
  const used = new Set<string>()
  const out: TocItem[] = []
  for (const raw of headings) {
    const text = raw.trim()
    if (!text) continue
    const base = slugify(text)
    let n = (seen.get(base) ?? 0) + 1
    let id = n === 1 ? base : `${base}-${n}`
    while (taken.has(id) || used.has(id)) {
      n += 1
      id = `${base}-${n}`
    }
    seen.set(base, n)
    used.add(id)
    out.push({ id, text })
  }
  return out
}

/** «По теме»: сначала явные related, затем свежие посты той же темы; без самого поста и дублей. */
export function relatedCards(post: Post, all: Post[], limit = 3): Post[] {
  const bySlug = new Map(all.map(p => [p.slug, p]))
  const picked: Post[] = []
  const take = (p: Post | undefined) => {
    if (p && p.slug !== post.slug && !picked.includes(p)) picked.push(p)
  }
  for (const slug of post.related) take(bySlug.get(slug))
  if (post.category) {
    const same = all.filter(p => p.category === post.category).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    for (const p of same) take(p)
  }
  return picked.slice(0, limit)
}

/** Плоские сериализуемые данные карточки: граница server → client (индекс, «По теме»). */
export type CardData = {
  slug: string
  href: string
  title: string
  description: string
  readingTime: string
  formattedDate: string
  category?: Category
  cover?: string
}

export function toCardData(post: Post, locale: Locale): CardData {
  const r = localizedPost(post, locale)
  return {
    slug: post.slug,
    href: stripOrigin(r.url),
    title: r.title,
    description: r.description,
    readingTime: r.readingTime,
    formattedDate: r.formattedDate,
    category: r.category,
    cover: r.cover,
  }
}

/** Активный раздел содержания: последний заголовок, чей верх не ниже offset. Нет такого — null. */
export function activeSectionId(tops: { id: string; top: number }[], offset: number): string | null {
  let active: string | null = null
  for (const t of tops) if (t.top <= offset) active = t.id
  return active
}

/** schema.org FAQPage из пар вопрос-ответ; пусто — null (JSON-LD не выводится). */
export function buildFaqJsonLd(faq: { q: string; a: string }[]): Record<string, unknown> | null {
  if (faq.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(i => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  }
}
