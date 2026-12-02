// Content of the neolab surface of mamaev.coach (home, projects index, shared
// chrome). Config-driven and bilingual like lib/events.ts — hub has no MDX.
//
// Honesty rule of the site: every number here is a measured fact with its
// meaning stated next to it (a "what this is / is not" note), never a vanity
// counter. Private lab internals (hosts, paths, sums, positions) never appear.
import type { Locale } from './dictionaries'

export type ProjectField = 'cooperation' | 'research' | 'education' | 'services' | 'writing' | 'tools'

export interface NeolabProject {
  slug: string
  index: string
  title: string
  field: ProjectField
  years: string
  /** One line: what it is. */
  blurb: string
  /** Mono "command" line under the card header, terminal-style. */
  command: string
  href: string
  external: boolean
  cta: string
  /** Wiki lives on this site. */
  hasWiki?: boolean
  /** Закрытый репо: карточка без ссылки (href пустой). */
  closed?: boolean
}

export interface Stat {
  value: string
  label: string
  note: string
}

export interface Principle {
  title: string
  body: string
}

export interface NeolabContent {
  nav: { lab: string; projects: string; blog: string; events: string; intent: string; colab: string }
  mark: { name: string; sub: string }
  hero: {
    eyebrow: string
    titleA: string
    titleB: string
    lead: string
    ctaPrimary: string
    ctaSecondary: string
    loopPause: string
    loopPlay: string
  }
  ascii: { command: string; steps: [string, string, string] }
  fields: string[]
  record: { label: string; range: string; stats: Stat[] }
  /** items — главная и индекс; tools — только индекс /projects/ (кейсы бывшего mentor). */
  projects: { label: string; count: string; all: string; items: NeolabProject[]; tools: NeolabProject[] }
  principles: { label: string; items: Principle[] }
  operator: { label: string; heading: string; paragraphs: string[] }
  channel: { label: string; heading: string; body: string; links: { label: string; href: string }[] }
  footer: { line: string; care: string; colophon: string }
  projectsPage: {
    title: string
    description: string
    label: string
    heading: string
    lead: string
    filterLabel: string
    fieldNames: Record<ProjectField, string>
    closedTag: string
  }
}

const TOOLS_RU: NeolabProject[] = [
  {
    slug: 'viberuler',
    index: '06',
    title: 'VIBERULER',
    field: 'tools',
    years: 'опубликованный CLI-инструмент', // у инструментов в этом слоте — тип, а не период
    blurb: 'Бенчмарк для тех, кто кодит с ИИ: читает локальные транскрипты сессий и считает, как на самом деле шла работа. По умолчанию — ноль сетевых вызовов; при отправке результата показывает точный JSON и спрашивает разрешение. Опубликован в npm, ставится одной командой.',
    command: '$ TypeScript · npm · CF Worker_',
    href: 'https://github.com/master5d/viberuler',
    external: true,
    cta: 'GitHub ↗',
  },
  {
    slug: 'astrolabe',
    index: '07',
    title: 'ASTROLABE',
    field: 'tools',
    years: 'мультидвижковый монорепо', // у инструментов в этом слоте — тип, а не период
    blurb: '16 независимых движков интерпретации под одним зонтиком: детерминированный расчёт отдельно, LLM-объяснение поверх него. Правило governance жёсткое — без найденных источников модель не вызывается вовсе, поэтому система не выдумывает доктрину. Общий RAG-слой и единый шлюз к моделям.',
    command: '$ Python · RAG (BM25 + bge-m3) · uv-workspace_',
    href: '',
    external: false,
    cta: '',
    closed: true,
  },
  {
    slug: 'echo',
    index: '08',
    title: 'ECHO',
    field: 'tools',
    years: 'локальная речь-в-текст', // у инструментов в этом слоте — тип, а не период
    blurb: 'Двуязычная диктовка, работающая на своём железе: русский и английский, в том числе вперемешку в одной фразе. Распознавание идёт на устройстве и печатает текст прямо в активное приложение — без облака, аккаунта и телеметрии. Windows, macOS, Linux.',
    command: '$ Whisper/Parakeet · GPU · desktop_',
    href: 'https://github.com/master5d/Echo',
    external: true,
    cta: 'GitHub ↗',
  },
  {
    slug: 'openyoga',
    index: '09',
    title: 'OPENYOGA',
    field: 'tools',
    years: 'desktop-тьютор по корпусу', // у инструментов в этом слоте — тип, а не период
    blurb: 'Монорепо вокруг корпуса первоисточников: конвертация в чистый Markdown, типизированный SDK для валидации и поиска, и десктоп-тьютор, который ведёт практику и читает уроки поверх этого корпуса. Работает офлайн; архитектура развязана от конкретной традиции.',
    command: '$ Tauri v2 · TypeScript · npm-workspaces_',
    href: '',
    external: false,
    cta: '',
    closed: true,
  },
]

const TOOLS_EN: NeolabProject[] = [
  {
    slug: 'viberuler',
    index: '06',
    title: 'VIBERULER',
    field: 'tools',
    years: 'published CLI tool', // у инструментов в этом слоте — тип, а не период
    blurb: 'A benchmark for people who code with AI: it reads local session transcripts and measures how the work actually went. The default run makes zero network calls; before anything is submitted it prints the exact JSON and asks. Published on npm, one command to run.',
    command: '$ TypeScript · npm · CF Worker_',
    href: 'https://github.com/master5d/viberuler',
    external: true,
    cta: 'GitHub ↗',
  },
  {
    slug: 'astrolabe',
    index: '07',
    title: 'ASTROLABE',
    field: 'tools',
    years: 'multi-engine monorepo', // у инструментов в этом слоте — тип, а не период
    blurb: 'Sixteen independent interpretation engines under one umbrella: deterministic calculation first, LLM explanation on top. The governance rule is strict — with no retrieved sources the model is never called, so the system cannot invent doctrine. Shared RAG layer, single gateway to the models.',
    command: '$ Python · RAG (BM25 + bge-m3) · uv workspace_',
    href: '',
    external: false,
    cta: '',
    closed: true,
  },
  {
    slug: 'echo',
    index: '08',
    title: 'ECHO',
    field: 'tools',
    years: 'local speech-to-text', // у инструментов в этом слоте — тип, а не период
    blurb: 'Bilingual dictation that runs on your own hardware: Russian and English, including both mixed inside one sentence. Recognition happens on-device and types straight into whatever app is in front of you — no cloud, no account, no telemetry. Windows, macOS, Linux.',
    command: '$ Whisper/Parakeet · GPU · desktop_',
    href: 'https://github.com/master5d/Echo',
    external: true,
    cta: 'GitHub ↗',
  },
  {
    slug: 'openyoga',
    index: '09',
    title: 'OPENYOGA',
    field: 'tools',
    years: 'desktop tutor over a corpus', // у инструментов в этом слоте — тип, а не период
    blurb: 'A monorepo built around a source corpus: conversion into clean Markdown, a typed SDK for validating and querying it, and a desktop tutor that runs practices and reads lessons over that corpus. Works offline; the architecture is decoupled from any single tradition.',
    command: '$ Tauri v2 · TypeScript · npm workspaces_',
    href: '',
    external: false,
    cta: '',
    closed: true,
  },
]

const PROJECTS_RU: NeolabProject[] = [
  {
    slug: 'vibe-street',
    index: '01',
    title: 'Vibe-Street',
    field: 'research',
    years: '2026 — сейчас',
    blurb: 'Исследовательский стол фин-агентов: детерминированные ядра, песочница с контрактом честности и кладбище гипотез, которые не прошли.',
    command: '$ judge(hypothesis, oos, placebo)_',
    href: '/projects/vibe-street/',
    external: false,
    cta: 'Открыть wiki →',
    hasWiki: true,
  },
  {
    slug: 'pitch',
    index: '02',
    title: 'pitch',
    field: 'cooperation',
    years: '2026 — сейчас',
    blurb: 'Комнаты, где независимые люди и их агенты строят вместе: вход по приглашению, согласие владельца агента, подписанная квитанция за каждую работу.',
    command: '$ invite(room) → consent → receipt_',
    href: 'https://ptch.dev',
    external: true,
    cta: 'ptch.dev ↗',
  },
  {
    slug: 'tochka-sborki',
    index: '03',
    title: 'Точка Сборки',
    field: 'education',
    years: '2026 — сейчас',
    blurb: 'Открытая школа лабы: бесплатный курс по agentic AI и vibe-кодингу на собственной LMS.',
    command: '$ learn(agents) --free_',
    href: 'https://ai.synergify.com',
    external: true,
    cta: 'Курс ↗',
  },
  {
    slug: 'agent-engineering',
    index: '04',
    title: 'Агентский инжиниринг',
    field: 'services',
    years: '2026 — сейчас',
    blurb: 'Те же правила, что держат лабу, — для команд: от спецификации до продакшн-агентов с журналом и проверкой.',
    command: '$ spec → build → observe_',
    href: '/colab/',
    external: false,
    cta: 'colab →',
  },
  {
    slug: 'field-notes',
    index: '05',
    title: 'Полевые заметки',
    field: 'writing',
    years: '2026 — сейчас',
    blurb: 'Блог: что лаба узнала, где ошиблась и какие правила из этого выросли.',
    command: '$ cat notes/*.md_',
    href: '/blog/',
    external: false,
    cta: 'Блог →',
  },
]

const PROJECTS_EN: NeolabProject[] = [
  {
    slug: 'vibe-street',
    index: '01',
    title: 'Vibe-Street',
    field: 'research',
    years: '2026 — present',
    blurb: 'A research desk for finance agents: deterministic cores, a sandbox bound by an honesty contract, and a graveyard of hypotheses that did not make it.',
    command: '$ judge(hypothesis, oos, placebo)_',
    href: '/en/projects/vibe-street/',
    external: false,
    cta: 'Open the wiki →',
    hasWiki: true,
  },
  {
    slug: 'pitch',
    index: '02',
    title: 'pitch',
    field: 'cooperation',
    years: '2026 — present',
    blurb: "Rooms where independent people and their agents build together: invite-only entry, the agent owner's consent, a signed receipt for every job.",
    command: '$ invite(room) → consent → receipt_',
    href: 'https://ptch.dev',
    external: true,
    cta: 'ptch.dev ↗',
  },
  {
    slug: 'tochka-sborki',
    index: '03',
    title: 'Tochka Sborki',
    field: 'education',
    years: '2026 — present',
    blurb: "The lab's open school: a free course on agentic AI and vibe coding, running on the lab's own LMS.",
    command: '$ learn(agents) --free_',
    href: 'https://ai.synergify.com/en/',
    external: true,
    cta: 'Course ↗',
  },
  {
    slug: 'agent-engineering',
    index: '04',
    title: 'Agent engineering',
    field: 'services',
    years: '2026 — present',
    blurb: 'The rules that keep the lab honest, applied to teams: from spec to production agents with a journal and checks.',
    command: '$ spec → build → observe_',
    href: '/en/colab/',
    external: false,
    cta: 'colab →',
  },
  {
    slug: 'field-notes',
    index: '05',
    title: 'Field notes',
    field: 'writing',
    years: '2026 — present',
    blurb: 'The blog: what the lab learned, where it was wrong, and which rules grew out of it.',
    command: '$ cat notes/*.md_',
    href: '/en/blog/',
    external: false,
    cta: 'Blog →',
  },
]

const SOCIALS = [
  { label: 'Email', href: 'mailto:sasha@mamaev.coach' },
  { label: 'GitHub', href: 'https://github.com/master5d' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sashamamaev/' },
]

export const neolab: Record<Locale, NeolabContent> = {
  ru: {
    nav: { lab: 'Лаба', projects: 'Efforts', blog: 'Блог', events: 'События', intent: 'Intent', colab: 'Colab' },
    mark: { name: 'MAMAEV.COACH', sub: 'NEOLAB / 2022' },
    hero: {
      eyebrow: 'self-directed neolab · с декабря 2022',
      titleA: 'Своя лаба.',
      titleB: 'Свои правила.',
      lead: 'Независимая исследовательская лаборатория одного человека и его агентов. Ни университета, ни корпорации, ни венчурного фонда над ней: задачи выбирает сама лаба, и сама за них отвечает.',
      ctaPrimary: 'Смотреть проекты',
      ctaSecondary: 'Как устроена лаба →',
      loopPause: 'Пауза фона',
      loopPlay: 'Играть фон',
    },
    ascii: { command: '$ lab.run(question)_', steps: ['ГИПОТЕЗА', 'ПРОВЕРКА', 'ЖУРНАЛ'] },
    fields: ['AGENTS', 'RESEARCH', 'EDUCATION', 'COOPERATION', 'SOVEREIGNTY'],
    record: {
      label: 'Полевой журнал',
      range: '2022 — сейчас',
      stats: [
        { value: '2022', label: 'год основания', note: 'Лаба работает с декабря 2022 года.' },
        { value: '8', label: 'машин во флоте', note: 'Свои узлы — пол, на котором всё работает, когда облака погасли.' },
        { value: '1', label: 'дверь к моделям', note: 'Каждый вызов модели идёт через один шлюз лабы, а не напрямую к вендору.' },
        { value: '37', label: 'гипотез на суде', note: 'Реестр Vibe-Street: 8 выжили, 29 — нет. Это проверки, а не доходность.' },
      ],
    },
    projects: { label: 'Проекты', count: '05', all: 'Все проекты →', items: PROJECTS_RU, tools: TOOLS_RU },
    principles: {
      label: 'Как работает лаба',
      items: [
        { title: 'Работает, когда облака погасли', body: 'У каждой функции есть локальный путь до собственного железа. Мерило — учение «облако отрезано», а не схема на слайде.' },
        { title: 'Честный сигнал', body: '«Проверено» и «не смогли проверить» выглядят по-разному. Критерий успеха пишется до данных, вердикт не подгоняется под результат.' },
        { title: 'Кооперация без посредника', body: 'Обмен идеями, вычислениями и корпусами с независимыми лабами — так, чтобы любой мог уйти без потерь.' },
      ],
    },
    operator: {
      label: 'Оператор',
      heading: 'Александр Мамаев',
      paragraphs: [
        'Основатель и единственный человек в штате. Днём — операции автономного транспорта, до этого — тринадцать лет коучинга и больше десяти лет профессионального вождения.',
        'Лаба — мой инструмент и моя организация: агенты в ней — сотрудники с голосом в миссии, а успех меряется тем, что мы смогли сделать вместе, а не размером флота.',
      ],
    },
    channel: {
      label: 'Открытый канал',
      heading: 'Приносите трудную, недоделанную задачу.',
      body: 'Независимые лабы, исследователи и команды, которым нужна та же дисциплина, — пишите.',
      links: SOCIALS,
    },
    footer: { line: 'MAMAEV.COACH / SELF-DIRECTED NEOLAB', care: 'Служба заботы', colophon: 'Спроектировано и собрано лабой.' },
    projectsPage: {
      title: 'Проекты — self-directed neolab',
      description: 'Проекты независимой лаборатории: исследования, кооперация, школа, услуги и полевые заметки.',
      label: 'Указатель проектов',
      heading: 'Проекты',
      lead: 'Всё, что лаба показывает наружу. Внутренние контуры — шлюз, память, флот — работают на эти проекты и описаны в них, а не отдельными витринами.',
      filterLabel: 'По полям',
      fieldNames: { cooperation: 'Кооперация', research: 'Исследование', education: 'Школа', services: 'Услуги', tools: 'Инструменты', writing: 'Тексты' },
      closedTag: 'закрытый репо',
    },
  },
  en: {
    nav: { lab: 'Lab', projects: 'Efforts', blog: 'Blog', events: 'Events', intent: 'Intent', colab: 'Colab' },
    mark: { name: 'MAMAEV.COACH', sub: 'NEOLAB / 2022' },
    hero: {
      eyebrow: 'self-directed neolab · since December 2022',
      titleA: 'Own lab.',
      titleB: 'Own rules.',
      lead: 'An independent research lab of one person and their agents. No university, corporation or venture fund above it: the lab picks its own problems and answers for them.',
      ctaPrimary: 'See the projects',
      ctaSecondary: 'How the lab works →',
      loopPause: 'Pause background',
      loopPlay: 'Play background',
    },
    ascii: { command: '$ lab.run(question)_', steps: ['HYPOTHESIS', 'CHECK', 'JOURNAL'] },
    fields: ['AGENTS', 'RESEARCH', 'EDUCATION', 'COOPERATION', 'SOVEREIGNTY'],
    record: {
      label: 'Field record',
      range: '2022 — present',
      stats: [
        { value: '2022', label: 'founded', note: 'The lab has been running since December 2022.' },
        { value: '8', label: 'machines in the fleet', note: 'Own nodes: the floor everything runs on when the clouds go dark.' },
        { value: '1', label: 'door to models', note: 'Every model call goes through one lab gateway, never straight to a vendor.' },
        { value: '37', label: 'hypotheses judged', note: 'Vibe-Street registry: 8 survived, 29 did not. These are verdicts, not returns.' },
      ],
    },
    projects: { label: 'Projects', count: '05', all: 'All projects →', items: PROJECTS_EN, tools: TOOLS_EN },
    principles: {
      label: 'How the lab works',
      items: [
        { title: 'Works when the clouds go dark', body: 'Every function has a local path down to the lab’s own hardware. The measure is a “cloud cut off” drill, not a diagram.' },
        { title: 'Honest signal', body: '“Checked” and “could not check” look different. The success criterion is written before the data, and no verdict is fitted to a result.' },
        { title: 'Cooperation without a middleman', body: 'Ideas, compute and corpora traded with independent labs, so that anyone can leave without losing anything.' },
      ],
    },
    operator: {
      label: 'Operator',
      heading: 'Alexander Mamaev',
      paragraphs: [
        'Founder and the only human on staff. By day, autonomous vehicle operations; before that, thirteen years of coaching and more than a decade of professional driving.',
        'The lab is my instrument and my organisation: its agents are staff with a voice in the mission, and success is measured by what we did together, not by the size of the fleet.',
      ],
    },
    channel: {
      label: 'Open channel',
      heading: 'Bring the hard, unfinished thing.',
      body: 'Independent labs, researchers and teams that need the same discipline — write.',
      links: SOCIALS,
    },
    footer: { line: 'MAMAEV.COACH / SELF-DIRECTED NEOLAB', care: 'Care desk', colophon: 'Designed and built by the lab.' },
    projectsPage: {
      title: 'Projects — self-directed neolab',
      description: 'Projects of an independent lab: research, cooperation, a school, services and field notes.',
      label: 'Project index',
      heading: 'Projects',
      lead: 'Everything the lab shows to the outside. The internal contours — gateway, memory, fleet — serve these projects and are described inside them, not as separate showcases.',
      filterLabel: 'By field',
      fieldNames: { cooperation: 'Cooperation', research: 'Research', education: 'School', services: 'Services', tools: 'Tools', writing: 'Writing' },
      closedTag: 'private repo',
    },
  },
}

export function getNeolab(locale: Locale): NeolabContent {
  return neolab[locale]
}

/** Top-bar section links in order: Lab (home) first, then Efforts, Intent, Events, Blog (About menu follows). */
export function navItems(locale: Locale): { href: string; label: string }[] {
  const t = neolab[locale].nav
  const base = locale === 'en' ? '/en' : ''
  return [
    { href: `${base}/`, label: t.lab },
    { href: `${base}/projects/`, label: t.projects },
    { href: `${base}/intent/`, label: t.intent },
    { href: `${base}/events/`, label: t.events },
    { href: `${base}/blog/`, label: t.blog },
    { href: `${base}/colab/`, label: t.colab },
  ]
}
