// After a deploy: is any public page closed to search engines?
// Reads pages the way Google does, after their scripts ran: on 2026-12-31 the HTML of `/` was
// clean and the client put `noindex` back. Usage: node scripts/check-index.mjs https://mamaev.coach
// Pages: `/` plus the whole sitemap. Exit 0 clean, 1 a page is closed or broken, 2 could not check.
import { execFile } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const CLOSED = /\b(noindex|none)\b/i

export function robotsMeta(html) {
  return (html.match(/<meta\b[^>]*>/gi) ?? [])
    .filter((t) => /\bname=["']?(robots|googlebot)\b/i.test(t))
    .map((t) => t.match(/\bcontent=["']([^"']*)/i)?.[1] ?? '')
}

export function problems({ status, header, dom }) {
  const out = []
  if (status !== 200) out.push(`status ${status}`)
  if (CLOSED.test(header ?? '')) out.push(`X-Robots-Tag: ${header}`)
  for (const m of robotsMeta(dom)) if (CLOSED.test(m)) out.push(`robots meta: ${m}`)
  return out
}

export function sitemapUrls(xml, base) {
  const urls = [...xml.matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1])
  return [...new Set([`${base}/`, ...urls])]
}

const chrome = process.env.CHROME_BIN
  ?? (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'google-chrome')

function renderedDom(url, profile) {
  return new Promise((resolve, reject) => {
    execFile(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`,
      '--virtual-time-budget=8000', '--dump-dom', url], { timeout: 45_000, maxBuffer: 64 << 20 },
    (err, stdout) => (err ? reject(err) : resolve(stdout)))
  })
}

async function checkPage(url, profile) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) })
  await res.arrayBuffer()
  const dom = await renderedDom(url, profile)
  if (!/<title/i.test(dom)) throw new Error('Chrome returned an empty page')
  return problems({ status: res.status, header: res.headers.get('x-robots-tag'), dom })
}

async function main() {
  const base = (process.argv[2] ?? '').replace(/\/+$/, '')
  if (!/^https?:\/\//.test(base)) { console.error('usage: check-index.mjs <https://site>'); return 2 }
  const map = await fetch(`${base}/sitemap.xml`, { signal: AbortSignal.timeout(15_000) })
  if (!map.ok) { console.error(`could not check: sitemap.xml answers ${map.status}`); return 2 }
  const queue = sitemapUrls(await map.text(), base)
  const total = queue.length
  const closed = []; const unchecked = []
  await Promise.all(Array.from({ length: 6 }, async () => {
    const profile = mkdtempSync(join(tmpdir(), 'check-index-'))
    for (let url = queue.shift(); url; url = queue.shift()) {
      try {
        let bad
        try { bad = await checkPage(url, profile) } catch { bad = await checkPage(url, profile) }
        for (const b of bad) closed.push(`${url}: ${b}`)
      } catch (e) { unchecked.push(`${url}: ${String(e.message).split('\n')[0]}`) }
    }
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }) } catch { /* temp profile */ }
  }))
  for (const l of closed) console.error(`CLOSED ${l}`)
  for (const l of unchecked) console.error(`COULD NOT CHECK ${l}`)
  console.log(`check-index: ${total} pages, ${closed.length} problem(s), ${unchecked.length} not checked`)
  return closed.length ? 1 : unchecked.length ? 2 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main().catch((e) => { console.error(`could not check: ${e.message}`); return 2 })
}
