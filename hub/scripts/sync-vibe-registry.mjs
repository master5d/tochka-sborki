// Public copy of the Vibe-Street mechanism registry (docs/mechanisms.jsonl in the
// private vibe-street repo). Only methodology fields cross the boundary: id,
// mechanism, family, verdict, confidence, why. The repo is private because of
// capital sums, positions, lane mandates and council memos (NAUTILUS
// secops/baselines/private-repos.json) — none of those live in this file, and a
// row that mentions one is refused rather than copied.
//
// usage: node scripts/sync-vibe-registry.mjs <path to vibe-street/docs/mechanisms.jsonl>
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const src = process.argv[2]
if (!src) {
  console.error('usage: node scripts/sync-vibe-registry.mjs <mechanisms.jsonl>')
  process.exit(2)
}
const VERDICTS = new Set(['survived', 'dead', 'refuted', 'unprovable'])
const FORBIDDEN = /\$|usd\b|position size|capital|mandate|iond|wallet|account/i
const rows = readFileSync(src, 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((line, i) => {
  const r = JSON.parse(line)
  if (!VERDICTS.has(r.verdict)) throw new Error(`row ${i + 1}: unknown verdict ${r.verdict}`)
  const out = { id: r.id, mechanism: r.mechanism, family: r.family, verdict: r.verdict, confidence: r.confidence ?? null, why: r.why }
  for (const [k, v] of Object.entries(out)) {
    if (typeof v === 'string' && FORBIDDEN.test(v)) throw new Error(`row ${i + 1} (${r.id}): field ${k} looks private — refusing to publish`)
  }
  return out
})
const asOf = statSync(src).mtime.toISOString().slice(0, 10)
const dest = join(dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'projects', 'vibe-street.registry.json')
writeFileSync(dest, JSON.stringify({ asOf, rows }, null, 2) + '\n', 'utf8')
console.log(`wrote ${rows.length} rows (as of ${asOf}) -> ${dest}`)
