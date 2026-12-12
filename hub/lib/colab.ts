import type { Locale } from './dictionaries'

// /colab/ — B2B-оффер «агентский инжиниринг».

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
  situations: { heading: string; items: string[] }
  servicesLabel: string
  servicesHeading: string
  services: ColabService[]
  cases: {
    heading: string
    labels: { problem: string; work: string; evidence: string }
    items: { title: string; problem: string; work: string; evidence: string; href: string; linkLabel: string }[]
  }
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
    situations: {
      heading: 'Когда к нам обращаются',
      items: [
        'Агентский прототип работает у автора, а команда пока не может запустить его самостоятельно.',
        'После каждого сбоя кто-то вручную перезапускает процесс и выясняет, на каком шаге он остановился.',
        'Запуск застопорился: команда ещё не договорилась, как проверить результат и что считать готовым к эксплуатации.',
      ],
    },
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
    cases: {
      heading: 'Кейсы лабы',
      labels: { problem: 'Задача', work: 'Что сделали', evidence: 'Что проверили' },
      items: [
        {
          title: 'ECHO',
          problem: 'Диктовать по-русски и по-английски, в том числе вперемешку, без отправки аудио в облако.',
          work: 'Собрали приложение, которое распознаёт речь на устройстве и вводит текст в активное окно.',
          evidence: 'Диктовка принимает оба языка в одной фразе. Для распознавания ей не нужен облачный сервис.',
          href: 'https://github.com/master5d/Echo',
          linkLabel: 'Документация ECHO на GitHub →',
        },
        {
          title: 'Vibe-Street',
          problem: 'Понять, выдерживает ли торговая гипотеза проверку на данных, которых команда не использовала для её настройки.',
          work: 'Собрали песочницу с проверками на отложенных данных и сравнением с плацебо.',
          evidence: 'Публичный реестр показывает вердикты и причины, по которым гипотезы прошли проверку или были отклонены.',
          href: '/projects/vibe-street/',
          linkLabel: 'Открыть реестр Vibe-Street →',
        },
      ],
    },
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
      body: 'За 30 минут бесплатно разберём один процесс и определим, что можно проверить первым и какой результат будет считаться успехом.',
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
    situations: {
      heading: 'When teams reach out',
      items: [
        'The agent prototype works for its creator, but the rest of the team can’t run it on their own.',
        'After every failure, someone has to restart the workflow by hand and figure out where it stopped.',
        'Launch has stalled because the team hasn’t agreed on how to verify the results or decide what’s ready for production.',
      ],
    },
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
    cases: {
      heading: 'Case studies from the lab',
      labels: { problem: 'Task', work: 'What we built', evidence: 'What we checked' },
      items: [
        {
          title: 'ECHO',
          problem: 'Dictate in Russian and English, even within one sentence, without sending audio to the cloud.',
          work: 'We built an app that recognizes speech on the device and types the result into the active window.',
          evidence: 'Dictation handles both languages in a single sentence. Speech recognition runs without a cloud service.',
          href: 'https://github.com/master5d/Echo',
          linkLabel: 'Read the ECHO docs on GitHub →',
        },
        {
          title: 'Vibe-Street',
          problem: 'Find out whether a trading hypothesis holds up on data the team didn’t use to tune it.',
          work: 'We built a sandbox that checks hypotheses on held-out data and compares them against placebos.',
          evidence: 'The public registry records the verdicts and explains why hypotheses passed or were rejected.',
          href: '/en/projects/vibe-street/',
          linkLabel: 'Open the Vibe-Street registry →',
        },
      ],
    },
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
      body: 'In a free 30-minute call, we’ll look at one workflow, decide what you can test first, and agree on what success would look like.',
      cta: '→ Discovery call',
      mailto: MAIL,
    },
  },
}

export function getColab(locale: Locale): ColabContent {
  return CONTENT[locale]
}
