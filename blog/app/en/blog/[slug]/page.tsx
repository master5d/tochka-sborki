import { notFound } from 'next/navigation'
import { getGraphEntries, getPost, visible } from '@/lib/posts'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return getGraphEntries('en').map(({ slug }) => ({ slug }))
}

async function article({ params }: Props) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post || !visible(post, 'en')) notFound()
  return import(`../${slug}/post.tsx`)
}

export async function generateMetadata(props: Props) {
  return (await article(props)).metadata
}

export default async function Page(props: Props) {
  const { default: Article } = await article(props)
  return <Article />
}
