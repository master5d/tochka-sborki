// blog/newsletter/build.mjs
// Выпуск письма из реестра постов: issue.<lang>.json + lib/posts.ts → { subject, html, text }.
// Табличный HTML с инлайн-стилями (Gmail/Outlook), без картинок, скриптов и внешних стилей.
// CLI: node newsletter/build.mjs <ru|en> [--issue <файл>] [--out <каталог>]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { getPost, localizedPost, formatDate, SITE } from '../lib/posts.ts'

// Шаблон письма — отдельный мир: CSS-переменных сайта в почте нет, цвета — константы.
// Основа светлая и нейтральная (устойчива к принудительной инверсии клиентов).
const C = {
  bg: '#f4f1ea', card: '#fbf9f4', text: '#15151a', muted: '#5a5a6a', accent: '#0063ab', line: '#d8d2c6', onAccent: '#ffffff',
  dBg: '#0a0a0f', dCard: '#16161f', dText: '#f0f0f5', dMuted: '#a0a0b2', dAccent: '#00d1ff', dLine: '#242433', dOnAccent: '#000000',
}

const LABELS = {
  ru: {
    name: 'Письмо с блога',
    tagline: 'Тексты об AI, агентах и практике — раз в пару недель, по делу.',
    issue: 'Выпуск',
    sign: '№',
    lead: 'Главное',
    read: 'Читать целиком →',
    numbers: 'По цифрам',
    more: 'Ещё из блога',
    blog: 'Блог',
    reason: 'Вы получаете это письмо, потому что подписались на сайте mamaev.coach.',
    unsub: 'Отписаться',
    locale: 'ru-RU',
  },
  en: {
    name: 'Letters from the blog',
    tagline: 'Essays on AI, agents and practice — every couple of weeks, to the point.',
    issue: 'Issue',
    sign: '#',
    lead: 'The lead',
    read: 'Read the full piece →',
    numbers: 'By the numbers',
    more: 'More from the blog',
    blog: 'Blog',
    reason: 'You are getting this because you signed up at mamaev.coach.',
    unsub: 'Unsubscribe',
    locale: 'en-US',
  },
}

const TELEGRAM = 'https://t.me/ku_shaman'

const esc = s =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const pad3 = n => String(n).padStart(3, '0')

/** Проверка выпуска против реестра; бросает Error с понятным текстом. */
export function validateIssue(issue, lang) {
  const fail = msg => {
    throw new Error(`issue.${lang}: ${msg}`)
  }
  if (!issue || typeof issue !== 'object') fail('не объект')
  if (issue.lang !== lang) fail(`lang в файле «${issue.lang}», ожидается «${lang}»`)
  if (!Number.isInteger(issue.number) || issue.number < 1) fail('number должен быть целым ≥ 1')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issue.date ?? '')) fail('date должен быть YYYY-MM-DD')
  if (typeof issue.preheader !== 'string' || !issue.preheader.trim()) fail('preheader пуст')
  if (typeof issue.signoff !== 'string' || !issue.signoff.trim()) fail('signoff пуст')
  if (typeof issue.lead !== 'string' || !issue.lead.trim()) fail('lead пуст')
  const numbers = issue.numbers ?? []
  if (!Array.isArray(numbers) || numbers.length > 3) fail('numbers: не больше 3 пунктов')
  for (const n of numbers) if (!n?.value || !n?.label) fail('numbers: у пункта нужны value и label')
  // listmonk разбирает body/altbody как Go-шаблон: «{{» в наших строках выполнился бы как макрос
  const texts = [issue.preheader, issue.signoff, issue.leadNote ?? '', ...numbers.flatMap(n => [n.value, n.label])]
  for (const t of texts) if (String(t).includes('{{')) fail('в тексте выпуска нельзя «{{» (синтаксис шаблонов listmonk)')
  if (!Array.isArray(issue.more) || issue.more.length !== 4) fail('more: ровно 4 slug')
  const slugs = [issue.lead, ...issue.more]
  if (issue.more.includes(issue.lead)) fail('lead повторён в more')
  for (const slug of slugs) {
    const p = getPost(slug)
    if (!p) fail(`неизвестный slug «${slug}»`)
    if (p.draft) fail(`пост «${slug}» — черновик`)
    if (lang === 'en' && !p.en) fail(`у поста «${slug}» нет EN-версии`)
    const r = localizedPost(p, lang)
    if (`${r.title}${r.description}`.includes('{{')) fail(`в заголовке/описании поста «${slug}» есть «{{» (синтаксис шаблонов listmonk)`)
  }
  return issue
}

const utm = number => `?utm_source=newsletter&utm_medium=email&utm_campaign=issue-${pad3(number)}`

function postLink(slug, lang, number) {
  const base = lang === 'en' ? `${SITE.url}/en/blog/${slug}/` : `${SITE.url}/blog/${slug}/`
  return base + utm(number)
}

function weekdayDate(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number)
  const wd = new Intl.DateTimeFormat(LABELS[lang].locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
  return `${wd} · ${formatDate(iso, lang)}`
}

/** Собирает письмо. Без побочных эффектов; issue уже прошёл validateIssue. */
export function buildIssue(issue) {
  const lang = issue.lang
  const L = LABELS[lang]
  const lead = localizedPost(getPost(issue.lead), lang)
  const leadUrl = postLink(issue.lead, lang, issue.number)
  const more = issue.more.map((slug, i) => ({
    n: String(i + 1).padStart(2, '0'),
    r: localizedPost(getPost(slug), lang),
    url: postLink(slug, lang, issue.number),
  }))
  const numbers = issue.numbers ?? []
  const blogUrl = lang === 'en' ? `${SITE.url}/en/blog/` : `${SITE.url}/blog/`
  const head = `${L.issue} ${pad3(issue.number)} · ${weekdayDate(issue.date, lang)}`
  const subject = `${L.name} ${L.sign}${pad3(issue.number)}: ${lead.title}`

  const font = `font-family:Georgia,'Times New Roman',serif;`
  const sans = `font-family:Helvetica,Arial,sans-serif;`

  const numbersBlock = numbers.length
    ? `<tr><td class="card" style="background:${C.card};padding:24px 32px;border-top:1px solid ${C.line};">
  <p class="muted" style="${sans}font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};margin:0 0 16px;">${esc(L.numbers)}</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${numbers
    .map(
      n => `<td valign="top" style="padding-right:12px;">
    <div class="accent" style="${font}font-size:32px;line-height:1.1;font-weight:bold;color:${C.accent};">${esc(n.value)}</div>
    <div class="muted" style="${sans}font-size:13px;line-height:1.4;color:${C.muted};margin-top:4px;">${esc(n.label)}</div>
  </td>`,
    )
    .join('')}</tr></table>
</td></tr>`
    : ''

  const moreBlock = `<tr><td class="card" style="background:${C.card};padding:24px 32px;border-top:1px solid ${C.line};">
  <p class="muted" style="${sans}font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};margin:0 0 16px;">${esc(L.more)}</p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${more
    .map(
      m => `<tr>
    <td valign="top" width="40" class="accent" style="${sans}font-size:13px;font-weight:bold;color:${C.accent};padding:0 0 18px;">${m.n}</td>
    <td valign="top" style="padding:0 0 18px;">
      <a class="text" href="${esc(m.url)}" style="${font}font-size:18px;line-height:1.3;font-weight:bold;color:${C.text};text-decoration:none;">${esc(m.r.title)}</a>
      <div class="muted" style="${sans}font-size:14px;line-height:1.5;color:${C.muted};margin-top:4px;">${esc(m.r.description)}</div>
    </td>
  </tr>`,
    )
    .join('')}</table>
</td></tr>`

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(subject)}</title>
<style>
@media (prefers-color-scheme: dark) {
  body, .bg { background:${C.dBg} !important; }
  .card { background:${C.dCard} !important; border-color:${C.dLine} !important; }
  .text { color:${C.dText} !important; }
  .muted { color:${C.dMuted} !important; }
  .accent { color:${C.dAccent} !important; }
  .btn { background:${C.dAccent} !important; color:${C.dOnAccent} !important; }
}
@media (max-width:620px) { .wrap { width:100% !important; } }
</style>
</head>
<body class="bg" style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(issue.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="bg" style="background:${C.bg};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" class="wrap" style="width:600px;max-width:100%;">

<tr><td class="card" style="background:${C.card};padding:28px 32px 20px;">
  <p class="muted" style="${sans}font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};margin:0 0 12px;">${esc(head)}</p>
  <p class="text" style="${font}font-size:30px;line-height:1.1;font-weight:bold;color:${C.text};margin:0 0 6px;">${esc(L.name)}</p>
  <p class="muted" style="${sans}font-size:14px;line-height:1.5;color:${C.muted};margin:0;">${esc(L.tagline)}</p>
</td></tr>

<tr><td class="card" style="background:${C.card};padding:24px 32px;border-top:1px solid ${C.line};">
  <p class="accent" style="${sans}font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;color:${C.accent};margin:0 0 10px;">${esc(L.lead)}</p>
  <p class="text" style="${font}font-size:24px;line-height:1.25;font-weight:bold;color:${C.text};margin:0 0 12px;">${esc(lead.title)}</p>
  <p class="text" style="${font}font-size:16px;line-height:1.6;color:${C.text};margin:0 0 ${issue.leadNote ? '12' : '20'}px;">${esc(lead.description)}</p>${
    issue.leadNote
      ? `
  <p class="text" style="${font}font-size:16px;line-height:1.6;color:${C.text};margin:0 0 20px;">${esc(issue.leadNote)}</p>`
      : ''
  }
  <a class="btn" href="${esc(leadUrl)}" style="${sans}display:inline-block;font-size:15px;font-weight:bold;background:${C.accent};color:${C.onAccent};text-decoration:none;padding:12px 20px;border-radius:4px;">${esc(L.read)}</a>
</td></tr>

${numbersBlock}
${moreBlock}

<tr><td class="card" style="background:${C.card};padding:24px 32px;border-top:1px solid ${C.line};">
  <p class="text" style="${font}font-size:16px;line-height:1.6;color:${C.text};margin:0;">${esc(issue.signoff)}</p>
</td></tr>

<tr><td style="padding:20px 32px;">
  <p class="muted" style="${sans}font-size:12px;line-height:1.6;color:${C.muted};margin:0 0 6px;">${esc(SITE.nameEn)} · <a class="muted" href="${esc(blogUrl)}" style="color:${C.muted};">${esc(L.blog)}</a> · <a class="muted" href="${TELEGRAM}" style="color:${C.muted};">Telegram</a></p>
  <p class="muted" style="${sans}font-size:12px;line-height:1.6;color:${C.muted};margin:0;">${esc(L.reason)} <a class="muted" href="{{ UnsubscribeURL }}" style="color:${C.muted};">${esc(L.unsub)}</a></p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>
`

  const text = [
    head,
    L.name,
    L.tagline,
    '',
    `${L.lead.toUpperCase()}: ${lead.title}`,
    lead.description,
    ...(issue.leadNote ? ['', issue.leadNote] : []),
    `${L.read} ${leadUrl}`,
    ...(numbers.length ? ['', L.numbers.toUpperCase(), ...numbers.map(n => `${n.value} — ${n.label}`)] : []),
    '',
    L.more.toUpperCase(),
    ...more.flatMap(m => [`${m.n}. ${m.r.title}`, `${m.r.description}`, m.url, '']),
    issue.signoff,
    '',
    `${L.blog}: ${blogUrl}`,
    `Telegram: ${TELEGRAM}`,
    `${L.reason} ${L.unsub}: {{ UnsubscribeURL }}`,
    '',
  ].join('\n')

  return { subject, html, text }
}

/** Значение ключа `--name <значение>`; ключ есть, а значения нет (или дальше другой ключ) — Error. */
export function optArg(argv, name) {
  const i = argv.indexOf(name)
  if (i < 0) return undefined
  const v = argv[i + 1]
  if (v === undefined || v.startsWith('--')) throw new Error(`ключ ${name} требует значение`)
  return v
}

function main(argv) {
  const lang = argv[0]
  const usage = 'usage: node newsletter/build.mjs <ru|en> [--issue <файл>] [--out <каталог>]'
  if (lang !== 'ru' && lang !== 'en') {
    console.error(usage)
    return 2
  }
  const here = dirname(fileURLToPath(import.meta.url))
  let issueFile
  let outDir
  try {
    issueFile = resolve(optArg(argv, '--issue') ?? join(here, `issue.${lang}.json`))
    outDir = resolve(optArg(argv, '--out') ?? join(here, 'dist'))
  } catch (e) {
    console.error(`FAIL ${e.message}\n${usage}`)
    return 2
  }
  try {
    const issue = validateIssue(JSON.parse(readFileSync(issueFile, 'utf8')), lang)
    const { subject, html, text } = buildIssue(issue)
    mkdirSync(outDir, { recursive: true })
    const base = join(outDir, `issue-${pad3(issue.number)}.${lang}`)
    writeFileSync(`${base}.html`, html, 'utf8')
    writeFileSync(`${base}.txt`, text, 'utf8')
    console.log(`OK ${subject}\n  ${base}.html\n  ${base}.txt`)
    return 0
  } catch (e) {
    console.error(`FAIL ${e.message}`)
    return 1
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exit(main(process.argv.slice(2)))
}
