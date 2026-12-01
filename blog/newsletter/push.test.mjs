import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { createDraft, loadConfig, buildRemoteScript } from './push.mjs'

const config = {
  host: 'hetzner',
  envFile: '/root/sovern/listmonk.env',
  lists: { ru: 'Synergify RU', en: 'Synergify EN' },
  template: 'Blog letter (bare)',
}

const issue = JSON.parse(readFileSync(new URL('./issue.ru.json', import.meta.url), 'utf8'))

const ok = id => async () => ({ code: 0, stdout: `noise\nCAMPAIGN_DRAFT_ID=${id}\n`, stderr: '' })

describe('createDraft', () => {
  it('returns the campaign id announced by the node', async () => {
    const r = await createDraft({ lang: 'ru', issue, run: ok(42), config })
    expect(r).toEqual({ campaignId: 42 })
  })

  it('rc 0 without the signal line is a failure that says nothing was sent', async () => {
    const run = async () => ({ code: 0, stdout: 'all good\n', stderr: '' })
    await expect(createDraft({ lang: 'ru', issue, run, config })).rejects.toThrow(/ничего не отправлено/)
  })

  it('a failure warns that a draft may already exist (timeout after a successful POST)', async () => {
    const run = async () => ({ code: 255, stdout: '', stderr: 'timeout' })
    await expect(createDraft({ lang: 'ru', issue, run, config })).rejects.toThrow(/мог быть создан/)
  })

  it('ssh failure (rc 255) is a failure that says nothing was sent', async () => {
    const run = async () => ({ code: 255, stdout: '', stderr: 'ssh: connect timed out' })
    await expect(createDraft({ lang: 'ru', issue, run, config })).rejects.toThrow(/ничего не отправлено/)
  })

  it('payload (html) goes through stdin, never through the remote script', async () => {
    let seen
    const run = async (script, stdin) => {
      seen = { script, stdin }
      return { code: 0, stdout: 'CAMPAIGN_DRAFT_ID=7\n', stderr: '' }
    }
    await createDraft({ lang: 'ru', issue, run, config })
    const payload = JSON.parse(seen.stdin)
    expect(payload.listName).toBe('Synergify RU')
    expect(payload.templateName).toBe('Blog letter (bare)')
    expect(payload.html).toContain('{{ UnsubscribeURL }}')
    expect(payload.subject).toContain('001')
    expect(seen.script).not.toContain('UnsubscribeURL')
    expect(seen.script).not.toContain(payload.html.slice(0, 80))
  })

  it('en issue goes to the EN list', async () => {
    const en = JSON.parse(readFileSync(new URL('./issue.en.json', import.meta.url), 'utf8'))
    let seen
    const run = async (s, stdin) => {
      seen = JSON.parse(stdin)
      return { code: 0, stdout: 'CAMPAIGN_DRAFT_ID=9\n', stderr: '' }
    }
    await createDraft({ lang: 'en', issue: en, run, config })
    expect(seen.listName).toBe('Synergify EN')
  })

  it('dry run does not call the node', async () => {
    let called = false
    const run = async () => {
      called = true
      return { code: 0, stdout: '', stderr: '' }
    }
    const r = await createDraft({ lang: 'ru', issue, run, config, dryRun: true })
    expect(called).toBe(false)
    expect(r.dryRun).toBe(true)
    expect(r.listName).toBe('Synergify RU')
  })
})

describe('buildRemoteScript', () => {
  it('never starts a campaign and carries no credential values', () => {
    const s = buildRemoteScript(config.envFile)
    expect(s).not.toMatch(/running|start|send_at|status/i)
    expect(s).not.toMatch(/LISTMONK_API_TOKEN=/)
    expect(s).toContain('/api/campaigns')
  })
  it('reads credentials from the env file on the node, not from argv', () => {
    const s = buildRemoteScript(config.envFile)
    expect(s).toContain(`. ${config.envFile}`)
    expect(s).toContain('LISTMONK_API_USER')
  })
  it('attaches a bare campaign template by id, so the node default wrapper is not applied', () => {
    const s = buildRemoteScript(config.envFile)
    expect(s).toContain('/api/templates')
    expect(s).toContain('template_id')
  })
  it('refuses an env path that could inject shell', () => {
    expect(() => buildRemoteScript('/x; rm -rf /')).toThrow(/envFile/)
  })
})

describe('shipped config', () => {
  it('config.json has host, env file and ru/en list names', () => {
    const c = loadConfig()
    expect(c.host).toBeTruthy()
    expect(c.envFile).toMatch(/^\//)
    expect(c.lists.ru).toBeTruthy()
    expect(c.lists.en).toBeTruthy()
    expect(c.template).toBeTruthy()
    expect(JSON.stringify(c)).not.toMatch(/token|password|secret/i)
  })
})
