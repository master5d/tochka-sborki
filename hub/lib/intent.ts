// Public retelling of the lab's internal INTENT document (status: working draft v3, 2026-11-13).
// Honesty rule of the site: only what the owner already says in the public guide and posts.
// Private internals are deliberately NOT retold: money limits, tool and system names, private repos,
// the agent authority frame, memory and approval mechanics. A test (intent.test.ts) guards this.
import type { Locale } from './dictionaries'

export interface IntentItem { title?: string; text: string }
export interface IntentSection { id: 'what' | 'vector' | 'health' | 'not' | 'conflict' | 'silent' | 'open'; title: string; intro?: string; items: IntentItem[]; note?: string }
export interface IntentContent {
  eyebrow: string
  title: string
  lead: string
  status: string
  sections: IntentSection[]
  source: string
  aboutCta: string
  bookCta: string
}

const CONTENT: Record<Locale, IntentContent> = {
  ru: {
    eyebrow: 'Intent',
    title: 'Зачем существует лаба',
    lead: 'Чтобы один человек с флотом своих машин и агентами делал работу небольшой команды над задачами, у которых нет дома ни в университете, ни в корпорации, ни в стартапе. Чтобы никакое облако, вендор или посредник не мог эту работу отключить, обложить рентой или прочитать. И чтобы лаба сама себя кормила.',
    status: 'Действующий черновик v3, 13 ноября 2026. Правки владельца вносятся прямо в текст; пункты, которые выведены агентом и ещё не подтверждены, помечены.',
    sections: [
      {
        id: 'what',
        title: 'Что это',
        items: [
          { title: 'neolab, работает с декабря 2022', text: 'Это не «AI lab»: в лабу входят своя онлайн-школа, свой LMS, pitch для университетов, шлюз к моделям, проверки и ограничители, граф знаний.' },
          { title: 'Инструмент и организация', text: 'Лаба — инструмент владельца и его организация. Агенты в ней — сотрудники с правом собственного голоса в миссии. Успех измеряется тем, что владелец и организация смогли сделать вместе, а не размером лабы.' },
          { title: 'Единица лабы — услуга, а не модуль', text: 'У каждой части есть ответ, кому она служит и какой результат даёт. Часть без потребителя — кандидат на паузу.' },
        ],
      },
      {
        id: 'vector',
        title: 'Вектор: куда движемся',
        intro: 'Конечная цель бывает только у устава, а в намерении задаётся вектор.',
        items: [
          { title: 'Работает, когда облака погасли', text: 'У каждой функции есть локальный путь до собственного железа. Мерило — учение «облако отрезано», а не схема на слайде.' },
          { title: 'Харнесс суверенен', text: 'Слой лаборатории живёт в её собственном репозитории, а Claude Code — одно из ядер наравне с другими.' },
          { title: 'Кооперация без посредника', text: 'Обмен идеями, решениями, вычислениями, моделями и корпусами с независимыми лабами — так, чтобы каждый мог уйти без потерь.' },
          { title: 'Накопленное переживает автора', text: 'Корпуса, пары для проверок и замеры должны быть понятны не одному человеку.' },
          { title: 'Самоокупаемость, затем прибыль', text: 'Лаба должна кормить себя, прежде чем зарабатывать сверх этого.' },
          { title: 'Время владельца идёт на смысл', text: 'Рутина уходит машине. Мерило — доля запросов владельца, которые лаба закрыла без его рук.' },
          { title: 'Совет нового времени', text: 'У него две реализации: совет самой лабы (владелец и агенты с голосом) и совет независимых лабораторий.' },
        ],
      },
      {
        id: 'health',
        title: 'Здоровье: что не должно ухудшаться по дороге',
        items: [
          { title: 'Честность сигналов', text: '«Проверено» и «не проверили» выглядят по-разному. Критерий успеха пишется до данных.' },
          { title: 'Приёмка по живым задачам', text: 'Нового агента, ядро или пул принимают по доле настоящих задач, закрытых без эскалации. Демо, песочница и бенчмарк вендора — не мерило.' },
          { title: 'Всё через одну дверь', text: 'Задача, сделанная мимо общего входа и журнала, не попадает ни в мерило, ни в уроки.' },
          { title: 'Приватность', text: 'Личное владельца не покидает своих границ; приватные репозитории не публикуются.' },
          { title: 'Деньги', text: 'Каждая трата идёт в журнал, решение вне рамки приходит владельцу сводкой «за и против».' },
          { title: 'Качество важнее скорости', text: 'Скорость выбирает, за что браться, но не разрешает делать хуже.' },
        ],
      },
      {
        id: 'not',
        title: 'Чем не являемся и что допустимо',
        items: [
          { title: 'Не цели', text: 'Не «AI lab» в узком смысле, где лаба сводится к моделям. Не обёртка над чужими API: модуль без накопленных данных — не актив. Ноутбук — не сервер.' },
          { title: 'Допустимо', text: 'Affiliate-сайты, если это легко. Продукты лабы могут идти под оценку и брать чужие деньги в обмен на контроль. Организация со штатом и отчётностью — когда это наступит, решение запишется в журнал отдельной датой.' },
        ],
      },
      {
        id: 'conflict',
        title: 'Что побеждает при конфликте',
        intro: 'Суверенитет и приватность → честность сигнала → качество → обратимость → скорость → удобство.',
        items: [
          { text: 'Пример: быстрый облачный путь, который отправляет личные данные наружу, проигрывает медленному локальному.' },
        ],
        note: 'Этот порядок вывел агент из принципов лаборатории. Владелец его ещё не правил, нужно подтверждение, до него это подсказка, а не правило.',
      },
      {
        id: 'silent',
        title: 'Когда правила молчат',
        items: [
          { title: 'Сначала сдвинь рамку вопроса', text: 'Какой диагноз уже зашит в формулировку и кого она назначает виноватым? Поставь вопрос ещё одним способом или от другой роли и сравни ответы.' },
          { title: 'Чья это услуга', text: 'В чём её ценность: результат минус затраты и риски. Смотри обе стороны — что услуга делает и гарантию, что она доступна и не подводит.' },
          { title: 'Двигает ли шаг по вектору', text: 'Не ухудшая здоровье лабы. Не можешь ответить — не выдумывай «зачем»: запиши допущение и вынеси его на решение.' },
          { title: 'Обратимое и малое — делай и докладывай', text: 'Необратимое или внешнее идёт по согласованной рамке, а вне рамки — стоп до слова владельца. У автоматизации записано, как её откатить; действие без отката считается необратимым.' },
        ],
      },
      {
        id: 'open',
        title: 'Открытость по слоям',
        items: [
          { text: 'Доктрина и уроки выходят наружу там, где можно: публичный гайд и блог. Продукты, канон и данные владельца остаются приватными, и граница записана в конфигурации, а не в голове.' },
        ],
      },
    ],
    source: 'Пересказ внутреннего документа лаборатории. Суммы, названия внутренних систем и приватное опущены.',
    aboutCta: 'О лабе →',
    bookCta: 'Обсудить на звонке',
  },
  en: {
    eyebrow: 'Intent',
    title: 'Why the lab exists',
    lead: 'So that one person with a fleet of their own machines and agents can do the work of a small team on problems that have no home in a university, a corporation or a startup. So that no cloud, vendor or middleman can switch that work off, tax it or read it. And so that the lab pays for itself.',
    status: 'Working draft v3, 13 November 2026. The owner edits it directly; points the agent derived and the owner has not yet confirmed are marked.',
    sections: [
      {
        id: 'what',
        title: 'What it is',
        items: [
          { title: 'A neolab, running since December 2022', text: 'Not an “AI lab”: the lab includes its own online school, its own LMS, a pitch for universities, a gateway to models, evals and guardrails, a knowledge graph.' },
          { title: 'A tool and an organization', text: 'The lab is the owner’s tool and the owner’s organization. Agents in it are staff with their own voice in the mission. Success is what the owner and the organization manage to do together, not the size of the lab.' },
          { title: 'The unit of the lab is a service, not a module', text: 'Every part has an answer to who it serves and what result it gives. A part with no consumer is a candidate for a pause.' },
        ],
      },
      {
        id: 'vector',
        title: 'Vector: where we are heading',
        intro: 'Only a charter has a final goal; an intent sets a vector.',
        items: [
          { title: 'Works when the clouds go dark', text: 'Every function has a local path down to the lab’s own hardware. The yardstick is a “cloud cut off” drill, not a slide.' },
          { title: 'The harness is sovereign', text: 'The lab’s layer lives in its own repository, and Claude Code is one core among several.' },
          { title: 'Cooperation without a middleman', text: 'Exchange of ideas, decisions, compute, models and corpora with independent labs, such that anyone can leave without loss.' },
          { title: 'What is accumulated outlives its author', text: 'Corpora, eval pairs and measurements should be understandable to more than one person.' },
          { title: 'Self-funding first, profit after', text: 'The lab has to feed itself before it earns beyond that.' },
          { title: 'The owner’s time goes to meaning', text: 'Routine goes to the machine. The yardstick is the share of the owner’s requests the lab closed without their hands.' },
          { title: 'A council for a new era', text: 'It has two forms: the lab’s own council (the owner and agents with a voice) and a council of independent labs.' },
        ],
      },
      {
        id: 'health',
        title: 'Health: what must not get worse on the way',
        items: [
          { title: 'Honest signals', text: '“Checked” and “could not check” look different. The success criterion is written before the data.' },
          { title: 'Acceptance by live tasks', text: 'A new agent, core or pool is accepted by the share of real tasks closed without escalation. A demo, a sandbox and a vendor benchmark are not the yardstick.' },
          { title: 'Everything through one door', text: 'A task done around the shared entry point and the log counts neither in the yardstick nor in the lessons.' },
          { title: 'Privacy', text: 'The owner’s personal data stays within its boundaries; private repositories are not published.' },
          { title: 'Money', text: 'Every spend goes to a log, and a decision outside the frame reaches the owner as a pros-and-cons scorecard.' },
          { title: 'Quality over speed', text: 'Speed chooses what to take on, but it does not allow doing it worse.' },
        ],
      },
      {
        id: 'not',
        title: 'What we are not, and what is acceptable',
        items: [
          { title: 'Not goals', text: 'Not an “AI lab” in the narrow sense where the lab shrinks to models. Not a wrapper over other people’s APIs: a module with no accumulated data is not an asset. A laptop is not a server.' },
          { title: 'Acceptable', text: 'Affiliate sites, if easy. The lab’s products may be valued and take outside money in exchange for control. An organization with staff and reporting: when that comes, the decision is written to the log under a separate date.' },
        ],
      },
      {
        id: 'conflict',
        title: 'What wins in a conflict',
        intro: 'Sovereignty and privacy → honest signal → quality → reversibility → speed → convenience.',
        items: [
          { text: 'Example: a fast cloud path that sends personal data outside loses to a slower local one.' },
        ],
        note: 'The agent derived this order from the lab’s principles. The owner has not edited it yet and needs to confirm it; until then it is a hint, not a rule.',
      },
      {
        id: 'silent',
        title: 'When the rules are silent',
        items: [
          { title: 'First shift the frame of the question', text: 'What diagnosis is already built into the wording, and whom does it name as guilty? Ask the question another way or from another role and compare the answers.' },
          { title: 'Whose service is this', text: 'What is its value: result minus cost and risk. Look at both sides: what the service does and the guarantee that it is available and does not fail.' },
          { title: 'Does the step move along the vector', text: 'Without making the lab’s health worse. If you cannot answer, do not invent a “why”: write down the assumption and put it up for a decision.' },
          { title: 'Reversible and small: do it and report', text: 'Irreversible or external follows the agreed frame, and outside the frame it is a stop until the owner’s word. An automation has a written way to roll it back; an action with no rollback counts as irreversible.' },
        ],
      },
      {
        id: 'open',
        title: 'Openness by layers',
        items: [
          { text: 'Doctrine and lessons go out where they can: the public guide and the blog. Products, the canon and the owner’s data stay private, and the boundary is written in configuration, not in anyone’s head.' },
        ],
      },
    ],
    source: 'A retelling of the lab’s internal document. Sums, names of internal systems and anything private are left out.',
    aboutCta: 'About the lab →',
    bookCta: 'Talk it over on a call',
  },
}

export function getIntent(locale: Locale): IntentContent {
  return CONTENT[locale]
}
