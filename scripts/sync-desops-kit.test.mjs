// node --test scripts/sync-desops-kit.test.mjs
// Black-box: copy the script into a fake lab layout and run it there.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, existsSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'sync-desops-kit.mjs')
const ENTRIES = ['components', 'hooks', 'lib']
const FILES = ['index.ts', 'globals.css', 'tailwind-theme.ts', 'tailwind.config.ts', 'package.json']

function makeLab(t) {
  const lab = mkdtempSync(join(tmpdir(), 'sync-kit-'))
  t.after(() => rmSync(lab, { recursive: true, force: true }))
  const repo = join(lab, '🚀-mc_hub')
  mkdirSync(join(repo, 'scripts'), { recursive: true })
  copyFileSync(SCRIPT, join(repo, 'scripts', 'sync-desops-kit.mjs'))
  return { lab, repo }
}

function makeKit(nautilusRoot) {
  const kit = join(nautilusRoot, 'core', 'desops', 'ui-kit')
  for (const d of ENTRIES) {
    mkdirSync(join(kit, d), { recursive: true })
    writeFileSync(join(kit, d, 'x.ts'), '//')
  }
  for (const f of FILES) writeFileSync(join(kit, f), '{}')
  return kit
}

function run(repo, env = {}) {
  const clean = { ...process.env }
  delete clean.NAUTILUS_ROOT
  return spawnSync(process.execPath, [join(repo, 'scripts', 'sync-desops-kit.mjs')], {
    env: { ...clean, ...env },
    encoding: 'utf8',
  })
}

const vendored = (repo) => join(repo, 'hub', 'vendor', 'desops-ui-kit', 'index.ts')

test('flat layout: finds ../🧭-NAUTILUS', (t) => {
  const { lab, repo } = makeLab(t)
  makeKit(join(lab, '🧭-NAUTILUS'))
  const r = run(repo)
  assert.equal(r.status, 0, r.stderr)
  assert.ok(existsSync(vendored(repo)))
})

test('old Efforts layout: still finds ../NAUTILUS', (t) => {
  const { lab, repo } = makeLab(t)
  makeKit(join(lab, 'NAUTILUS'))
  const r = run(repo)
  assert.equal(r.status, 0, r.stderr)
  assert.ok(existsSync(vendored(repo)))
})

test('NAUTILUS_ROOT wins over neighbours', (t) => {
  const { lab, repo } = makeLab(t)
  const custom = join(lab, 'elsewhere', 'N')
  makeKit(custom)
  // neighbour exists but is broken (no kit entries) — env must be picked first
  mkdirSync(join(lab, '🧭-NAUTILUS', 'core', 'desops', 'ui-kit'), { recursive: true })
  const r = run(repo, { NAUTILUS_ROOT: custom })
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /elsewhere/)
})

test('nothing found: rc 1 and every candidate named in stderr', (t) => {
  const { repo } = makeLab(t)
  const r = run(repo, { NAUTILUS_ROOT: join(repo, 'no-such-root') })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /source kit not found/)
  assert.match(r.stderr, /no-such-root/)
  assert.match(r.stderr, /🧭-NAUTILUS/)
  assert.match(r.stderr, /[\\/]NAUTILUS[\\/]core/)
  assert.ok(!existsSync(vendored(repo)))
})
