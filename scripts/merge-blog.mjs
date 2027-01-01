// scripts/merge-blog.mjs
// Model B: fold the standalone blog export into the hub export so the site is
// served as one origin — blog at /blog/* and /ru/blog/*. Blog assets live under
// /blog/_next (matches blog next.config assetPrefix), never colliding with hub's
// /_next. Run from the repo root AFTER both apps build, BEFORE wrangler deploy.
import { cp, access, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()
const blogOut = join(root, 'blog', 'out')
const hubOut = join(root, 'hub', 'out')

async function exists(p) { try { await access(p); return true } catch { return false } }

// [from (under blog/out), to (under hub/out)]
const moves = [
  ['blog', 'blog'],
  ['ru/blog', 'ru/blog'],
  ['_next', 'blog/_next'],
]

for (const [from, to] of moves) {
  const src = join(blogOut, from)
  const dest = join(hubOut, to)
  if (!(await exists(src))) {
    console.error(`merge-blog: missing source ${src} — did the blog build run?`)
    process.exit(1)
  }
  await cp(src, dest, { recursive: true })
  console.log(`merge-blog: blog/out/${from} -> hub/out/${to}`)
}

// A post that exists only in Russian has no English page at /blog/<slug>/, and its old
// address was exactly that. 302, not 301: the day a translation appears the rule is gone.
const posts = JSON.parse(await readFile(join(blogOut, 'posts-manifest.json'), 'utf8'))
const ruOnly = posts.filter(p => !p.en).flatMap(p => ['/', ''].map(end => `/blog/${p.slug}${end} /ru/blog/${p.slug}/ 302`))
const file = join(hubOut, '_redirects')
const rules = await readFile(file, 'utf8')
const mark = '# ru-only posts'
if (!rules.includes(mark)) throw new Error(`merge-blog: no "${mark}" line in _redirects`)
await writeFile(file, rules.replace(mark, [mark, ...ruOnly].join('\n')))
console.log(`merge-blog: ${ruOnly.length} redirect(s) for Russian-only posts`)
console.log('merge-blog: done')
