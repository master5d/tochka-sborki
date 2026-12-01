// Plain-language retelling of the public mechanism registry
// (vibe-street.registry.json). The registry itself is written by the research
// agents in shorthand (IR, DSR, OOS, CI); this file is what the page shows.
// Every registry id must have an entry here — the test fails otherwise, so a
// new row from scripts/sync-vibe-registry.mjs cannot reach the page untold.
import type { Locale } from '../dictionaries'

export interface PlainText {
  name: string
  why: string
}

type Bilingual = Record<Locale, PlainText>

export const FAMILY_NAMES: Record<string, Record<Locale, string>> = {
  'composite-gate': { ru: 'составной фильтр', en: 'composite gate' },
  'hmm-regime': { ru: 'режимы рынка', en: 'market regimes' },
  'smc-sweep': { ru: 'охота за стопами', en: 'stop hunts' },
  'mean-reversion': { ru: 'возврат к среднему', en: 'mean reversion' },
  reversion: { ru: 'возврат к среднему', en: 'mean reversion' },
  'reversion-volume': { ru: 'возврат к среднему + объём', en: 'mean reversion + volume' },
  'trend-following': { ru: 'следование тренду', en: 'trend following' },
  trend: { ru: 'тренд', en: 'trend' },
  'trend-volume': { ru: 'тренд + объём', en: 'trend + volume' },
  momentum: { ru: 'импульс', en: 'momentum' },
  breakout: { ru: 'пробой', en: 'breakout' },
  'volatility-breakout': { ru: 'пробой', en: 'breakout' },
  'breakout-volume': { ru: 'пробой + объём', en: 'breakout + volume' },
  'volume-filter': { ru: 'фильтр объёма', en: 'volume filter' },
  'regime-break': { ru: 'аномальные дни', en: 'anomalous days' },
  'liquidity-regime': { ru: 'ликвидность стейблкоинов', en: 'stablecoin liquidity' },
  'regime-rotation': { ru: 'ротация секторов', en: 'sector rotation' },
  'cross-asset-risk-gate': { ru: 'риск-фильтр по другому активу', en: 'cross-asset risk filter' },
  'exit-rule': { ru: 'правило выхода', en: 'exit rule' },
}

export const CONFIDENCE_NAMES: Record<string, Record<Locale, string>> = {
  high: { ru: 'уверенность высокая', en: 'high confidence' },
  medium: { ru: 'уверенность средняя', en: 'medium confidence' },
  low: { ru: 'уверенность низкая', en: 'low confidence' },
}

// Shared verdicts for the rows whose idea came from a language model.
const LLM_SURVIVED: Bilingual = {
  ru: { name: '', why: 'Прошла все проверки, но на одном инструменте. Идею предложила модель, которая могла видеть эти годы при обучении, поэтому честно судить её может только форвард-тест на будущих данных. Давать ли ей деньги, решает владелец.' },
  en: { name: '', why: 'Passed every check, but on one instrument. The idea came from a model that may have seen these years in training, so only a forward test on future data can judge it fairly. Whether it gets money is the owner’s call.' },
}
const LLM_LUCKY: Bilingual = {
  ru: { name: '', why: 'На истории выглядела неплохо, но вариантов перебрали больше сотни. С поправкой на число попыток результат неотличим от везения.' },
  en: { name: '', why: 'Looked decent on history, but more than a hundred variants were tried. Corrected for the number of attempts, the result is indistinguishable from luck.' },
}
const LLM_NEVER_FIRED: Bilingual = {
  ru: { name: '', why: 'Ни одной сделки за весь период — судить не по чему. Похоже, условие недостижимо: цена закрытия сравнивается с максимумом, в который входит сегодняшний день.' },
  en: { name: '', why: 'Not a single trade over the whole period, so there is nothing to judge. The condition looks unreachable: the close is compared with a high that includes the same day.' },
}

function llm(base: Bilingual, ru: string, en: string): Bilingual {
  return { ru: { name: ru, why: base.ru.why }, en: { name: en, why: base.en.why } }
}

export const REGISTRY_PLAIN: Record<string, Bilingual> = {
  'composite-agreement-gate': {
    ru: { name: 'Торговать, только когда все четыре линзы согласны', why: 'Согласие случается редко: 4–6 сделок на инструмент за всю историю. Даже сложив пять рынков, получили 38 сделок и половину угаданных — как монетка. Ни одна настройка не обогнала простое удержание.' },
    en: { name: 'Trade only when all four lenses agree', why: 'Agreement is rare: 4–6 trades per instrument over the whole history. Pooling five markets gave 38 trades and half of them right — a coin flip. No setting beat simply holding.' },
  },
  'composite-gate-4h-bars': {
    ru: { name: 'Тот же фильтр на 4-часовых свечах, чтобы набрать сделок', why: 'Фильтр торгует сменой режима рынка, а режим меняется по календарю, а не по числу свечей. В шесть раз больше свечей не дали в шесть раз больше сделок.' },
    en: { name: 'The same gate on 4-hour candles, to get more trades', why: 'The gate trades changes of market regime, and regimes change by the calendar, not by the number of candles. Six times the candles did not give six times the trades.' },
  },
  'hmm-regime-wf': {
    ru: { name: 'Детектор режима рынка как самостоятельный трейдер', why: 'Провалил проверки и в варианте «только покупка», и с шортами. Позже в оценке нашли ошибку и всё пересчитали — вердикт не изменился.' },
    en: { name: 'The market-regime detector as a standalone trader', why: 'Failed the checks both long-only and with shorts. A bug in the evaluation was found later and everything was rerun — the verdict stayed.' },
  },
  'smc-contrarian-sweep': {
    ru: { name: 'Входить против толпы после «снятия стопов»', why: 'Угадывала чаще монетки — 60% сделок в плюс. Но выигрыши мелкие, редкие проигрыши крупные, а остальное съедают комиссии: в сумме минус во всех 10 вариантах.' },
    en: { name: 'Fade the crowd after a stop hunt', why: 'Right more often than a coin — 60% of trades in profit. But the wins are small, the rare losses are large and fees eat the rest: a net loss in all 10 variants.' },
  },
  'rsi-reversion': {
    ru: { name: 'Покупать перепроданность по RSI, выходить на середине', why: 'Ни одного выжившего варианта ни на крипте с 2017 года, ни на акциях. Сделок было достаточно (176–337), преимущества — нет.' },
    en: { name: 'Buy RSI oversold, exit at the midline', why: 'Not one surviving variant on crypto since 2017 or on stocks. There were enough trades (176–337) and no edge.' },
  },
  'bollinger-reversion': {
    ru: { name: 'Покупать у нижней полосы Боллинджера', why: 'Ноль выживших на крипте и акциях. Вместе с RSI это закрывает весь класс «купи упавшее, жди отскока»: его отвергли данные, а не нехватка сделок.' },
    en: { name: 'Buy at the lower Bollinger band', why: 'Zero survivors on crypto and stocks. Together with RSI this closes the whole “buy the dip, wait for the bounce” class: the data rejected it, not a lack of trades.' },
  },
  'macd-cross': {
    ru: { name: 'Пересечение линий MACD', why: 'Прошла на BTC и ETH, но это тот же тренд с другим спусковым крючком. Она движется вместе с уже выжившими трендовыми стратегиями, поэтому отдельной ставкой не считается.' },
    en: { name: 'MACD line cross', why: 'Passed on BTC and ETH, but it is the same trend with a different trigger. It moves together with the trend strategies that already survived, so it does not count as a separate bet.' },
  },
  'anomaly-stand-aside': {
    ru: { name: 'Отходить в сторону в аномальные дни', why: 'Ноль из пяти. Просадки складываются из множества обычных красных дней, а детектор выбросов их не видит: стратегия теряла почти столько же, сколько простое удержание.' },
    en: { name: 'Step aside on anomalous days', why: 'Zero of five. Drawdowns are made of many ordinary red days, and an outlier detector cannot see them: the strategy lost almost as much as simply holding.' },
  },
  'liquidity-regime': {
    ru: { name: 'Держать, пока растёт предложение стейблкоинов', why: 'На новых данных результат положительный на всех пяти рынках, но за 8 лет всего 16–27 сделок — слишком мало, чтобы отличить от везения. Ждёт данных.' },
    en: { name: 'Hold while stablecoin supply grows', why: 'Positive on new data in all five markets, but only 16–27 trades in 8 years — too few to tell from luck. Waiting for data.' },
  },
  'regime-rotation-sw-hw': {
    ru: { name: 'Софт — в застой, железо — в рост (ротация акций)', why: 'Ноль из 106. Контрольный вариант «наоборот» сработал лучше самой гипотезы. Весь сигнал давал обычный 200-дневный фильтр тренда, и на новых данных он везде в минусе.' },
    en: { name: 'Software in a flat market, hardware in a rising one (stock rotation)', why: 'Zero of 106. The reversed control did better than the hypothesis itself. All the signal came from a plain 200-day trend filter, and on new data it lost everywhere.' },
  },
  'trend-following-equity-indices': {
    ru: { name: 'Следование тренду на индексах США (SPY, QQQ, IWM, DIA)', why: 'Ноль выживших из 106 проверок. Просадку режет вдвое, но зарабатывает меньше, чем просто держать индекс, и на новых данных проигрывает на каждом.' },
    en: { name: 'Trend following on US index ETFs (SPY, QQQ, IWM, DIA)', why: 'Zero survivors in 106 checks. It halves the drawdown but earns less than simply holding the index, and loses on every one on new data.' },
  },
  'trend-following-crypto-alts': {
    ru: { name: 'Следование тренду на SOL, XRP, DOGE', why: 'XRP не выдержал поправки на число испробованных вариантов. SOL идеально подогнался под прошлое и развернулся в минус на новых данных. Остальные проигрывали уже на истории.' },
    en: { name: 'Trend following on SOL, XRP, DOGE', why: 'XRP did not survive the correction for the number of variants tried. SOL fitted the past perfectly and turned negative on new data. The rest lost already on history.' },
  },
  'trend-following-eth-btc': {
    ru: { name: 'Следование тренду на ETH и BTC', why: '4 варианта из 70 прошли все семь проверок. Но три ETH-варианта почти одинаковы, так что независимых ставок около двух. Это машина «вовремя выйти из падения», а не источник сверхдоходности. Переведены в форвард-тест на бумаге.' },
    en: { name: 'Trend following on ETH and BTC', why: '4 of 70 variants passed all seven checks. But the three ETH variants are nearly identical, so there are about two independent bets. It is a “get out of the fall in time” machine, not a source of excess return. Moved to a paper forward test.' },
  },
  'eth-donchian-forward': {
    ru: { name: 'Форвард-тест канала Дончиана на ETH', why: 'Первый вердикт по будущим данным, которых стратегия не видела: −2% за 22 шага, по правилу дрейфа — отвергнута.' },
    en: { name: 'Forward test of the Donchian channel on ETH', why: 'The first verdict on future data the strategy had never seen: −2% over 22 steps, rejected by the drift rule.' },
  },
  'btc-risk-overlay-on-eth': {
    ru: { name: 'Держать ETH, но выходить, когда рискованно на BTC', why: 'Провалила 2 из 4 заранее заявленных проверок: случайные фильтры работали почти так же, а простая 200-дневная средняя снижала просадку сильнее.' },
    en: { name: 'Hold ETH, but step out when BTC looks risky', why: 'Failed 2 of 4 checks declared in advance: random filters did almost as well, and a plain 200-day average cut the drawdown more.' },
  },
  'funding-overheat-exit': {
    ru: { name: 'Выходить, когда ставка финансирования перегрета', why: 'Правило ни разу не сработало: с середины 2024 года перегрева финансирования не было. Судить не о чем.' },
    en: { name: 'Exit when the funding rate overheats', why: 'The rule never fired: there has been no funding overheat since mid-2024. Nothing to judge yet.' },
  },
  'atr-trailing-exit': {
    ru: { name: 'Скользящий стоп по волатильности поверх выживших', why: 'Не прошёл ни на одной из четырёх стратегий. Просадку уменьшал на 2–8% — столько же даёт случайное сокращение позиции.' },
    en: { name: 'A volatility trailing stop on top of the survivors', why: 'Failed on all four strategies. It cut the drawdown by 2–8% — the same as cutting the position at random.' },
  },
  'onchain-daa-lens': {
    ru: { name: 'Число активных адресов как четвёртая линза фильтра', why: 'Нечем измерить: составной фильтр делает 1–5 сделок на новых данных — меньше, чем требует заранее заявленное правило.' },
    en: { name: 'Daily active addresses as the gate’s fourth lens', why: 'Nothing to measure with: the composite gate makes 1–5 trades on new data — fewer than the rule declared in advance requires.' },
  },
  'macd-cross-warm-oos-2026-10': {
    ru: { name: 'MACD, перепроверенный по обновлённому методу', why: 'После ревизии метода прошла на BTC, ETH, SOL и DOGE. Но перелом дал сдвиг начала проверочного окна, а не сама стратегия: результат зависит от окна и движется вместе с трендовыми. Дальше — только через форвард-тест.' },
    en: { name: 'MACD re-judged under the revised method', why: 'After the method revision it passed on BTC, ETH, SOL and DOGE. But the flip came from moving the start of the test window, not from the strategy: the result depends on the window and moves with the trend strategies. Forward test only from here.' },
  },

  'prop:ETH-USDT:r1:1': llm(LLM_SURVIVED, 'Цена выше 50-дневной средней (ETH)', 'Price above the 50-day average (ETH)'),
  'prop:ETH-USDT:r3:2': llm(LLM_SURVIVED, 'Пересечение средних 10 и 20 дней (ETH)', '10- and 20-day average cross (ETH)'),
  'prop:ETH-USDT:r3:3': llm(LLM_SURVIVED, 'Канал Дончиана 20/5 (ETH)', 'Donchian channel 20/5 (ETH)'),
  'prop:ETH-USDT:r3:4': llm(LLM_SURVIVED, 'Канал Дончиана 10/10 (ETH)', 'Donchian channel 10/10 (ETH)'),
  'prop:ETH-USDT:r3:6': llm(LLM_SURVIVED, 'Цена выше 20-дневной средней (ETH)', 'Price above the 20-day average (ETH)'),

  'prop:ETH-USDT:r1:5': llm(LLM_LUCKY, 'Выше 50-дневной средней и объём выше обычного (ETH)', 'Above the 50-day average with above-normal volume (ETH)'),
  'prop:ETH-USDT:r2:1': llm(LLM_LUCKY, 'Быстрая средняя 10 выше медленной 50 (ETH)', 'Fast 10-day average above the slow 50-day (ETH)'),
  'prop:ETH-USDT:r3:1': llm(LLM_LUCKY, 'Пересечение средних 5 и 60 дней (ETH)', '5- and 60-day average cross (ETH)'),
  'prop:ETH-USDT:r3:5': llm(LLM_LUCKY, 'MACD 12/17 (ETH)', 'MACD 12/17 (ETH)'),

  'prop:ETH-USDT:r1:2': {
    ru: { name: 'Пересечение средних 10 и 30 дней (ETH)', why: 'Проигрывает простому удержанию и ETH, и рынка. С поправкой на число попыток результат — чистое везение.' },
    en: { name: '10- and 30-day average cross (ETH)', why: 'Loses to simply holding both ETH and the market. Corrected for the number of attempts, the result is pure luck.' },
  },
  'prop:ETH-USDT:r3:7': {
    ru: { name: 'Пересечение средних 20 и 50 дней (ETH)', why: 'Проигрывает удержанию, на новых данных ушла в минус, а прибыль держится на редких удачных периодах.' },
    en: { name: '20- and 50-day average cross (ETH)', why: 'Loses to holding, turned negative on new data, and its profit rests on rare lucky stretches.' },
  },
  'prop:ETH-USDT:r1:3': {
    ru: { name: 'Покупать, когда цена сильно ниже 20-дневного среднего (ETH)', why: 'Проигрывает удержанию при почти той же просадке, а на новых данных преимущество развернулось в минус.' },
    en: { name: 'Buy when price is well below its 20-day mean (ETH)', why: 'Loses to holding with almost the same drawdown, and on new data the edge reversed into a loss.' },
  },
  'prop:ETH-USDT:r2:5': {
    ru: { name: 'То же на 30-дневном окне (ETH)', why: 'Проигрывает удержанию при почти той же просадке, а на новых данных преимущество развернулось в минус.' },
    en: { name: 'The same on a 30-day window (ETH)', why: 'Loses to holding with almost the same drawdown, and on new data the edge reversed into a loss.' },
  },
  'prop:ETH-USDT:r2:6': {
    ru: { name: 'Ниже 100-дневной средней при тихом объёме (ETH)', why: 'Проигрывает удержанию и ETH, и рынка; с поправкой на число попыток преимущества нет.' },
    en: { name: 'Below the 100-day average on quiet volume (ETH)', why: 'Loses to holding both ETH and the market; corrected for the number of attempts, there is no edge.' },
  },
  'prop:ETH-USDT:r2:2': {
    ru: { name: 'Выше 20-дневной средней и объём выше обычного (ETH)', why: 'На истории выглядела хорошо, на новых данных развернулась в минус.' },
    en: { name: 'Above the 20-day average with above-normal volume (ETH)', why: 'Looked good on history, turned negative on new data.' },
  },

  'prop:ETH-USDT:r1:4': llm(LLM_NEVER_FIRED, 'Пробой 20-дневного максимума (ETH)', 'Breakout above the 20-day high (ETH)'),
  'prop:ETH-USDT:r2:4': llm(LLM_NEVER_FIRED, 'Пробой 10-дневного максимума на объёме (ETH)', 'Breakout above the 10-day high on volume (ETH)'),
  'prop:ETH-USDT:r3:8': llm(LLM_NEVER_FIRED, 'Пробой 50-дневного максимума (ETH)', 'Breakout above the 50-day high (ETH)'),
}

/** True for rows whose idea a language model proposed (the proposer lane). */
export const isModelProposed = (id: string) => id.startsWith('prop:')
