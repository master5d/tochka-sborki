// blog/scripts/foundry-record.mjs — record new blog posts as distributions in Logos Foundry.
// Run daily from the lab (logos-foundry/scripts/record-blog.mjs); GitHub cannot reach Logos Foundry on the lab node.
//   node blog/scripts/foundry-record.mjs <slug>...        (env LOGOS_BASE, LOGOS_INGEST_TOKEN)
//   node blog/scripts/foundry-record.mjs --dry <slug>...  (plan only, no network)
//   node blog/scripts/foundry-record.mjs --all [--dry]   (home task: every Foundry post that is live on the site)
// --all replaces the CI step once Logos Foundry lives on the lab's own node, which GitHub cannot reach.
//
// The Foundry piece id and the public URL come from the post record in lib/posts.ts
// (`foundryPiece`, `firstUrl`: the address at first publication, so the language swap of
// 2027-01-01 does not record every old post twice), never derived from the slug: the blog slug and the Foundry
// slug may differ (piece #297: Foundry slug is length-truncated with a trailing dash).
// Foundry's POST /api/distributions is idempotent on (piece, channel, url), so a re-run
// returns the existing row instead of creating a duplicate.
import { pathToFileURL, fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

/** Pure: decide what to record for each slug. */
export function planRecords(slugs, posts, postUrl) {
  return slugs.map((slug) => {
    const post = posts.find((p) => p.slug === slug)
    if (!post) return { slug, action: 'skip', reason: 'no post record in lib/posts.ts' }
    if (!Number.isInteger(post.foundryPiece))
      return { slug, action: 'skip', reason: 'post has no foundryPiece — not born in Logos Foundry, nothing to record' }
    return { slug, action: 'record', pieceId: post.foundryPiece, url: postUrl(post, 'ru') }
  })
}

/** Foundry posts already on the site. The home task may run between a push and its deploy, so the page itself is asked. */
export async function homeSlugs(posts, postUrl, isLive) {
  const slugs = []
  for (const post of posts) {
    if (post.draft || !Number.isInteger(post.foundryPiece)) continue
    if (await isLive(postUrl(post, 'ru'))) slugs.push(post.slug)
  }
  return slugs
}

/** 404 = not deployed yet; any other failure is an error, not «nothing to record». */
async function isLive(url) {
  const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(20000) })
  if (res.status !== 404 && !res.ok) throw new Error(`cannot check ${url}: HTTP ${res.status}`)
  return res.ok
}

async function record(base, token, item) {
  const res = await fetch(`${base}/api/distributions`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ pieceId: item.pieceId, channel: 'blog', url: item.url, status: 'published' }),
    signal: AbortSignal.timeout(20000),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`distribution write failed for ${item.slug}: HTTP ${res.status} ${body.error ?? ''}`.trim())
  return body
}

async function main() {
  const args = process.argv.slice(2)
  const dry = args.includes('--dry')
  const all = args.includes('--all')
  const named = args.filter((a) => a !== '--dry' && a !== '--all')
  const here = dirname(fileURLToPath(import.meta.url))
  const { posts, firstUrl } = await import(pathToFileURL(join(here, '..', 'lib', 'posts.ts')).href)
  const slugs = all ? await homeSlugs(posts, firstUrl, isLive) : named
  const plan = planRecords(slugs, posts, firstUrl)
  const base = process.env.LOGOS_BASE
  const token = process.env.LOGOS_INGEST_TOKEN
  if (!dry && plan.some((p) => p.action === 'record') && !base) {
    console.error('LOGOS_BASE is not configured')
    process.exit(1)
  }
  if (!dry && plan.some((p) => p.action === 'record') && !token) {
    console.error('LOGOS_INGEST_TOKEN is not configured')
    process.exit(1)
  }
  for (const item of plan) {
    if (item.action === 'skip') {
      // GitHub annotation: visible in the run summary, does not fail the deploy.
      console.log(`::warning::Foundry record skipped for ${item.slug}: ${item.reason}`)
      continue
    }
    if (dry) {
      console.log(`[dry] would record piece ${item.pieceId} → blog ${item.url}`)
      continue
    }
    const row = await record(base, token, item)
    console.log(row.existing
      ? `Foundry distribution already recorded: #${row.id} (piece ${item.pieceId}, blog)`
      : `Foundry distribution recorded: #${row.id} (piece ${item.pieceId}, blog)`)
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
}
