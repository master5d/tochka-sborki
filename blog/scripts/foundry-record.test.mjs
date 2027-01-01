import { describe, it, expect } from 'vitest'
import { homeSlugs, planRecords } from './foundry-record.mjs'
import { posts, firstUrl } from '../lib/posts'

describe('homeSlugs', () => {
  it('takes Foundry posts that are on the site; drafts and posts not live yet wait for the next run', async () => {
    const source = [
      { slug: 'live', foundryPiece: 1 },
      { slug: 'later', foundryPiece: 2 },
      { slug: 'draft', foundryPiece: 3, draft: true },
      { slug: 'own' },
    ]
    const asked = []
    const isLive = async (url) => { asked.push(url); return url.endsWith('/live/') }
    expect(await homeSlugs(source, (p) => `https://x/${p.slug}/`, isLive)).toEqual(['live'])
    expect(asked).toEqual(['https://x/live/', 'https://x/later/'])
  })
})

describe('planRecords', () => {
  const fixture = [
    { slug: 'from-foundry', foundryPiece: 297 },
    { slug: 'not-from-foundry' },
  ]
  const url = (p) => `https://mamaev.coach/blog/${p.slug}/`

  it('piece id and url come from the post record, not from the slug', () => {
    expect(planRecords(['from-foundry'], fixture, url)).toEqual([
      { slug: 'from-foundry', action: 'record', pieceId: 297, url: 'https://mamaev.coach/blog/from-foundry/' },
    ])
  })

  it('post without foundryPiece or unknown slug is skipped with a reason, not a failure', () => {
    const plan = planRecords(['not-from-foundry', 'ghost'], fixture, url)
    expect(plan.map((p) => p.action)).toEqual(['skip', 'skip'])
    expect(plan.every((p) => p.reason)).toBe(true)
  })

  it('real registry: the Jev chronicle maps to piece #297 at the url it was born with', () => {
    const slug = 'komitet-dlya-odnoy-modeli-kak-solo-laboratoriya-za-odin-den-reshala-puskat-li-v'
    expect(planRecords([slug], posts, firstUrl)).toEqual([
      { slug, action: 'record', pieceId: 297, url: `https://mamaev.coach/blog/${slug}/` },
    ])
  })
})
