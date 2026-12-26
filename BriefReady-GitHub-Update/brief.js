// Derived, bilingual brief model. Raw evidence is never normalized in-place.
const Brief = (() => {
  'use strict'
  const parse = typeof module === 'undefined' ? globalThis.reviewRequest : require('./engine.js')
  const lang = typeof module === 'undefined' ? BriefLanguage : require('./language.js')
  const keys = ['confirmed', 'unclear', 'missing', 'excluded']
  const pair = (text, hi = text) => ({ text, hi })
  const show = (row, hi) => (hi && !row.edited ? (row.hi ?? row.text) : row.text)
  const cap = (s) => s.slice(0, 1).toUpperCase() + s.slice(1)
  const brands =
    'Razorpay WhatsApp WordPress Shopify Instagram Stripe PayPal Webflow Google UPI CRM SEO CMS API FAQ iOS'.split(
      ' '
    )
  const nums = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ')
  const hindi = {
    ek: 1,
    do: 2,
    teen: 3,
    tin: 3,
    char: 4,
    chaar: 4,
    paanch: 5,
    panch: 5,
    chhe: 6,
    saat: 7,
    aath: 8,
    nau: 9,
    das: 10,
    single: 1
  }
  function normalize(s) {
    return s
      .toLowerCase()
      .replace(/\b([a-z]+|\d+)[ -](?:web[ -]?)?pages?\b(?: (?:ki|ka|wali|waali)\b)?/g, (all, n) => {
        const count = hindi[n] || Number(n) || nums.indexOf(n)
        return count > 0 ? count + '-page' : all
      })
      .replace(/[a-z]+/g, (w) => brands.find((b) => b.toLowerCase() === w) || w)
  }
  function amount(s) {
    const units = /usd|\$|dollars/i.test(s)
      ? '$'
      : /eur|€|euros/i.test(s)
        ? '€'
        : /gbp|£/i.test(s)
          ? '£'
          : /₹|rs|inr|rup|haz|haj|la[ck]|\dk/i.test(s)
            ? '₹'
            : ''
    const raw = s.replaceAll(',', '').match(/\d+(?:\.\d+)?/)?.[0]
    if (!raw) return s
    const n = Number(raw) * (/lakh|lac/i.test(s) ? 100000 : /\d\s*k\b|ha[zj]/i.test(s) ? 1000 : 1)
    return units + n.toLocaleString(units === '₹' ? 'en-IN' : 'en-US', { maximumFractionDigits: 2 })
  }
  const missing = {
    pages: ['Page names & order', 'Kaunse pages honge'],
    route: ['Form recipient email', 'Form kis email par jayega'],
    products: ['Launch catalog size', 'Launch par kitne products'],
    timing: ['Target delivery date', 'Delivery ki tareekh'],
    budget: ['Budget & currency', 'Budget aur currency'],
    assets: ['Content ownership', 'Content kaun dega'],
    approval: ['Approval criteria', 'Approval ke liye kya chahiye'],
    style: ['Design references', 'Design ke examples'],
    method: ['Checkout provider & currency', 'Payment kaise leni hai'],
    access: ['Account permissions', 'Kisko kya access milega'],
    slots: ['Booking rules', 'Booking ke rules'],
    goal: ['Main deliverable', 'Kya banana hai'],
    size: ['Scope & quantity', 'Kitna kaam hai'],
    standard: ['Success criteria', 'Kaam kaise check hoga'],
    audience: ['Target audience', 'Kaun use karega'],
    currency: ['Budget currency', 'Budget ki currency'],
    start: ['Start date', 'Shuru kab karna hai']
  }
  const unclear = {
    style: ['Visual style needs references', 'Design style ke liye reference chahiye'],
    timing: ['Deadline is unclear — confirm target date', 'Exact deadline clear nahi hai'],
    budget: ['Budget needs confirmation', 'Budget confirm karna hai'],
    size: ['Quantity needs confirmation', 'Kitna kaam hai, confirm karein'],
    standard: ['Define a measurable outcome', 'Result kaise naapenge, tay karein']
  }
  function assets(q) {
    const list = [
      ...q.matchAll(
        /\b(?:photos?|images?|logo|text|content|copy|videos?|tasveer(?:ein|e)?|details|assets|banners?|pictures?|pics?)\b/gi
      )
    ].map((m) => m[0].toLowerCase())
    return list.join(' & ') || 'project materials'
  }
  function deliver(row) {
    const v = normalize(row.quote),
      name = cap(v)
    if (row.tag === 'assigned') {
      const a = assets(row.quote)
      if (/likh|write|content|copy|text/i.test(v)) return pair('Write ' + a, cap(a) + ' likhna')
      if (/design|logo|bana/i.test(v)) return pair('Design ' + a, cap(a) + ' design karna')
      return pair('Prepare ' + a, cap(a) + ' tayyar karna')
    }
    if (/Razorpay/.test(v)) return pair('Integrate Razorpay payments', 'Razorpay payment integrate karna')
    if (/WhatsApp/.test(v)) return pair('Set up WhatsApp chat button', 'WhatsApp chat button lagana')
    if (row.tag === 'form') return pair('Build ' + v, name + ' banana')
    if (row.tag === 'count') {
      const work = v.replace(/^(\d+)-page$/, (_, n) => n + (n === '1' ? ' page' : ' pages'))
      return pair('Build ' + work, cap(work) + ' banana')
    }
    if (row.tag === 'quality' && /responsive|mobile-friendly/.test(v))
      return pair('Make the layout mobile-friendly', 'Layout mobile ke liye banana')
    if (row.tag === 'store' || row.tag === 'site') return pair('Build the ' + v, name + ' banana')
    if (row.tag === 'landing') return pair('Build ' + v, name + ' banana')
    if (['payments', 'integration', 'booking', 'account', 'cart'].includes(row.tag))
      return pair('Set up ' + v, name + ' set up karna')
    if (row.tag === 'other') return pair('Design ' + v, name + ' design karna')
    return pair('Add ' + v, name + ' jodna')
  }
  function finding(row) {
    const { tag, quote: q, kind } = row,
      name = cap(normalize(q))
    if (kind === 'missing') return pair(...(missing[tag] || [row.text]))
    if (kind === 'excluded') {
      const v = normalize(q)
        .replace(/^(?:no|not|without|skip|exclude|remove|avoid|omit|never) /, '')
        .replace(/ (?:nahi|nhi|nahin|mat|is not|not required)\b.*/, '')
      return pair('Exclude ' + v, cap(v) + ' nahi chahiye')
    }
    if (unclear[tag]) return pair(...unclear[tag])
    if (kind === 'unclear' && tag !== 'date')
      return pair('Confirm whether to include ' + normalize(q), name + ' chahiye ya nahi?')
    if (tag === 'owner') return pair('Client provides ' + assets(q), cap(assets(q)) + ' client bhejega')
    if (tag === 'assigned')
      return pair(
        'Freelancer to ' + deliver(row).text.replace(/^./, (c) => c.toLowerCase()),
        'Aapko ' + deliver(row).hi.replace(/^./, (c) => c.toLowerCase()) + ' hai'
      )
    if (tag === 'price') return pair('Stated budget — ' + amount(q), 'Bataya hua budget — ' + amount(q))
    if (tag === 'names') return pair('Requested page list', 'Client ki page list')
    if (tag === 'route') return pair('Form routing specified', 'Form kahan jayega, tay hai')
    if (tag === 'approval') return pair('Approval conditions supplied', 'Approval ki shartein mil gayi')
    if (tag === 'duration') return pair('Delivery window specified', 'Delivery ka samay mila')
    if (tag === 'quantity') return pair('Catalog size specified', 'Products ki ginti mili')
    if (tag === 'count') {
      if (/^\d+-page$/.test(name)) {
        const total = name.split('-')[0]
        return pair('Page count — ' + total, 'Kul ' + total + (total === '1' ? ' page' : ' pages'))
      }
      const title = name.toLowerCase() === q.toLowerCase() ? name + ' requested' : name
      return pair(title, name.replace(/-page /, ' page ki '))
    }
    if (tag === 'quality' && /mobile-friendly|responsive/.test(normalize(q)))
      return pair('Mobile-friendly layout', 'Mobile ke liye layout')
    if (tag === 'form') return pair(name + ' required', name + ' chahiye')
    if (/WhatsApp/.test(name)) return pair('WhatsApp chat button', 'WhatsApp par chat')
    if (/Razorpay/.test(name)) return pair('Payments via Razorpay', 'Razorpay se payment')
    return pair(name + ' requested', name + ' chahiye')
  }
  // Severity, label, reason and ready-to-send boundary. Preserve exact UTF-16 offsets.
  const risks = [
    [
      /\b(?:asap|urgent(?:ly)?|by tomorrow|kal tak|jaldi chahiye|aaj hi|this week|as soon as possible|right away|fatafat)\b/gi,
      1,
      ['Rush deadline', 'Bahut kam samay'],
      ['Approval and testing time may be squeezed.', 'Testing aur approval ka waqt kam pad sakta hai.'],
      [
        'I can confirm the delivery date once we agree on the essentials and review time.',
        'Zaroori kaam aur review ka time tay hone par main delivery date confirm kar sakta hoon.'
      ]
    ],
    [
      /\b(?:budget later|low budget|tight budget|baad (?:mein|me) dekhenge|sast[ai]|best price|free sample|budget flexible nahi|kam budget|budget (?:kam|low|tight))\b/gi,
      1,
      ['Budget risk', 'Budget ka risk'],
      ['Pricing is uncertain or work may go unpaid.', 'Payment aur kaam ki keemat clear nahi hai.'],
      [
        'Let’s agree on the budget and payment terms before any work starts.',
        'Kaam shuru karne se pehle budget aur payment ki shartein tay kar lete hain.'
      ]
    ],
    [
      /\b(?:unlimited revisions?|unlimited changes?|jitne bhi changes)\b/gi,
      1,
      ['Unbounded revisions', 'Revisions ki limit nahi'],
      [
        'Extra rounds can extend the project indefinitely.',
        'Baar-baar changes se delivery khisak sakti hai.'
      ],
      [
        'Let’s set a revision limit and agree on fees for extra rounds.',
        'Revisions ki limit aur extra rounds ki fees pehle tay kar lete hain.'
      ]
    ],
    [
      /\b(?:just a small change|ek chh?ota sa change|baad (?:mein|me) add kar denge|everything included|all features)\b/gi,
      0,
      ['Open scope', 'Kaam ki seema'],
      ['New requests can change the cost and timeline.', 'Naye kaam se cost aur time badh sakte hain.'],
      [
        'I’ll estimate new requests separately and wait for your approval.',
        'Naye kaam ka estimate alag se bhejunga aur aapke approval ka intezaar karunga.'
      ]
    ],
    [
      /\b(?:full copy|exact clone|ditto copy)\b/gi,
      1,
      ['Copying risk', 'Copy karne ka risk'],
      ['A direct copy may require permission.', 'Seedhi copy ke liye permission lag sakti hai.'],
      [
        'We can use references for direction and create an original design.',
        'Reference se direction lekar hum apna design bana sakte hain.'
      ]
    ],
    [
      /\b(?:make it viral|guaranteed sales|make it pop|like (?:Apple|Amazon)|surprise me|viral kar do)\b/gi,
      0,
      ['Subjective result', 'Result clear nahi'],
      ['The outcome has no reliable acceptance test.', 'Kaam approve karne ka tareeka clear nahi hai.'],
      [
        'Can we agree on examples and measurable approval criteria?',
        'Kya hum examples aur approval ke criteria tay kar sakte hain?'
      ]
    ]
  ]
  function warnings(s) {
    const flags = []
    risks.forEach(([exp, high, label, why, note], type) => {
      for (const m of s.matchAll(exp)) {
        if (
          /\b(?:no|not|avoid|without|don.t need)\s+(?:an? |any )?$/i.test(s.slice(0, m.index)) ||
          /^\s+(?:nahi chahiye|not required)/i.test(s.slice(m.index + m[0].length))
        )
          continue
        if (
          /^this week$/i.test(m[0]) &&
          !/(?:[4-9]|\d\d+|five|six|seven|eight|ten)[ -]page|store|checkout|booking|payment|app\b/i.test(s)
        )
          continue
        flags.push({ type, high, label, why, note, quote: m[0], start: m.index })
      }
    })
    return flags.sort((a, b) => a.start - b.start)
  }
  const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
  function dateOf(s) {
    const m = s.match(
      /\b(?:(\d{4})[-/](\d\d?)[-/](\d\d?)|(\d\d?)[-/](\d\d?)[-/](\d{4}|\d\d)|(?:(\d\d?)(?:st|nd|rd|th)?[ -]((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)|((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)[ -](\d\d?)(?:st|nd|rd|th)?)(?:,? (\d{4}))?)\b/gi
    )
    for (const raw of m || []) {
      const numbers = raw.match(/\d+/g).map(Number)
      const month = months.findIndex((x) => raw.toLowerCase().includes(x.toLowerCase())) + 1
      if (!month && numbers.length < 3) continue
      let [d, mo, y] = month
        ? [numbers[0], month, numbers[1]]
        : numbers[0] > 999
          ? numbers.reverse()
          : numbers
      if (y && y < 100) y += 2000
      if (!d || !mo || mo > 12 || d > new Date(Date.UTC(y || 2000, mo, 0)).getUTCDate()) continue
      return { d, mo, y, label: d + ' ' + months[mo - 1] + (y ? ' ' + y : ''), ordinal: mo * 100 + d }
    }
    return null
  }
  const phases = {
    design: ['Design', 'Design'],
    review: ['Review', 'Review'],
    approval: ['Approval', 'Manzoori'],
    launch: ['Launch', 'Launch'],
    delivery: ['Delivery', 'Delivery']
  }
  const phaseRE =
    /\b(design|review|feedback|approval|approve|sign[ -]?off|launch|go live|publish|live|delivery|deliver|due|deadline|finish)\b/gi
  function timeline(s, rows) {
    let last = 'delivery',
      end = 0
    for (const r of rows.filter((r) => r.tag === 'date')) {
      const between = s.slice(end, r.start)
      const hint =
        [...(between.split(/[.!?;\n,]/).pop() + ' ' + r.quote).matchAll(phaseRE)].at(-1)?.[0] ||
        s
          .slice(r.start + r.quote.length)
          .match(/^\s+(?:ko )?(review|launch|approval|delivery|design|live)\b/i)?.[1]
      if (hint)
        last = /review|feedback/i.test(hint)
          ? 'review'
          : /sign|approv/i.test(hint)
            ? 'approval'
            : /launch|live|publish/i.test(hint)
              ? 'launch'
              : /design/i.test(hint)
                ? 'design'
                : 'delivery'
      else if (/[.!?;\n]/.test(between)) last = 'delivery'
      end = r.start + r.quote.length
      r.phase = last
      r.date = dateOf(r.quote)
      r.topic = 'date-' + last
    }
    const times = rows.filter((r) => r.phase)
    for (const r of times) {
      const conflict = times.some((t) => t.phase === r.phase && t.date?.label !== r.date?.label)
      const explicit =
        r.quote.match(
          /\b(?:launch|delivery|due|deadline|ready|publish|on|by|before|until|tak|ko|tk|deliver|go live)\b/i
        ) ||
        r.phase !== 'delivery' ||
        /\b(?:deliver|delivery|due|deadline)\b/i.test(
          s
            .slice(0, r.start)
            .split(/[.!?;\n]/)
            .pop()
        )
      const reliable =
        r.date &&
        !conflict &&
        explicit &&
        !/\b(maybe|perhaps|shayad|tentative|possibly)\b/i.test(
          s
            .slice(0, r.start)
            .split(/[.!?,;\n]/)
            .pop()
        )
      r.kind = reliable ? 'confirmed' : 'unclear'
      const [a, b] = phases[r.phase],
        v = r.date?.label || '?'
      Object.assign(
        r,
        pair((reliable ? '' : 'Verify ') + a + ' · ' + v, b + ' · ' + v + (reliable ? '' : ' confirm karein'))
      )
    }
    return times
  }
  function schedule(g) {
    const events = [],
      issues = []
    for (const [id, name] of Object.entries(phases)) {
      const original = [...g.confirmed, ...g.unclear].filter((r) => r.phase === id)
      const chosen = g.questions.find(
        (q) => q.answer && (q.id === 'date-' + id || (id === 'delivery' && q.id === 'timing'))
      )
      if (!original.length && (!chosen || (chosen.id === 'timing' && !dateOf(chosen.answer)))) continue
      const date = chosen ? dateOf(chosen.answer) : original[0]?.date
      const event = { id, name, date, original, chosen }
      if (!date || (!chosen && original.some((r) => r.kind === 'unclear' || r.date?.label !== date.label))) {
        issues.push({
          ...event,
          reason:
            original.length > 1 ? ['Conflicting dates', 'Dates alag hain'] : ['Check date', 'Date check karo']
        })
      } else events.push(event)
    }
    const launch = events.find((e) => e.id === 'launch')
    if (launch)
      for (const e of events.filter((e) => ['review', 'design', 'approval'].includes(e.id))) {
        const a = e.date,
          b = launch.date
        if (a.y && b.y && a.y !== b.y ? a.y > b.y : a.ordinal > b.ordinal)
          issues.push({
            ...launch,
            reason: [e.name[0] + ' is after launch', e.name[1] + ' launch ke baad hai'],
            other: e
          })
      }
    return { events, issues }
  }
  const topicOf = (r) =>
    r.topic || (['price', 'duration'].includes(r.tag) ? (r.tag === 'price' ? 'budget' : 'timing') : r.tag)
  function question(id, text) {
    const q = pair(text, lang.localize({ text }, 'questions'))
    if (id === 'route')
      Object.assign(
        q,
        pair('Which email should receive form submissions?', 'Form ki details kis email par bhejein?')
      )
    if (id === 'pages' && text.startsWith('Which'))
      Object.assign(
        q,
        pair('Which pages should we include, and in what order?', 'Kaunse pages chahiye aur kis order mein?')
      )
    return { ...q, id }
  }
  function dateQuestion(id, options = []) {
    const [name, hi] = phases[id],
      list = [...new Set(options.map((r) => r.date?.label).filter(Boolean))]
    const alternatives = list.length > 1 ? ' (' + list.join(' / ') + ')' : ''
    return {
      id: 'date-' + id,
      ...pair(
        'Please confirm the ' + name.toLowerCase() + ' date' + alternatives + '.',
        hi + ' ki date confirm kar dein' + alternatives + '?'
      )
    }
  }
  function arrange(g) {
    const rank = (q) =>
      q.id.startsWith('date-')
        ? 0
        : /^(goal|scope-|pages|size)/.test(q.id)
          ? 1
          : ['timing', 'start'].includes(q.id)
            ? 2
            : q.id === 'budget'
              ? 3
              : 4
    g.questions.sort((a, b) => rank(a) - rank(b))
    const seen = new Set()
    g.questions = g.questions.filter((q) => {
      const k = q.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
      if (seen.has(k) && !q.answer) return false
      seen.add(k)
      return true
    })
  }
  function analyze(s) {
    const raw = parse(s)
    const g = {
      confirmed: [],
      missing: [],
      unclear: [],
      excluded: [],
      questions: [],
      tasks: [],
      flags: warnings(s),
      notes: false,
      tone: 0,
      drafts: {}
    }
    const dates = timeline(s, raw.rows)
    const dateSeen = new Map()
    for (const r of raw.rows) {
      if (r.phase && r.date) {
        const key = r.phase + ' ' + r.date.label
        if (dateSeen.has(key)) {
          const prior = dateSeen.get(key)
          ;(prior.also ??= []).push({ quote: r.quote, start: r.start })
          continue
        }
        dateSeen.set(key, r)
      }
      if (!r.phase) {
        if (r.kind === 'unclear' && !unclear[r.tag]) r.topic = 'scope-' + r.quote.toLowerCase()
        Object.assign(r, finding(r))
      }
      g[r.kind].push(r)
    }
    for (const r of raw.taskRows) {
      const task = deliver(r)
      if (!g.tasks.some((t) => t.text.toLowerCase() === task.text.toLowerCase()))
        g.tasks.push({ ...task, tag: r.tag, source: r.quote })
    }
    const countTask = g.tasks.find((t) => t.tag === 'count' && /^Build \d+ pages?$/.test(t.text))
    const siteTask = g.tasks.find((t) => t.tag === 'site' || t.tag === 'store')
    if (countTask && siteTask) {
      const v = normalize(countTask.source) + ' ' + normalize(siteTask.source)
      Object.assign(countTask, pair('Build ' + v, cap(v) + ' banana'))
      g.tasks.splice(g.tasks.indexOf(siteTask), 1)
    }
    g.tasks.sort((a, b) => Number(b.tag === 'count') - Number(a.tag === 'count'))
    raw.questionIds.forEach((id, i) => {
      if (id === 'timing' && dates.length) return
      g.questions.push(question(id, raw.questions[i]))
    })
    if (dates.length) {
      for (const phase of new Set(dates.filter((r) => r.kind === 'unclear').map((r) => r.phase)))
        g.questions.push(
          dateQuestion(
            phase,
            dates.filter((r) => r.phase === phase)
          )
        )
      if (!dates.some((r) => ['launch', 'delivery'].includes(r.phase))) {
        g.questions.push(question('timing', 'What is the target delivery date?'))
        g.missing.push({ tag: 'timing', kind: 'missing', ...pair(...missing.timing) })
      } else g.missing = g.missing.filter((r) => r.tag !== 'timing')
    }
    arrange(g)
    return g
  }
  function open(g) {
    return g.questions.filter((q) => !q.answer)
  }
  function score(g) {
    const c = g.confirmed.length,
      u = g.unclear.length,
      m = g.missing.length
    const value = Math.round((100 * c) / (c + u + m || 1))
    const risk = g.flags.some((f) => f.high && !f.dismissed) || schedule(g).issues.length > 0
    return {
      value,
      c,
      u,
      m,
      level:
        risk || value < 35 ? 2 : !u && !m && !open(g).length && !g.flags.some((f) => !f.dismissed) ? 0 : 1
    }
  }
  function undoAnswer(g, q) {
    if (!q.answer) return
    for (const k of [...keys, 'tasks']) {
      g[k] = g[k].filter((r) => r.reply !== q.id || r.edited)
      for (const r of g[k]) if (r.reply === q.id) delete r.reply
    }
    for (const [k, row] of q.removed || []) g[k].push(row)
    delete q.answer
    delete q.removed
  }
  function answer(g, q, value) {
    undoAnswer(g, q)
    q.answer = value.trim()
    q.removed = []
    for (const k of ['missing', 'unclear', 'confirmed']) {
      g[k] = g[k].filter((r) => {
        if (topicOf(r) !== q.id || r.edited || (k === 'confirmed' && !r.phase)) return true
        q.removed.push([k, r])
        return false
      })
    }
    const evidence = q.removed.map(([, r]) => r).filter((r) => r.quote)
    const subject = missing[q.id] || phases[q.id.slice(5)] || [q.text, q.hi || q.text]
    const negative = /^(no\b|nah[iy]|skip\b|exclude\b|not needed|mat\b)/i.test(q.answer)
    const outcome = q.id.startsWith('scope-') && negative ? 'excluded' : 'confirmed'
    const val =
      q.id === 'budget' && /^([₹$€£]|rs\.?|inr)?\s*[\d,.]+\s*(k|inr|usd|lakh)?$/i.test(q.answer)
        ? amount(q.answer)
        : q.answer
    const src = evidence[0]
    const entry = {
      ...pair(subject[0] + ' — ' + val, subject[1] + ' — ' + val),
      kind: outcome,
      reply: q.id,
      tag: 'reply',
      quote: src?.quote || '',
      start: src?.start ?? -1,
      also: evidence.slice(1)
    }
    g[outcome].push(entry)
    let task
    if (q.id === 'route' && !negative)
      task = pair('Route form submissions to ' + value, 'Form ki details ' + value + ' par bhejna')
    if (q.id === 'pages' && !negative)
      task = pair('Set up pages in order — ' + value, 'Pages is order mein lagana — ' + value)
    if (q.id === 'goal' && !negative) task = pair('Deliver — ' + value, 'Tayyar karna — ' + value)
    if (q.id === 'method' && !negative)
      task = pair('Configure checkout — ' + value, 'Checkout set karna — ' + value)
    if (q.id.startsWith('scope-') && src && /^(yes|haan|ha\b|include|add|sure)/i.test(value))
      task = deliver(src)
    if (task && !g.tasks.some((t) => t.text.toLowerCase() === task.text.toLowerCase()))
      g.tasks.push({ ...task, reply: q.id })
    return outcome
  }
  // Keep authored content, accepted replies and completed work across re-analysis.
  function carry(prev, next) {
    for (const k of [...keys, 'tasks', 'questions']) {
      for (const row of prev[k]) {
        let target = next[k].find((r) =>
          k === 'questions'
            ? r.id === row.id
            : row.quote
              ? row.quote === r.quote && row.start === r.start
              : row.source
                ? row.source === r.source
                : r.tag && r.tag === row.tag
        )
        if (row.edited || row.manual) {
          if (row.manual && row.quote && !target) {
            for (const source of keys) {
              const candidate = next[source].find((r) => r.quote === row.quote && r.start === row.start)
              if (candidate) {
                next[source].splice(next[source].indexOf(candidate), 1)
                next[k].push({ ...row })
                target = next[k].at(-1)
                break
              }
            }
          }
          if (target) Object.assign(target, row)
          else if (row.quote) {
            const { quote, ...old } = row
            next[k].push({ ...old, previousQuote: quote })
          } else next[k].push({ ...row })
        } else if (target && row.done) target.done = true
      }
    }
    for (const q of prev.questions.filter((q) => q.answer)) {
      let target = next.questions.find((t) => t.id === q.id)
      if (!target) {
        if (q.id.startsWith('date-') || next.confirmed.some((r) => topicOf(r) === q.id)) continue
        target = { ...q, answer: null, removed: [] }
        next.questions.push(target)
      }
      if (
        q.id.startsWith('date-') &&
        next.unclear.some((r) => r.topic === q.id && !q.removed?.some(([, old]) => old.quote === r.quote))
      )
        continue
      answer(next, target, q.answer)
      if (q.reviewed) {
        target.reviewed = true
        next.confirmed.at(-1).reviewer = true
      }
    }
    for (const f of next.flags)
      f.dismissed =
        prev.flags.find((old) => old.quote === f.quote && old.start === f.start)?.dismissed || false
    next.tone = prev.tone
    next.notes = prev.notes
    arrange(next)
    return next
  }
  function revise(old, prev, update, append) {
    const message = append ? old + '\n' + update : update
    const g = analyze(message)
    if (append) {
      // Ignore earlier, superseded counts when processing later follow-ups.
      // A later explicit exclusion supersedes a formerly confirmed feature.
      const delta = analyze(update)
      for (const excluded of delta.excluded) {
        const term = excluded.text.replace(/^Exclude /, '').toLowerCase()
        if (!term) continue
        const match = (r) => r.tag === excluded.tag && r.quote?.toLowerCase().includes(term)
        if (!prev.confirmed.some(match)) continue
        for (const k of ['confirmed', 'unclear', 'excluded']) g[k] = g[k].filter((r) => !match(r))
        g.excluded.push({ ...excluded, start: old.length + 1 + excluded.start })
        g.tasks = g.tasks.filter((t) => !match({ tag: t.tag, quote: t.source }))
        g.questions = g.questions.filter((q) => !q.id.startsWith('scope-') || !q.id.includes(term))
      }
      const count = g.confirmed.find((r) => r.tag === 'count' && r.start > old.length)
      const original = prev.confirmed.find((r) => r.tag === 'count' || r.tag === 'site')
      if (
        !count &&
        original &&
        original.tag === 'count' &&
        prev.confirmed.filter((r) => r.tag === 'count').length === 1
      ) {
        g.confirmed = g.confirmed.filter((r) => !['count', 'site'].includes(r.tag) || r.start > old.length)
        g.confirmed.unshift({ ...original })
        g.tasks = g.tasks.filter((t) => !['count', 'site'].includes(t.tag))
        g.tasks.unshift(...prev.tasks.filter((t) => t.tag === 'count').map((t) => ({ ...t })))
      }
      if (count && original) {
        const task = g.tasks.find((t) => t.source === count.quote)
        const prior = normalize(
          prev.tasks.find((t) => t.tag === 'count' && !t.edited)?.text.replace(/^Build /, '') ||
            original.quote
        ).replace(/^\d+-page\s*/, '')
        if (task && /^[\d]+-page$/.test(normalize(count.quote)) && prior) {
          const target = normalize(count.quote) + ' ' + prior
          Object.assign(task, pair('Build ' + target, cap(target) + ' banana'))
          Object.assign(count, pair(cap(target), cap(target.replace('-page ', ' page ki '))))
        }
        g.tasks = g.tasks.filter((t) => t === task || !['count', 'site'].includes(t.tag))
        g.confirmed = g.confirmed.filter((r) => r.start > old.length || !['count', 'site'].includes(r.tag))
      }
      for (const tag of ['price', 'duration']) {
        const last = g.confirmed.filter((r) => r.tag === tag).at(-1)
        if (last && prev.confirmed.filter((r) => r.tag === tag).length <= 1)
          g.confirmed = g.confirmed.filter(
            (r) => r.tag !== tag || r.start === last.start || r.start > old.length
          )
      }
    }
    return { message, groups: carry(prev, g) }
  }
  return {
    analyze,
    keys,
    open,
    score,
    answer,
    undoAnswer,
    show,
    revise,
    schedule,
    dateQuestion,
    dateOf,
    phases,
    arrange,
    amount,
    warnings
  }
})()
if (typeof module !== 'undefined') module.exports = Brief
