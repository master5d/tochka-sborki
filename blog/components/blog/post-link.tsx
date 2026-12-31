import type { ReactNode } from 'react'
import { getPost, postUrl, stripOrigin, visible, type Locale } from '../../lib/posts'

/** Preserve the author's sentence even if the article it cites isn't public. */
export function PostLink({ slug, locale, children }: { slug: string; locale: Locale; children: ReactNode }) {
  const post = getPost(slug)
  if (!post || !visible(post, locale)) return children
  return <a href={stripOrigin(postUrl(slug, locale))}>{children}</a>
}
