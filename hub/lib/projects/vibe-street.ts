// Vibe-Street wiki — PUBLIC edition.
//
// Source: the internal edition in the private vibe-street repo
// (wiki/text/internal/*.md + src/wiki/sections.ts). The repo is private because of
// capital sums, positions, lane mandates and council memos; this edition carries
// none of them by construction:
//   - the constitution section describes the structure, not the owner's numbers;
//   - the equities section describes the guard chain, not the holdings;
//   - live-money and paper results are not quoted at all.
// The only data are the mechanism-registry verdicts (methodology), copied by
// scripts/sync-vibe-registry.mjs, and the list of core layers.
import type { Locale } from '../dictionaries'
import registry from './vibe-street.registry.json'

export type Verdict = 'survived' | 'dead' | 'refuted' | 'unprovable'

export interface RegistryRow {
  id: string
  mechanism: string
  family: string
  verdict: Verdict
  confidence: string | null
  why: string
}

export const REGISTRY = registry as { asOf: string; rows: RegistryRow[] }

export const VERDICT_ORDER: Verdict[] = ['survived', 'unprovable', 'refuted', 'dead']

export function registryCounts(rows: RegistryRow[] = REGISTRY.rows) {
  const verdicts: Record<Verdict, number> = { survived: 0, dead: 0, refuted: 0, unprovable: 0 }
  const families = new Map<string, number>()
  for (const r of rows) {
    verdicts[r.verdict] += 1
    families.set(r.family, (families.get(r.family) ?? 0) + 1)
  }
  return { total: rows.length, verdicts, familyCount: families.size }
}

/** Core layers of the repo (src/cores), as of the registry date. */
export const CORES: { name: string; ru: string; en: string }[] = [
  { name: 'data', ru: 'свечи и ставки финансирования', en: 'candles and funding rates' },
  { name: 'regime', ru: 'детектор режима (HMM и линзы)', en: 'regime detector (HMM and lenses)' },
  { name: 'smc', ru: 'следы крупных заявок на графике', en: 'footprints of large orders on the chart' },
  { name: 'derivs', ru: 'прокси гамма-экспозиции дилеров', en: 'dealer gamma-exposure proxy' },
  { name: 'flows', ru: 'поток стейблкоинов', en: 'stablecoin flows' },
  { name: 'onchain', ru: 'ончейн-линзы', en: 'on-chain lenses' },
  { name: 'sandbox', ru: 'песочница с контрактом честности', en: 'sandbox with the honesty contract' },
  { name: 'corpus', ru: 'библиотека инвест-книг как опора советника', en: 'investment-book library grounding the advisor' },
  { name: 'advisory', ru: 'советующий слой поверх ядер', en: 'advisory layer on top of the cores' },
  { name: 'clmm', ru: 'концентрированная ликвидность (бумага)', en: 'concentrated liquidity (paper)' },
  { name: 'equities', ru: 'полоса акций: только продажа, под мандатом', en: 'equities lane: sell-only, under mandate' },
  { name: 'cold', ru: 'холодное хранение: только наблюдение', en: 'cold storage: watch-only' },
]

export interface WikiSection {
  id: string
  title: string
  paragraphs: string[]
}

export interface WikiCopy {
  title: string
  description: string
  back: string
  edition: string
  editionNote: string
  facts: { label: string; value: string }[]
  tocLabel: string
  sections: WikiSection[]
  registry: {
    label: string
    caption: string
    verdictNames: Record<Verdict, string>
    columns: { mechanism: string; family: string; verdict: string; why: string }
    langNote: string
    filterAll: string
    modelLabel: string
    legend: string[]
  }
  coresLabel: string
}

export function vibeStreetWiki(locale: Locale): WikiCopy {
  const c = registryCounts()
  const v = c.verdicts
  const asOf = REGISTRY.asOf
  if (locale === 'en') {
    return {
      title: 'Vibe-Street — wiki',
      description: 'Public edition of the Vibe-Street wiki: deterministic research cores for finance agents, an honesty contract for strategies and a registry of judged hypotheses.',
      back: '← Projects',
      edition: 'Public edition',
      editionNote: `The internal edition of this wiki carries positions and sums; this one does not. The repository is private. The only numbers here are registry verdicts as of ${asOf}.`,
      facts: [
        { label: 'Field', value: 'Research / finance agents' },
        { label: 'Years', value: '2026 — present' },
        { label: 'Phases', value: '35 specs' },
        { label: 'Registry', value: `${c.total} hypotheses` },
      ],
      tocLabel: 'Contents',
      sections: [
        {
          id: 'what',
          title: 'What it is',
          paragraphs: [
            'Vibe-Street is the single surface of the lab’s finance agents. Its base is a set of deterministic research cores for the crypto market: candles and funding rates, a regime detector, footprints of large orders on the chart, a dealer gamma-exposure proxy and stablecoin flows. Each core computes the same thing for the same inputs, so its conclusions can be reproduced and checked.',
            'Advisory layers sit on top: a model reads already-computed facts and proposes wording, but it never enters the money path. The rule is hard: a language model makes no execution decisions, and the executor imports neither the advisor nor the model gateway. A separate sandbox runs strategies through an honesty contract — no look-ahead, an out-of-sample window, a correction for the number of variants tried, and a sensitivity check.',
            'Trading is built as a chain of permissions — mandate, arming and a kill switch — and is off by default. The rest of this page explains how the project decides what to believe, and names honestly what it does not yet know.',
          ],
        },
        {
          id: 'constitution',
          title: 'The constitution',
          paragraphs: [
            'The constitution is a document with the owner’s numbers that bounds everything the executor can do. Capital is split into buckets; for each one the owner sets a goal, a target share, a drift corridor, allowed liquidity levels and a drawdown limit. The agent never proposes or fills in those values: while a field is empty, the revision cannot be signed.',
            'Trading lanes are bound to buckets, each with a limit per order and per day. A live mandate cannot exceed its lane, and growth after a rule change goes through a cool-off period. The numbers themselves belong to the internal edition and are not published.',
          ],
        },
        {
          id: 'funnel',
          title: 'How an idea is born and dies',
          paragraphs: [
            'The core story of the project is the mechanism registry. Every hypothesis about making money is recorded with a family, a verdict and a reason, and goes through the same judging checks: an out-of-sample window after an embargo, a placebo null, a correction for the number of variants tried, and parameter sensitivity. The criterion is set before the data arrives, so a verdict cannot be fitted to the result.',
            `As of ${asOf} the registry holds ${c.total} entries across ${c.familyCount} recorded families. Dead: ${v.dead}; refuted: ${v.refuted}; unprovable (too few trades to conclude): ${v.unprovable}; survived: ${v.survived}. Most hypotheses fail, and that is the expected outcome of an honest check, not a malfunction.`,
            'The survivors are mostly trend strategies that work more as drawdown-avoidance machines than as sources of excess return, and several are correlated with each other, so there are fewer independent bets than rows. Surviving the sandbox is therefore not a licence to touch money: the next barrier is a forward test on paper.',
          ],
        },
        {
          id: 'regime',
          title: 'Market regimes',
          paragraphs: [
            'A market regime is read through several independent lenses. A hidden Markov model over returns says which state an instrument is in; the funding rate shows leverage skew; stablecoin flows show liquidity coming in or out; a search for liquidity sweeps and price gaps gives a contrarian read of market structure. A final regime is issued only when the lenses agree and confidence stays above a set floor.',
            'A separate meter catches regime breaks, and there is a liquidity regime as well. Both were tested as trading rules and got “unprovable” or “dead”, so on the dashboard they describe the market rather than signal a trade.',
          ],
        },
        {
          id: 'forward',
          title: 'Forward on paper',
          paragraphs: [
            'Forward is a test forward in time: surviving strategies keep a paper journal of intentions, and every new scan compares the real price with the recorded decision. The result is a paper result only; live money is never mixed into it.',
            'The unit of proof is days in the market, not calendar days: a strategy that sits out for weeks gathers no data. A “ready” verdict counts only with a positive result after friction — the real gap between the order price and the fill — and that rule was set before the data. The first live forward verdict, on an ETH breakout strategy, was “dead”.',
          ],
        },
        {
          id: 'clmm',
          title: 'Concentrated liquidity',
          paragraphs: [
            'CLMM is providing liquidity in a narrow price range of a pool on the Base network. The project tests the idea on paper: a pre-registered family of configurations with different range widths, fees accrued from the pool’s own counters. The comparison is against simply holding the assets, because the main risk of such a position is impermanent loss when price moves.',
            'A verdict is issued when the pre-registered observation period ends; until then the dashboard shows how many days have been collected rather than a chart.',
          ],
        },
        {
          id: 'equities',
          title: 'Equities and cold storage',
          paragraphs: [
            'The equities lane is sell-only and works only for a security that has a mandate: the project exits a position in tranches rather than investing. An order goes through a broker preview, is confirmed by the owner and reconciled against the broker’s report afterwards; mandate and arming bound the quantity per order and per day, and the exchange session is checked against a calendar.',
            'Cold storage is watch-only: addresses and lots are read without access to keys, a failed balance read shows as an error rather than a zero, and these cards have no buttons that move money. Holdings are named only in the internal edition.',
          ],
        },
        {
          id: 'ops',
          title: 'Deployment and operations',
          paragraphs: [
            'Production lives on a small node of the lab fleet under a supervisor that brings the daemon back after a crash, so a restart is ending the process by its id, not admin rights. An update is a fast-forward-only pull, a clean dependency install and a build; the working tree in production must stay clean.',
            'Health is checked by a request to a status endpoint, not by the exit code of a remote shell: the access shell always returns success, so a check by code would be open. The book corpus travels to the node as a file and never enters the repository, for copyright reasons.',
            'The order path: a mandate is signed by a separate command, arming is limited in time and number of orders, and the kill switch is a sticky file that is removed only deliberately, with a recorded reason. Deploys and restarts never create an arming.',
          ],
        },
        {
          id: 'unknown',
          title: 'What we do not know',
          paragraphs: [
            `Of the judged mechanisms ${v.survived} of ${c.total} survived, and even for the survivors excess return is not proven: trend strategies on BTC and ETH protect against drawdown more than they earn. Forward and CLMM results are on paper, and their transfer to live money is not guaranteed.`,
            'It is unknown how the market will behave outside the sample history, how much friction at real volumes differs from what was measured, and how many independent bets hide behind correlated strategies. Only observation time closes these questions — not one more backtest.',
          ],
        },
      ],
      registry: {
        label: 'Mechanism registry',
        caption: `${c.total} hypotheses as of ${asOf}. Each row is a verdict of the honesty contract, not an investment result.`,
        verdictNames: { survived: 'survived', unprovable: 'unprovable', refuted: 'refuted', dead: 'dead' },
        columns: { mechanism: 'Mechanism', family: 'Family', verdict: 'Verdict', why: 'Why' },
        langNote: 'The registry is kept in research shorthand; here each row is retold in plain words.',
        filterAll: 'All',
        modelLabel: 'idea proposed by a model',
        legend: [
          'Survived — passed every check. That is not yet money: next comes a forward test on future data.',
          'Unprovable — too few trades to tell skill from luck.',
          'Refuted — the idea itself was shown wrong.',
          'Dead — the checks were run and failed.',
        ],
      },
      coresLabel: 'Core layers',
    }
  }
  return {
    title: 'Vibe-Street — wiki',
    description: 'Публичная редакция wiki Vibe-Street: детерминированные ядра исследования для фин-агентов, контракт честности для стратегий и реестр проверенных гипотез.',
    back: '← Проекты',
    edition: 'Публичная редакция',
    editionNote: `Во внутренней редакции этой wiki есть позиции и суммы, в этой — нет. Репозиторий закрыт. Единственные числа здесь — вердикты реестра на ${asOf}.`,
    facts: [
      { label: 'Поле', value: 'Исследование / фин-агенты' },
      { label: 'Годы', value: '2026 — сейчас' },
      { label: 'Фазы', value: '35 спек' },
      { label: 'Реестр', value: `${c.total} гипотез` },
    ],
    tocLabel: 'Содержание',
    sections: [
      {
        id: 'what',
        title: 'Что это',
        paragraphs: [
          'Vibe-Street — единая поверхность финансовых агентов лаборатории. Основа — детерминированные ядра исследования крипторынка: загрузка свечей и ставок финансирования, детектор режима, поиск следов крупных заявок на графике, прокси гамма-экспозиции дилеров и поток стейблкоинов. Каждое ядро считает одно и то же при одинаковых входах, поэтому его выводы можно воспроизвести и проверить.',
          'Поверх ядер стоят советующие слои: модель читает уже посчитанные факты и предлагает формулировки, но в путь денег не входит. Правило проекта жёсткое: языковая модель не принимает решений об исполнении, а исполнитель не импортирует ни советника, ни шлюз к моделям. Отдельная песочница прогоняет стратегии через контракт честности: без заглядывания в будущее, с внешней выборкой, с поправкой на перебор вариантов и проверкой чувствительности.',
          'Торговля устроена как цепочка разрешений — мандат, взвод и аварийный останов — и по умолчанию выключена. Ниже — как проект решает, чему верить, и что он честно называет неизвестным.',
        ],
      },
      {
        id: 'constitution',
        title: 'Конституция',
        paragraphs: [
          'Конституция — документ с числами владельца, который ограничивает всё, что умеет исполнитель. Капитал делится на корзины; для каждой владелец задаёт цель, целевую долю, коридор отклонения, допустимые уровни ликвидности и предел просадки. Агент значений не предлагает и не подставляет: пока поле не заполнено владельцем, ревизия не подписывается.',
          'Торговые полосы привязаны к корзинам, у каждой — предел на заявку и в день. Мандат живой операции не может выйти за предел своей полосы, а рост после изменения правил проходит через период охлаждения. Сами числа — во внутренней редакции и не публикуются.',
        ],
      },
      {
        id: 'funnel',
        title: 'Как рождается и умирает идея',
        paragraphs: [
          'Главный рассказ проекта — реестр механизмов. Каждая гипотеза о заработке записывается с семейством, вердиктом и причиной, а затем проходит одинаковые судейские проверки: внешняя выборка после эмбарго, плацебо-нуль, поправка на число испробованных вариантов и чувствительность к параметрам. Критерий задаётся до появления данных, поэтому подогнать вердикт под результат нельзя.',
          `На ${asOf} в реестре записей: ${c.total}, записанных семейств: ${c.familyCount}. Отвергнуто: ${v.dead}, опровергнуто: ${v.refuted}, недоказуемо (не хватает сделок для вывода): ${v.unprovable}, выжили: ${v.survived}. Большинство гипотез не прошло, и это ожидаемый результат честной проверки, а не поломка.`,
          'Выжившие — в основном трендовые стратегии, которые работают скорее как машины недопущения просадки, чем как источники избыточной доходности, а несколько из них коррелируют между собой, так что независимых ставок меньше, чем строк реестра. Поэтому выживание в песочнице не равно допуску к деньгам: следующий барьер — форвард-тест на бумаге.',
        ],
      },
      {
        id: 'regime',
        title: 'Режимы рынка',
        paragraphs: [
          'Режим рынка определяют несколько независимых линз. Скрытая марковская модель по доходностям отвечает, в каком состоянии сейчас инструмент; ставка финансирования показывает перекос плеча; поток стейблкоинов — приток или отток ликвидности; поиск сбора ликвидности и разрывов в цене даёт контрарное чтение структуры рынка. Итоговый режим выдаётся только когда линзы согласны, а уверенность не опускается ниже заданного порога.',
          'Отдельный измеритель ловит ломку режима, а ещё есть ликвидный режим. Оба проверялись как торговые правила и получили вердикт «недоказуемо» или «отвергнуто», поэтому на дашборде они служат описанием рынка, а не сигналом к сделке.',
        ],
      },
      {
        id: 'forward',
        title: 'Форвард на бумаге',
        paragraphs: [
          'Форвард — проверка вперёд по времени: выжившие стратегии ведут бумажный журнал намерений, а каждый новый скан сравнивает реальную цену с записанным решением. Результат здесь только бумажный: живые деньги в него не смешиваются.',
          'Единица доказательства — дни в рынке, а не календарные: стратегия, которая неделями стоит вне позиции, не набирает данных. Вердикт «готово» засчитывается лишь при положительном результате после трения — реальной разницы между ценой заявки и ценой исполнения, — и правило задано до появления данных. Первый живой вердикт форварда — пробойная стратегия на ETH — «отвергнуто».',
        ],
      },
      {
        id: 'clmm',
        title: 'Концентрированная ликвидность',
        paragraphs: [
          'CLMM — предоставление ликвидности в узком ценовом диапазоне пула на сети Base. Проект проверяет идею на бумаге: предрегистрированное семейство конфигураций с разной шириной диапазона, комиссии начисляются по счётчикам самого пула. Сравнение идёт с простым удержанием активов, потому что главный риск такой позиции — непостоянные потери при движении цены.',
          'Вердикт выносится по истечении предрегистрированного срока наблюдения; до этого дашборд показывает, сколько дней набрано, а не график.',
        ],
      },
      {
        id: 'equities',
        title: 'Акции и холодное хранение',
        paragraphs: [
          'Полоса акций работает только на продажу и только для бумаги, на которую выдан мандат: проект выводит позицию траншами, а не вкладывается. Заявка проходит предпросмотр у брокера, подтверждается владельцем и сверяется с отчётом брокера задним числом; мандат и взвод ограничивают количество на заявку и в день, а сессия биржи проверяется по календарю.',
          'Холодное хранение — только наблюдение: адреса и лоты читаются без доступа к ключам, провал чтения баланса показывается ошибкой, а не нулём, кнопок в сторону денег в этих карточках нет. Позиции названы только во внутренней редакции.',
        ],
      },
      {
        id: 'ops',
        title: 'Деплой и эксплуатация',
        paragraphs: [
          'Прод живёт на небольшом узле флота лабы под менеджером, который поднимает демон заново после падения, поэтому рестарт — это снятие процесса по его номеру, а не права администратора. Обновление — вытягивание кода только перемоткой вперёд, чистая установка зависимостей и сборка; рабочее дерево на проде обязано оставаться чистым.',
          'Здоровье проверяется запросом к точке состояния, а не кодом возврата удалённой оболочки: оболочка доступа возвращает успех всегда, и проверка по коду была бы открытой. Корпус книг едет на узел только файлом и в репозиторий не попадает по причине авторских прав.',
          'Цепочка отправки заявок: мандат подписывается отдельной командой, взвод ограничен по времени и числу заявок, а аварийный останов — липкий файл, который снимается только осознанно, с записью причины. Деплой и рестарт взвод не создают.',
        ],
      },
      {
        id: 'unknown',
        title: 'Что мы не знаем',
        paragraphs: [
          `Из проверенных механизмов выжили ${v.survived} из ${c.total}, и даже у выживших избыточная доходность не доказана: трендовые стратегии на BTC и ETH скорее защищают от просадки, чем зарабатывают. Результаты форварда и CLMM бумажные, и перенос на живые деньги не гарантирован.`,
          'Неизвестно, как поведёт себя рынок вне истории выборки, насколько трение на реальных объёмах отличается от замеренного и сколько независимых ставок скрывается за коррелированными стратегиями. Эти вопросы закрывает только время наблюдения, а не ещё один бэктест.',
        ],
      },
    ],
    registry: {
      label: 'Реестр механизмов',
      caption: `${c.total} гипотез на ${asOf}. Каждая строка — вердикт контракта честности, а не инвестиционный результат.`,
      verdictNames: { survived: 'выжила', unprovable: 'недоказуемо', refuted: 'опровергнута', dead: 'отвергнута' },
      columns: { mechanism: 'Механизм', family: 'Семейство', verdict: 'Вердикт', why: 'Почему' },
      langNote: 'Сам реестр ведётся по-английски исследовательской скорописью; здесь каждая строка пересказана простыми словами.',
      filterAll: 'Все',
      modelLabel: 'идею предложила модель',
      legend: [
        'Выжила — прошла все проверки. Это ещё не деньги: дальше форвард-тест на будущих данных.',
        'Недоказуемо — сделок слишком мало, чтобы отличить умение от везения.',
        'Опровергнута — сама идея оказалась неверной.',
        'Отвергнута — проверки прогнали, и она их не прошла.',
      ],
    },
    coresLabel: 'Слои ядер',
  }
}
