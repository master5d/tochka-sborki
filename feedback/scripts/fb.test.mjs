import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync, utimesSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'fb.mjs')
let dir

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'fb-'))
  writeFileSync(join(dir, 'feedback.jsonl'), '')
})

const run = (args, input) =>
  execFileSync('node', [CLI, ...args], { cwd: dir, input, encoding: 'utf8', env: { ...process.env, FEEDBACK_DIR: dir } })

const sampleTicket = JSON.stringify({
  source: 'paste', content: 'Аватар падает на PNG', title: 'Аватар падает на PNG', status: 'idle',
  triage: { category: 'bug', severity: 'high', area: 'lms', impact: 8, urgency: 7, confidence: 0.9, reason: 'crash' },
})

test('add: добавляет тикет, проставляет id+created, собирает canvas', () => {
  const out = run(['add'], sampleTicket)
  assert.match(out, /fb_[0-9a-f]{12}/)
  const lines = readFileSync(join(dir, 'feedback.jsonl'), 'utf8').trim().split('\n')
  assert.equal(lines.length, 1)
  const saved = JSON.parse(lines[0])
  assert.match(saved.id, /^fb_[0-9a-f]{12}$/)
  assert.ok(saved.created)
  assert.ok(existsSync(join(dir, 'board.canvas')))
  const canvas = JSON.parse(readFileSync(join(dir, 'board.canvas'), 'utf8'))
  assert.ok(canvas.nodes.some(n => n.id === saved.id))
})

test('add: дубликат по контенту не добавляется (идемпотентность)', () => {
  run(['add'], sampleTicket)
  const out = run(['add'], sampleTicket)
  assert.match(out, /duplicate/i)
  const lines = readFileSync(join(dir, 'feedback.jsonl'), 'utf8').trim().split('\n')
  assert.equal(lines.length, 1)
})

test('status: меняет статус по префиксу id и пересобирает canvas', () => {
  const out = run(['add'], sampleTicket)
  const id = out.match(/fb_[0-9a-f]{12}/)[0]
  run(['status', id.slice(0, 8), 'active'])
  const saved = JSON.parse(readFileSync(join(dir, 'feedback.jsonl'), 'utf8').trim())
  assert.equal(saved.status, 'active')
  const canvas = JSON.parse(readFileSync(join(dir, 'board.canvas'), 'utf8'))
  assert.equal(canvas.nodes.find(n => n.id === id).metadata['sovern:status'], 'active')
})

test('status: сохраняет битую JSONL строку verbatim и чистит tmp после atomic rewrite', () => {
  const out = run(['add'], sampleTicket)
  const id = out.match(/fb_[0-9a-f]{12}/)[0]
  const corrupt = '{это не json, но это тикет, который нельзя терять'
  const before = readFileSync(join(dir, 'feedback.jsonl'), 'utf8')
  writeFileSync(join(dir, 'feedback.jsonl'), `${corrupt}\n${before}`)

  run(['status', id, 'active'])

  const rewritten = readFileSync(join(dir, 'feedback.jsonl'), 'utf8').split('\n')
  assert.equal(rewritten[0], corrupt)
  assert.equal(JSON.parse(rewritten[1]).status, 'active')
  assert.deepEqual(readdirSync(dir).filter(name => name.endsWith('.tmp')), [])
})

test('unknown command/flags: usage в stderr и exit 2', () => {
  assert.throws(
    () => run(['wat']),
    error => {
      assert.equal(error.status, 2)
      assert.match(error.stderr.toString(), /usage: fb\.mjs/)
      return true
    },
  )
  assert.throws(
    () => run(['status', '--bogus']),
    error => {
      assert.equal(error.status, 2)
      assert.match(error.stderr.toString(), /usage: fb\.mjs/)
      return true
    },
  )
})

test('status: невалидный статус → ошибка, файл не тронут', () => {
  const out = run(['add'], sampleTicket)
  const id = out.match(/fb_[0-9a-f]{12}/)[0]
  assert.throws(() => run(['status', id, 'wat']))
  // файл genuinely не тронут — статус остался idle
  const saved = JSON.parse(readFileSync(join(dir, 'feedback.jsonl'), 'utf8').trim())
  assert.equal(saved.status, 'idle')
})

test('build: пересобирает canvas из jsonl с нуля', () => {
  run(['add'], sampleTicket)
  writeFileSync(join(dir, 'board.canvas'), 'мусор')
  run(['build'])
  const canvas = JSON.parse(readFileSync(join(dir, 'board.canvas'), 'utf8'))
  assert.ok(canvas.nodes.length >= 2) // area-корень + тикет
})

test('add: id и created нельзя подделать через входной JSON', () => {
  const forged = JSON.stringify({
    id: 'fb_forged000000',
    created: '1970-01-01T00:00:00Z',
    source: 'paste',
    content: 'Попытка подделки id',
    title: 'Попытка подделки id',
    triage: { category: 'bug', severity: 'low', area: 'lms', impact: 1, urgency: 1, confidence: 0.5, reason: 'test' },
  })
  run(['add'], forged)
  const saved = JSON.parse(readFileSync(join(dir, 'feedback.jsonl'), 'utf8').trim())
  assert.match(saved.id, /^fb_[0-9a-f]{12}$/)
  assert.notEqual(saved.id, 'fb_forged000000')
  assert.notEqual(saved.created, '1970-01-01T00:00:00Z')
})

test('reopen-guard: done→idle метит reopened, закрытие блокируется без --verified, проходит с ним', () => {
  const out = run(['add'], sampleTicket)
  const id = out.match(/fb_[0-9a-f]{12}/)[0]
  const read = () => JSON.parse(readFileSync(join(dir, 'feedback.jsonl'), 'utf8').trim())

  // свежий тикет закрывается свободно
  run(['status', id, 'done'])
  assert.equal(read().status, 'done')

  // увод из done → reopened + 🔁 на доске
  const reopenOut = run(['status', id, 'idle'])
  assert.match(reopenOut, /reopened/)
  let saved = read()
  assert.equal(saved.reopened, true)
  assert.equal(saved.reopen_count, 1)
  const canvas = JSON.parse(readFileSync(join(dir, 'board.canvas'), 'utf8'))
  const node = canvas.nodes.find(n => n.id === id)
  assert.match(node.text, /🔁/)
  assert.equal(node.metadata['sovern:reopened'], true)

  // закрыть reopened без --verified → блок, статус не меняется
  assert.throws(() => run(['status', id, 'done']))
  assert.equal(read().status, 'idle')

  // с --verified → закрывается, флаг снят, счётчик сохранён
  run(['status', id, 'done', '--verified'])
  saved = read()
  assert.equal(saved.status, 'done')
  assert.equal(saved.reopened, undefined)
  assert.equal(saved.reopen_count, 1)
})

test('add: невалидный JSON на stdin → ошибка', () => {
  assert.throws(() => run(['add'], 'не json'))
})

test('add: без content → ошибка', () => {
  assert.throws(() => run(['add'], '{"title":"x"}'))
})

test('rebuild сохраняет чужие узлы MCP и не плодит висячих рёбер', () => {
  const id = JSON.parse(run(['add'], sampleTicket).match(/\{.*\}/s)?.[0] ?? '{}').id
    ?? JSON.parse(readFileSync(join(dir, 'feedback.jsonl'), 'utf8').trim()).id
  const canvasPath = join(dir, 'board.canvas')
  const canvas = JSON.parse(readFileSync(canvasPath, 'utf8'))

  // Доску делит MCP sovern-canvas: его узел + ребро между двумя его узлами,
  // плюс ребро, ссылающееся на узел, которого нет (мусор прошлых правок).
  canvas.nodes.push({ id: 'mcp_a', type: 'text', text: 'узел агента', x: 0, y: 0, width: 200, height: 60 })
  canvas.nodes.push({ id: 'mcp_b', type: 'text', text: 'второй', x: 0, y: 100, width: 200, height: 60 })
  canvas.edges.push({ id: 'e_mcp', fromNode: 'mcp_a', toNode: 'mcp_b' })
  canvas.edges.push({ id: 'e_dangling', fromNode: 'mcp_a', toNode: 'ghost' })
  writeFileSync(canvasPath, JSON.stringify(canvas, null, 2) + '\n')

  run(['build'])

  const rebuilt = JSON.parse(readFileSync(canvasPath, 'utf8'))
  const ids = rebuilt.nodes.map(n => n.id)
  assert.ok(ids.includes('mcp_a') && ids.includes('mcp_b'), 'чужие узлы обязаны пережить пересборку')
  assert.ok(ids.includes(id), 'тикет на месте')
  const edgeIds = rebuilt.edges.map(e => e.id)
  assert.ok(edgeIds.includes('e_mcp'), 'ребро между выжившими чужими узлами сохранено')
  assert.ok(!edgeIds.includes('e_dangling'), 'ребро в несуществующий узел не переносится')
})

test('rebuild под чужим локом: отказ, доска не тронута', () => {
  run(['add'], sampleTicket)
  const canvasPath = join(dir, 'board.canvas')
  const before = readFileSync(canvasPath, 'utf8')
  writeFileSync(`${canvasPath}.lock`, '')          // держатель жив (лок свежий)
  assert.throws(() => run(['build']), /занят другим процессом/)
  assert.equal(readFileSync(canvasPath, 'utf8'), before, 'чужая запись не затёрта')
})

test('parallel add and status preserve every ticket and the final board', async () => {
  const runAsync = (args, input) => new Promise((resolve, reject) => {
    const proc = execFile(process.execPath, [CLI, ...args], {
      cwd: dir, env: { ...process.env, FEEDBACK_DIR: dir }, timeout: 15000,
    }, (err, out) => err ? reject(err) : resolve(out))
    proc.stdin.end(input)
  })
  const make = content => JSON.stringify({ ...JSON.parse(sampleTicket), content })
  const batch = Array.from({ length: 8 }, (_, i) => i)
  const ids = batch.map(i => run(['add'], make('before ' + i)).match(/fb_[0-9a-f]{12}/)[0])
  await Promise.all(ids.flatMap((id, i) => [
    runAsync(['status', id, 'active']), runAsync(['add'], make('new ' + i)),
  ]))
  const tickets = readFileSync(join(dir, 'feedback.jsonl'), 'utf8').trim().split('\n').map(line => JSON.parse(line))
  const board = JSON.parse(readFileSync(join(dir, 'board.canvas'), 'utf8'))
  assert.equal(tickets.length, ids.length * 2)
  for (const i of batch) {
    assert.equal(tickets.find(t => t.id === ids[i])?.status, 'active')
    assert.equal(tickets.find(t => t.content === 'new ' + i)?.status, 'idle')
  }
  for (const t of tickets) assert.equal(board.nodes.find(n => n.id === t.id)?.metadata['sovern:status'], t.status)
})

test('abandoned journal lock is reclaimed and released on errors too', () => {
  const lock = join(dir, 'feedback.jsonl.lock')
  writeFileSync(lock, '')
  utimesSync(lock, 1, 1)
  run(['add'], sampleTicket)
  assert.equal(existsSync(lock), false)
  assert.throws(() => run(['status', 'missing', 'done']))
  assert.equal(existsSync(lock), false)
})

test('a fresh journal lock blocks writes without modifying either file', () => {
  const lock = join(dir, 'feedback.jsonl.lock')
  writeFileSync(lock, 'holder')
  assert.throws(() => run(['add'], sampleTicket), /feedback.jsonl занят другим процессом/)
  assert.equal(readFileSync(lock, 'utf8'), 'holder')
  assert.equal(readFileSync(join(dir, 'feedback.jsonl'), 'utf8'), '')
  assert.equal(existsSync(join(dir, 'board.canvas')), false)
})
