import type { Locale } from './dictionaries'

// /colab/ — B2B-оффер «агентский инжиниринг». Перенесён из бывшего mentor.mamaev.coach (без кейсов).

export interface ColabService {
  label: string
  title: string
  body: string
  deliverable: string
  duration: string
  href?: string
  hrefLabel?: string
}

export interface ColabContent {
  eyebrow: string
  titleLines: string[]
  subtitleLead: string
  subtitleBold: string
  subtitleTail: string
  ctaPrimary: string
  ctaSecondary: { label: string; href: string }
  servicesLabel: string
  servicesHeading: string
  services: ColabService[]
  processLabel: string
  processHeading: string
  process: [string, string][]
  contact: { heading: string; body: string; cta: string; mailto: string }
}

const MAIL = 'mailto:sasha@mamaev.coach?subject=Agent%20engineering%20inquiry'

const CONTENT: Record<Locale, ColabContent> = {
  ru: {
    eyebrow: '⚙  AI Solution Architect · агентский инжиниринг для бизнеса',
    titleLines: ['Когда промпт', 'перестаёт', 'работать'],
    subtitleLead: 'Проектирую и собираю ',
    subtitleBold: 'production agent-системы',
    subtitleTail: ': оркестрация, observability, fallback-маршрутизация, recovery. Не «один большой промпт» — инженерная архитектура с верификацией и трейсами.',
    ctaPrimary: '→ Discovery call',
    ctaSecondary: { label: '⬡ Открытый курс', href: 'https://ai.synergify.com' },
    servicesLabel: '// services',
    servicesHeading: 'Четыре формата работы',
    services: [
      {
        label: '01',
        title: 'Audit & Spec',
        body: 'Карта твоих ручных процессов → архитектурная спецификация агент-системы. Включает декомпозицию на AI/Tool/Code узлы, ROI-оценку.',
        deliverable: 'Implementation-ready spec',
        duration: '~2 недели',
      },
      {
        label: '02',
        title: 'Build & Ship',
        body: 'Реализация pipeline на n8n / Claude Code / custom backend. CI/CD, observability через Langfuse, fallback-маршруты на LLM, alerting.',
        deliverable: 'Production-ready system',
        duration: '~6 недель',
      },
      {
        label: '03',
        title: 'Embed Engineer',
        body: 'Работаю part-time как embedded agent engineer в команде. Помогаю проектировать, ревьюить, бить production-fires.',
        deliverable: 'Continuous capacity',
        duration: 'monthly retainer',
      },
      {
        label: '04',
        title: 'Practice OS — для частной практики',
        body: 'Формат для соло-практиков (терапевты, коучи, целители): диагностика того, как ты работаешь с AI сейчас — чужие инструменты, личная практика или суверенная практика, — и сборка твоей Practice OS: память, база знаний, помощники и ритуалы твоего дела. 1:1, офлайн в Нашвилле (The Healing Society) или удалённо.',
        deliverable: 'Работающая Practice OS на твоих файлах и задачах + план самостоятельного развития',
        duration: 'формат и объём обсуждаем на discovery call',
        href: 'https://mamaev.coach/blog/assembly-point/',
        hrefLabel: 'Манифест подхода: «Точка сборки» →',
      },
    ],
    processLabel: '// process',
    processHeading: 'Как работаем',
    process: [
      ['01', 'Discovery call (30 мин, бесплатно)'],
      ['02', 'Workshop: декомпозиция задачи, scope, acceptance criteria'],
      ['03', 'Spec → твой человек или я строим'],
      ['04', 'Build sprints с weekly check-ins'],
      ['05', 'Handover + observability + runbook'],
    ],
    contact: {
      heading: 'Начнём с разговора',
      body: '30 минут чтобы понять задачу и есть ли смысл работать вместе. Без воды, без слайдов.',
      cta: '→ Discovery call',
      mailto: MAIL,
    },
  },
  en: {
    eyebrow: '⚙  AI Solution Architect · agent engineering for business',
    titleLines: ['When the prompt', 'stops', 'working'],
    subtitleLead: 'I design and build ',
    subtitleBold: 'production agent systems',
    subtitleTail: ': orchestration, observability, fallback routing, recovery. Not "one big prompt" — engineering architecture with verification and traces.',
    ctaPrimary: '→ Discovery call',
    ctaSecondary: { label: '⬡ Open course', href: 'https://ai.synergify.com/en/' },
    servicesLabel: '// services',
    servicesHeading: 'Four engagement formats',
    services: [
      {
        label: '01',
        title: 'Audit & Spec',
        body: 'Map your manual processes → architectural spec for an agent system. Includes AI/Tool/Code node decomposition and ROI assessment.',
        deliverable: 'Implementation-ready spec',
        duration: '~2 weeks',
      },
      {
        label: '02',
        title: 'Build & Ship',
        body: 'Pipeline implementation on n8n / Claude Code / custom backend. CI/CD, observability via Langfuse, LLM fallback routes, alerting.',
        deliverable: 'Production-ready system',
        duration: '~6 weeks',
      },
      {
        label: '03',
        title: 'Embed Engineer',
        body: 'Part-time embedded agent engineer with your team. Help with design, reviews, fighting production fires.',
        deliverable: 'Continuous capacity',
        duration: 'monthly retainer',
      },
      {
        label: '04',
        title: 'Practice OS — for private practice',
        body: 'A format for solo practitioners (therapists, coaches, healers): a diagnosis of how you work with AI today — borrowed tools, personal practice, or sovereign practice — and the assembly of your Practice OS: the memory, knowledge base, helpers and rituals of your work. 1:1, in person in Nashville (The Healing Society) or remote.',
        deliverable: 'A working Practice OS on your own files and tasks + a plan to grow it yourself',
        duration: 'format and scope discussed on a discovery call',
        href: 'https://mamaev.coach/en/blog/assembly-point/',
        hrefLabel: 'The manifesto: “The Assembly Point” →',
      },
    ],
    processLabel: '// process',
    processHeading: 'How we work',
    process: [
      ['01', 'Discovery call (30 min, free)'],
      ['02', 'Workshop: task decomposition, scope, acceptance criteria'],
      ['03', 'Spec → your team or I implement'],
      ['04', 'Build sprints with weekly check-ins'],
      ['05', 'Handover + observability + runbook'],
    ],
    contact: {
      heading: 'Let’s start with a conversation',
      body: '30 minutes to understand the task and whether it makes sense to work together. No fluff, no slides.',
      cta: '→ Discovery call',
      mailto: MAIL,
    },
  },
}

export function getColab(locale: Locale): ColabContent {
  return CONTENT[locale]
}
