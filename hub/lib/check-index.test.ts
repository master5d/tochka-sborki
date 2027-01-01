import { describe, expect, it } from 'vitest'
import { problems, sitemapUrls } from '../scripts/check-index.mjs'

describe('check-index', () => {
  const ok = { status: 200, header: null, dom: '<title>x</title><meta name="robots" content="index, follow">' }
  it('passes an open page', () => expect(problems(ok)).toEqual([]))
  it('catches a meta in any attribute order', () => {
    expect(problems({ ...ok, dom: '<meta content="noindex, nofollow" name="robots">' })).toHaveLength(1)
    expect(problems({ ...ok, dom: '<meta name="googlebot" content="none">' })).toHaveLength(1)
  })
  it('ignores the word in the page text', () => expect(problems({ ...ok, dom: '<p>noindex</p>' })).toEqual([]))
  it('catches the header and a bad status', () => {
    expect(problems({ ...ok, header: 'noindex', status: 404 })).toHaveLength(2)
  })
  it('always includes the home page, once', () => {
    expect(sitemapUrls('<loc>https://a.b/</loc><loc>https://a.b/c/</loc>', 'https://a.b')).toEqual(['https://a.b/', 'https://a.b/c/'])
  })
})
