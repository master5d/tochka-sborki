// blog/newsletter/push.mjs
// Создаёт в listmonk ЧЕРНОВИК кампании из выпуска (build.mjs). Ничего не отправляет и не запускает:
// запуск кампании — кнопка владельца в админке. API listmonk доступен только с узла hetzner
// (127.0.0.1:9000): скрипт идёт туда по ssh, креды читаются из env-файла НА УЗЛЕ и не покидают его,
// сам выпуск (HTML) уходит через stdin, не через argv.
// CLI: node newsletter/push.mjs <ru|en> [--issue <файл>] [--dry-run]
import { readFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { buildIssue, validateIssue, optArg } from './build.mjs'

const SSH_TIMEOUT_MS = 60_000

export function loadConfig() {
  const here = dirname(fileURLToPath(import.meta.url))
  return JSON.parse(readFileSync(join(here, 'config.json'), 'utf8'))
}

/**
 * Shell-сниппет для узла. Без одинарных кавычек внутри python (он идёт в `python3 -c '...'`).
 * Читает JSON выпуска из stdin, находит список по ИМЕНИ, находит (или один раз заводит) голый шаблон
 * кампании `{{ template "content" . }}` — без него listmonk оборачивает письмо шаблоном по умолчанию,
 * создаёт кампанию (черновик — состояние по
 * умолчанию, статус не трогаем), печатает сигнальную строку CAMPAIGN_DRAFT_ID=<n>.
 */
export function buildRemoteScript(envFile) {
  if (!/^\/[\w./-]+$/.test(envFile)) throw new Error('config.envFile: недопустимый путь')
  const py = `
import os, sys, json, base64, urllib.request
p = json.load(sys.stdin)
base = "http://127.0.0.1:9000"
auth = base64.b64encode((os.environ["LISTMONK_API_USER"] + ":" + os.environ["LISTMONK_API_TOKEN"]).encode()).decode()
def call(method, path, body=None):
    req = urllib.request.Request(base + path, method=method, data=None if body is None else json.dumps(body).encode())
    req.add_header("Authorization", "Basic " + auth)
    req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)
lists = call("GET", "/api/lists?per_page=all")["data"]["results"]
ids = [l["id"] for l in lists if l["name"] == p["listName"]]
if len(ids) != 1:
    print("ERR list not found or ambiguous: " + p["listName"])
    sys.exit(3)
tpls = [t["id"] for t in call("GET", "/api/templates")["data"] if t["name"] == p["templateName"] and t["type"] == "campaign"]
if len(tpls) > 1:
    print("ERR template ambiguous: " + p["templateName"])
    sys.exit(4)
if len(tpls) == 1:
    tid = tpls[0]
else:
    bare = "{{ template " + chr(34) + "content" + chr(34) + " . }}"
    tid = call("POST", "/api/templates", {"name": p["templateName"], "type": "campaign", "subject": "", "body": bare})["data"]["id"]
c = call("POST", "/api/campaigns", {
    "template_id": tid,
    "name": p["name"], "subject": p["subject"], "lists": ids, "type": "regular",
    "content_type": "html", "body": p["html"], "altbody": p["text"], "messenger": "email", "tags": ["newsletter"],
})
print("CAMPAIGN_DRAFT_ID=" + str(c["data"]["id"]))
`
  return `set -a; . ${envFile}; set +a; python3 -c '${py}'`
}

/** Прод-раннер: ssh <host> <script>, payload — в stdin. Таймаут и keepalive обязательны (правило 7). */
export function sshRun(host) {
  return (script, stdin) =>
    new Promise(resolvePromise => {
      const child = spawn(
        'ssh',
        ['-o', 'ConnectTimeout=15', '-o', 'ServerAliveInterval=15', '-o', 'ServerAliveCountMax=3', host, script],
        { stdio: ['pipe', 'pipe', 'pipe'] },
      )
      let stdout = ''
      let stderr = ''
      const timer = setTimeout(() => child.kill(), SSH_TIMEOUT_MS) // kill-by-name: не используется, снимаем свой child по ссылке
      child.stdout.on('data', d => (stdout += d))
      child.stderr.on('data', d => (stderr += d))
      child.on('error', e => {
        clearTimeout(timer)
        resolvePromise({ code: 255, stdout, stderr: String(e) })
      })
      child.on('close', code => {
        clearTimeout(timer)
        resolvePromise({ code: code ?? 255, stdout, stderr })
      })
      child.stdin.end(stdin)
    })
}

/** Создаёт черновик кампании. dryRun — ничего не звать, вернуть план. Любой сбой — Error «ничего не отправлено». */
export async function createDraft({ lang, issue, run, config = loadConfig(), dryRun = false }) {
  const listName = config.lists?.[lang]
  if (!listName) throw new Error(`ничего не отправлено: в config.json нет списка для «${lang}»`)
  const { subject, html, text } = buildIssue(validateIssue(issue, lang))
  const payload = {
    listName,
    templateName: config.template,
    name: `Выпуск ${String(issue.number).padStart(3, '0')} ${lang}`,
    subject,
    html,
    text,
  }
  if (dryRun) return { dryRun: true, listName, subject, htmlBytes: Buffer.byteLength(html), textBytes: Buffer.byteLength(text) }

  const script = buildRemoteScript(config.envFile)
  const { code, stdout, stderr } = await run(script, JSON.stringify(payload))
  const m = /^CAMPAIGN_DRAFT_ID=(\d+)\s*$/m.exec(stdout)
  if (!m) {
    const tail = `${stdout}\n${stderr}`.trim().split('\n').slice(-3).join(' | ').slice(0, 300)
    throw new Error(
      `ничего не отправлено: узел не подтвердил черновик (rc ${code}) ${tail}. Если это был обрыв по таймауту, черновик мог быть создан: проверьте админку listmonk, чтобы не получить дубль`,
    )
  }
  return { campaignId: Number(m[1]) }
}

async function main(argv) {
  const lang = argv[0]
  if (lang !== 'ru' && lang !== 'en') {
    console.error('usage: node newsletter/push.mjs <ru|en> [--issue <файл>] [--dry-run]')
    return 2
  }
  const here = dirname(fileURLToPath(import.meta.url))
  const dryRun = argv.includes('--dry-run')
  let issueFile
  try {
    issueFile = resolve(optArg(argv, '--issue') ?? join(here, `issue.${lang}.json`))
  } catch (e) {
    console.error(`FAIL ${e.message}\nничего не отправлено`)
    return 2
  }
  try {
    const config = loadConfig()
    const issue = JSON.parse(readFileSync(issueFile, 'utf8'))
    const r = await createDraft({ lang, issue, run: sshRun(config.host), config, dryRun })
    if (r.dryRun) {
      console.log(`DRY-RUN: тема «${r.subject}» → список «${r.listName}», html ${r.htmlBytes} Б, text ${r.textBytes} Б. Ничего не отправлено.`)
    } else {
      console.log(`DRAFT_CREATED campaign #${r.campaignId} — черновик в listmonk; запуск делает владелец в админке.`)
    }
    return 0
  } catch (e) {
    console.error(`FAIL ${e.message}`)
    if (!/ничего не отправлено/.test(e.message)) console.error('ничего не отправлено')
    return 1
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).then(code => process.exit(code))
}
