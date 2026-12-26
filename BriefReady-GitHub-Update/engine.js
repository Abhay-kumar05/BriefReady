// BriefReady • English request review. Every source span uses JS string offsets.
;(function (root) {
  'use strict'
  const numbers =
    'ek|teen|tin|chaar|char|paanch|panch|chhe|saat|aath|nau|das|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|single|\\d{1,3}'
  const month =
    '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'
  const day = '\\d{1,2}(?:st|nd|rd|th)?'
  const date = new RegExp(
    '\\b(?:' +
      day +
      '[ -]' +
      month +
      '|' +
      month +
      '[ -]' +
      day +
      ')(?:,? \\d{4})?\\b|\\b(?:\\d{4}[-/]\\d{1,2}[-/]\\d{1,2}|\\d{1,2}[-/]\\d{1,2}[-/]\\d{2,4})\\b',
    'ig'
  )
  const features = [
    [
      'form',
      /(?:contact(?: us)?|enquiry|inquiry|feedback|lead capture|sign[ -]?up|booking|registration|application|quote|custom) forms?|forms?/i
    ],
    [
      'store',
      /online (?:dukaan|dukan)|(?:e[ -]?commerce|online|web) (?:web)?(?:site|shop|store)|online shopping|e[ -]?commerce|webshop|shopping (?:site|website)|storefront/i
    ],
    ['landing', /(?:landing|sales|splash|coming soon|home) pages?|homepage/i],
    [
      'pages',
      /(?:about(?: us)?|contact(?: us)?|pricing|services?|products?|projects?|donation|faq|team|portfolio|careers|testimonials|details|menu|events?) pages?/i
    ],
    [
      'site',
      /(?:business|portfolio|photography|personal|restaurant|school|company|blog|marketing|wedding|travel|agency|corporate) (?:web)?site|web ?site|site|portfolio/i
    ],
    [
      'catalog',
      /(?:product |service )?(?:catalog(?:ue)?s?|listings?|grids?)|product search|product filters?/i
    ],
    [
      'payments',
      /(?:online |secure |stripe |card |upi )?payments?(?: gateway| integration| processing| options?)?|paypal|razorpay(?: payments?(?: gateway| integration)?)?|stripe(?: integration| checkout)?|upi|checkout/i
    ],
    ['cart', /(?:online |food )?ordering(?: system)?|(?:shopping )?cart|wishlist/i],
    [
      'booking',
      /(?:slot|ticket) booking|(?:online |appointment |event |table )?(?:bookings?|reservations?|scheduling)(?: system| tool| calendar| feature)?|appointments?|calendar/i
    ],
    ['gallery', /(?:image |photo |project |video )?galler(?:y|ies)|(?:image |photo )?slider|carousel/i],
    [
      'content',
      /blog(?: section| posts?)?|testimonials?(?: section)?|reviews?|faqs?(?: section)?|(?:food |downloadable |restaurant |pdf )?menu|case studies|newsletter(?: sign[ -]?up| subscription)?|(?:email )?subscription|downloads?|(?:video |audio )?player/i
    ],
    [
      'integration',
      /(?:live )?chat(?:bot)?|(?:google )?maps?(?: integration)?|whatsapp(?: ka)?(?: button| integration| chat| link)?|social media (?:links?|integration)|(?:google )?analytics|seo|search engine optimi[sz]ation|(?:custom )?domain|hosting|cms|instagram(?: feed)?|wordpress|shopify|webflow|(?:api|crm) integration/i
    ],
    [
      'account',
      /(?:user |social |admin )?(?:log[ -]?in|sign[ -]?in|registration|sign[ -]?up|accounts?|authentication)|user profiles?|admin (?:panel|dashboard)|dashboard/i
    ],
    [
      'quality',
      /mobile[ -]friendly|responsive(?: design)?|dark mode|multilingual|bilingual|mobile[ -]first|search(?: bar| function)?|filters?|notifications?|animations?|accessibility/i
    ],
    [
      'other',
      /(?:mobile |android |ios |web |desktop )?app(?:lication)?|web portal|business cards?|logo(?: design)?|brand identity|brochure|flyer|poster|wireframes?|prototype|(?:promotional |intro |explainer )?video|presentation|chatbot|redesign/i
    ]
  ]
  const vague = [
    [
      'style',
      /sundar|acchi|achhi|sandar|shaandaar|shandar|badhiya|ach+ha|ach+a|mast|zabardast|dhinchak|dikhne mein acchi|(?:amazon|flipkart|swiggy|zomato|uber|meesho|myntra|instagram) jais[ai]|modern|sleek|beautiful|stunning|clean|professional|stylish|cool|elegant|attractive|premium|eye[ -]catching|minimal(?:ist|istic)?|nice|fancy|trendy|classy|aesthetic|visually appealing|polished|(?<!would )(?<![’\']d )(?:(?:just|something) )?like (?!an? |the |to )[\w-]+/i,
      'Which reference or design details should guide the visual style?'
    ],
    [
      'timing',
      /jald se jald|jald[iy] se jald[iy]|jaldi se jaldi|jaldi hi|jldi|fatafat|turant|jald|aaj(?: hi)?|kal(?: tak)?|parso(?:n)?(?: tak)?|agle hafte|iss? hafte|jaldi se|as soon as possible|asap|(?:very )?soon|quickly|urgent(?:ly)?|(?:by )?(?:next|this) (?:week|month|weekend|friday|monday)|today|tomorrow|end of (?:the )?(?:week|month|year)|right away|in a few days|jaldi/i,
      'What is the exact delivery date?'
    ],
    [
      'budget',
      /sast[ai]|kum budget|kam budget|budget (?:bahut |thoda )?(?:kam|kum|tight|low)|kam pais[eo]n? (?:me|mein)|cheap|affordable|(?:small|tight|low|limited|little) budget|budget[ -]friendly|inexpensive|reasonable (?:price|cost)|low cost|not too expensive/i,
      'What budget range and currency should we plan for?'
    ],
    [
      'size',
      /kuch(?:h)?|thod[ei](?: se)?|kaafi|several|some|a couple(?: of)?|a few|multiple|many|various|etc|and more|all the usual(?: features)?|standard features|usual features/i,
      'How many items do you need, and which ones are essential?'
    ],
    [
      'standard',
      /aasaan|asan|tez|fast(?: loading)?|quick|scalable|secure|lightweight|simple|basic|easy to use|user[ -]friendly|intuitive|smooth|high[ -]quality|better|powerful|easy|good|engaging|interactive|flexible/i,
      'What measurable result or example would meet this expectation?'
    ]
  ]
  const counted = new RegExp(
    '\\b(?:' +
      numbers +
      '|do)[ -]+(?:web[ -]?)?pages?(?: (?:ki |ka |wali |waali )?(?:(?:business|portfolio|agency|company|personal|corporate|restaurant|marketing|school) )?(?:web ?site|site|portfolio|blog|store))?\\b',
    'i'
  )
  const boundary =
    /[.!?;,\n]|\b(?:but|however|instead|except|yet|plus|also|then|lekin|magar|parantu|aur|fir|phir|chahiye|chahie|chaiye|chahiyeh)\b/gi
  const negative =
    /\b(?:no|not|without|never|exclude|skip|remove|avoid|omit|except|don['’]?t|doesn['’]?t|won['’]?t|do not|isn['’]?t|aren['’]?t|can['’]?t|not looking for)\b(?! only)/i
  const optional =
    /\b(?:shayad|shayd|ho sake toh?|baad (?:me|mein)|agar ho sake|agar possible ho|filhaal soch|perhaps|possibly|maybe|might|may|could also|optional(?:ly)?|consider(?:ing)?|undecided|later|eventually|if possible|if time|nice to have|or|unsure|tbd)\b/i
  const owner =
    /\b(?:i|we|client|our team)(?:['’]ll| will| can| shall| am| are| have| already| to)?\s*(?:also |be |will |can |already )*(?:provid\w+|supply\w*|send\w*|shar\w*|giv\w+|writ\w+|handl\w+|own\w*|suppl\w+|upload\w*|creat\w+|prepar\w+|deliver\w+|bring\w*)\b[^.!?;\n]*/gi
  // Romanized Hindi patterns run directly on the source to preserve quote offsets.
  const noHindi =
    /^\s*(?:(?:ki|ka|ko|bhi|bilkul|abhi|filhaal|ki zaroorat|add|include|enable|rakhna|lagana|dena|karna|ki jarurat)\s+){0,3}(?:nah[iy]n?|nh[iy]|nahee|mat|nahiin|na)(?!\s+(?:ho\s+)?toh?\b)(?:\s+(?:cha+h[iy]+e|chahie|chahiye|hai|hona|karna|dena|lagana|rakhna|karo|kijiye|lagao|chahiy[e]?))?\b/i
  const hiAssets = String.raw`(?:(?:saari? |saare |sare |saari )?(?:photos?|images?|logo|text|content|copy|videos?|tasveer(?:ein|e)?|details|assets|banners?|pictures?|pics?)(?:\s*(?:,|aur|&|and)\s*(?:photos?|images?|logo|text|content|copy|videos?|details|assets|banners?|pictures?|pics?))*)`
  const hiPerson = String.raw`(?:main|mai|mein|hum|ham|hum log|client)`
  const hiAction = String.raw`(?:(?:khud|hi|aapko|tumhe|send|share|provide|supply|de|bhej|kar|kr|upload|karke|kar ke|ready karke|dekh)\s+){0,5}(?:d(?:u|oo)n?g[ai]|deng[aeiy]|dega|degi|bhej(?:u|oo)n?g[ai]|bhejenge|kar(?:u|oo)n?g[ai]|karenge|de rah[aei] (?:hoon|hu|hain)|denge|de dunga|dena hai)`
  const hiOwner = new RegExp(
    String.raw`\b(?:` +
      hiAssets +
      String.raw`\s+(?:toh? )?` +
      hiPerson +
      String.raw`\s+|` +
      hiPerson +
      String.raw`\s+(?:khud )?` +
      hiAssets +
      String.raw`\s+)` +
      hiAction +
      String.raw`\b`,
    'gi'
  )
  const assigned = new RegExp(
    String.raw`\b(?:` +
      hiAssets +
      String.raw`\s+(?:aap|tum)\s+(?:hi )?(?:design |handle |create |write )?(?:likh|bana|kar|kr|sambhal|likhna|banana|karna)(?:\s+(?:dena|do|dijiye|lena|dein))?|(?:aap|tum)\s+` +
      hiAssets +
      String.raw`\s+(?:hi )?(?:design |handle |create |write )?(?:likh|bana|kar|kr|sambhal|likhna|banana|karna)(?:\s+(?:dena|do|dijiye|lena|dein))?|you (?:will |can |please |should |need to )?(?:handle|write|design|create|prepare|provide|supply) (?:our |the |a |all |website )*` +
      hiAssets +
      String.raw`)\b`,
    'gi'
  )
  const findAll = (s, re) => [...s.matchAll(new RegExp(re.source, 'gi'))]
  function review(s) {
    if (typeof s !== 'string' || !/[\p{L}\p{N}]/u.test(s) || s.length > 4000)
      throw Error('Enter a project request of up to 4,000 characters.')
    const rows = [],
      covered = [],
      questions = new Map(),
      tasks = [],
      taskRows = [],
      tags = new Set()
    const ask = (key, q) => {
      if (!questions.has(key)) questions.set(key, q)
    }
    const add = (kind, text, start = -1, length = 0, tag = '') => {
      const quote = start < 0 ? '' : s.slice(start, start + length)
      rows.push({ kind, text, start, quote, tag })
    }
    const claim = (start, n) => covered.push([start, start + n])
    const overlaps = (i, n) => covered.some(([a, b]) => i < b && i + n > a)
    function context(i, n) {
      let before = s
        .slice(0, i)
        .split(boundary)
        .pop()
        .split(/\band (?:add|include|build|need|want|create|with|a |an )/i)
        .pop()
      let tail = s.slice(i + n).split(/[.!;\n,]|\bbut\b/i)[0]
      const after = tail.split(
        /\b(?:aur|lekin|and|by|before|with|including|that|which|for|plus|without)\b/i
      )[0]
      const neg =
        noHindi.test(tail) ||
        /\b(?:mat|nahi|nhi|nahin)\s+(?:lagao |rakhna |chahiye |add karo )?$/i.test(before) ||
        negative.test(before) ||
        /^\s*(?:(?:is|are|will be) )?(?:not (?:needed|required|wanted|included|necessary)|unnecessary|excluded|out of scope|isn['’]?t needed|aren['’]?t needed)/i.test(
          after
        )
      const unsure =
        /^\s*(?:shayad|shayd|baad (?:me|mein)|ho sake toh?)(?:\s|$)/i.test(tail) ||
        optional.test(before.replace(/\bMay (?=\d)|\d+ May\b/gi, '')) ||
        /\b(?:optional|maybe|later|or|if possible|if time permits|not sure|to be confirmed|tbd|phase 2)\b/i.test(
          after
        ) ||
        /^\s*\?/.test(tail) ||
        (/^[^.!;\n]*\?/.test(s.slice(i + n)) && !/\b(?:can|could|would|will) you\b/i.test(before))
      return neg ? 'excluded' : unsure ? 'unclear' : 'confirmed'
    }
    // Keep client-supplied assets off the production checklist.
    for (const m of findAll(s, assigned)) {
      const kind = context(m.index, m[0].length)
      add(kind, m[0], m.index, m[0].length, 'assigned')
      claim(m.index, m[0].length)
      if (kind === 'confirmed') {
        tasks.push('Prepare ' + m[0])
        taskRows.push(rows.at(-1))
      } else if (kind === 'unclear') ask('assets', 'Which materials will you supply?')
    }
    for (const m of findAll(s, hiOwner)) {
      const kind = context(m.index, m[0].length)
      add(kind, kind === 'confirmed' ? 'Client responsibility: ' + m[0] : m[0], m.index, m[0].length, 'owner')
      claim(m.index, m[0].length)
      if (kind === 'confirmed') tags.add('owner')
      else ask('assets', 'Which materials will you supply?')
    }
    for (const m of findAll(s, owner)) {
      let value = m[0]
        .split(/,?\s+(?:and |aur )?(?=(?:content|copy|text|logo|photos?) (?:aap|tum)|aap |tum |budget )/i)[0]
        .split(
          /,?\s+(?:but |and )?(?:you |please |can you |we need |i need |we want |add |include |build |need |with a |launch |by \d)/i
        )[0]
        .trim()
      if (overlaps(m.index, value.length) || /\b(?:no|not|don't|don’t)\b/i.test(value)) continue
      const kind = context(m.index, value.length)
      add(
        kind,
        kind === 'confirmed' ? 'Client responsibility: ' + value : value,
        m.index,
        value.length,
        'owner'
      )
      claim(m.index, value.length)
      if (kind === 'confirmed') tags.add('owner')
      else ask('assets', 'Which materials will you supply?')
    }
    for (const [tag, re, q] of vague) {
      for (const m of findAll(s, new RegExp('\\b(?:' + re.source + ')\\b', 'i'))) {
        if (overlaps(m.index, m[0].length) || context(m.index, m[0].length) === 'excluded') continue
        add('unclear', m[0], m.index, m[0].length, tag)
        ask(tag, tag === 'standard' ? 'What would “' + m[0] + '” mean in a test we can run?' : q)
        if (tag === 'style' && (/jais[ai]$/i.test(m[0]) || /^like /i.test(m[0]))) claim(m.index, m[0].length)
      }
    }
    for (const [tag, re] of [['count', counted], ...features]) {
      for (const m of findAll(s, new RegExp('\\b(?:' + re.source + ')\\b', 'i'))) {
        let i = m.index,
          phrase = m[0]
        if (overlaps(i, phrase.length)) continue
        if (
          /^review$/i.test(phrase) &&
          /^\s*(?:(?:on|by|is|due|date|for|:|ko)\s*)*(?:\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(
            s.slice(i + phrase.length)
          )
        )
          continue
        const count = s.slice(0, i).match(new RegExp('\\b(?:' + numbers + ')[ -]$', 'i'))
        if (count && tag !== 'count') {
          i -= count[0].length
          phrase = count[0] + phrase
        }
        let kind = context(i, phrase.length)
        if (
          /\b(?:no|without|skip|exclude)\s+[^.!?;\n]{1,40},\s*(?:or |and )?$/i.test(s.slice(0, i)) &&
          kind === 'confirmed'
        )
          kind = 'unclear'
        const lead = s
          .slice(0, i)
          .split(/[.!?;\n]/)
          .pop()
        if (/\b(?:have|existing|already built|current)\s+(?:an? |the )?$/i.test(lead) && kind === 'confirmed')
          kind = 'unclear'
        if (kind === 'excluded') {
          const prefix = lead.match(
            /\b(?:no|not|without|never|exclude|skip|remove|avoid|omit|except|don['’]?t|doesn['’]?t|won['’]?t)\b[^,;]*$/i
          )
          if (prefix) {
            i -= prefix[0].length
            phrase = prefix[0] + phrase
          } else if (noHindi.test(s.slice(i + phrase.length)))
            phrase += s.slice(i + phrase.length).match(noHindi)[0]
          else
            phrase +=
              s
                .slice(i + phrase.length)
                .match(
                  /^\s*(?:(?:is|are|will be) )?(?:not (?:needed|required|wanted|included|necessary)|unnecessary|excluded|out of scope|isn['’]?t needed|aren['’]?t needed)/i
                )?.[0] || ''
        }
        claim(i, phrase.length)
        add(kind, phrase, i, phrase.length, tag)
      }
    }
    // Preserve enumerated page lists, routing details and sign-off conditions.
    for (const [tag, pattern] of [
      [
        'names',
        /\b(?:home|about(?: us)?|services|pricing|contact(?: us)?|portfolio|faq)(?:\s*(?:,\s*(?:and )?|& |and |aur |\/\s*)(?:home|about(?: us)?|services|pricing|contact(?: us)?|gallery|portfolio|blog|faq))+\b/gi
      ],
      [
        'route',
        /\b(?:send|route|forward|deliver|go|email|submissions? to)[^.!?\n;]{0,36}?(?:inbox|crm|email|team|slack|google sheets?|\S+@\S+\.\w+)/gi
      ],
      ['approval', /\b(?:acceptance criteria|approved when|approved if|sign off when)[^.!?;\n]+/gi],
      ['quantity', /\b\d+\s+products?\b/gi]
    ]) {
      for (const m of findAll(s, pattern)) {
        if (tag === 'route' && !rows.some((r) => r.tag === 'form' && r.kind === 'confirmed')) continue
        const kind = context(m.index, m[0].length)
        add(kind, m[0], m.index, m[0].length, tag)
        if (kind === 'confirmed') tags.add(tag)
      }
    }
    const dates = findAll(s, date).filter((m) => context(m.index, m[0].length) !== 'excluded')
    for (const m of dates) {
      const i = m.index,
        prefix =
          s
            .slice(0, i)
            .match(
              /\b(?:launch|go live|delivery|deliver|due|finish|deadline|ready|complete|publish|by|before|on|until)(?: date)?(?: is| for| by| on| of|:)?\s*$/i
            )?.[0] || ''
      const suffix =
        s
          .slice(i + m[0].length)
          .match(/^\s+(?:tak|tk|se pehle|ko(?: live| launch| deliver)?|ki deadline)\b/i)?.[0] || ''
      const val = prefix + m[0] + suffix,
        kind = dates.length > 1 || (!prefix && !suffix) ? 'unclear' : context(i - prefix.length, val.length)
      add(kind, val, i - prefix.length, val.length, 'date')
      if (kind === 'confirmed') tags.add('deadline')
      else questions.set('timing', 'Which date is the final deadline, and what is due on each date?')
    }
    for (const m of findAll(
      s,
      /\b(?:\d+\s+(?:din|dinon|hafte|hafton|mahine|days?|weeks?)\s+(?:ke andar|mein|me|mai|tak)|(?:in|within)\s+\d+\s+(?:business |working )?(?:days?|weeks?|months?))\b/i
    )) {
      const status = context(m.index, m[0].length)
      add(status, m[0], m.index, m[0].length, 'duration')
      if (status !== 'confirmed') continue
      tags.add('duration')
      ask('start', 'When does the delivery period start?')
    }
    for (const m of findAll(
      s,
      /(?:[$€£₹]|(?:\b(?:usd|inr|rs\.?|eur|gbp))\s*)\s*\d(?:[\d,]*\d)?(?:\.\d+)?(?:[kK]|\s*(?:hazaa?r|hajaa?r|lakh|lac))?|\b\d(?:[\d,]*\d)?(?:\.\d+)?k?\s*(?:inr|usd|rupees|rupay[e]?|rupiye|rupaye|rs|dollars|euros)|\b\d+(?:\.\d+)?\s*(?:hazaa?r|hajaa?r|lakh|lac|k)(?:\s*(?:rupees|rs|rupaye|rupay|inr))?\b/i
    )) {
      if (overlaps(m.index, m[0].length)) continue
      const kind = context(m.index, m[0].length)
      add(kind, m[0], m.index, m[0].length, 'price')
      claim(m.index, m[0].length)
      if (kind === 'confirmed') tags.add('price')
    }
    for (const m of findAll(
      s,
      /\bbudget\s*(?:(?:hai|ka|lagbhag|around|approx|is|of|max|maximum)\s*|[:=-]\s*)?\d(?:[\d,]*\d)?\b/gi
    )) {
      if (overlaps(m.index, m[0].length)) continue
      const kind = context(m.index, m[0].length)
      add(kind, m[0], m.index, m[0].length, 'price')
      if (kind === 'confirmed') {
        tags.add('price')
        ask('currency', 'Which currency is the budget in?')
      }
    }
    const grouped = new Map()
    for (const row of rows.filter((r) => r.tag === 'count' || features.some(([t]) => r.tag === t))) {
      const key = row.quote
        .toLowerCase()
        .replace(noHindi, '')
        .replace(/\s+(?:(?:ki|ka|ko|bhi|abhi|add|include|karna)\s+)*(?:nahi|nahin|nhi|mat)\b.*$/i, '')
        .replace(
          /^.*\b(?:no|without|exclude|skip|remove|avoid|omit|except|need|want|include|add)\s+(?:an? )?/,
          ''
        )
        .replace(/ (?:is |are )?not (needed|required|necessary)$/, '')
      if (!grouped.has(key)) grouped.set(key, [])
      grouped.get(key).push(row)
    }
    for (const entries of grouped.values()) {
      if (new Set(entries.map((r) => r.kind)).size > 1) entries.forEach((r) => (r.kind = 'unclear'))
    }
    rows.sort((a, b) => a.start - b.start)
    for (const row of rows) {
      if (row.tag !== 'count' && !features.some(([t]) => row.tag === t)) continue
      if (row.kind === 'unclear')
        ask('scope-' + row.quote.toLowerCase(), 'Should “' + row.quote + '” be included in this version?')
      if (row.kind !== 'confirmed') continue
      tags.add(row.tag)
      const phrase = row.quote
        .replace(/\bpages? (?:ki|ka|waali|wali) /i, 'page ')
        .replace(
          /^(ek|do|teen|tin|chaar|char|paanch|panch|chhe|saat|aath|nau|das)(?=[ -]pages?\b)/i,
          (n) =>
            ({
              ek: 1,
              do: 2,
              teen: 3,
              tin: 3,
              chaar: 4,
              char: 4,
              paanch: 5,
              panch: 5,
              chhe: 6,
              saat: 7,
              aath: 8,
              nau: 9,
              das: 10
            })[n.toLowerCase()]
        )
        .replace(/^(\d+) page (website|site|store|blog|portfolio)$/i, '$1-page $2')
      if (row.tag === 'count' && /^\d+ pages?$/i.test(phrase)) {
        const name = phrase.replace(/ page$/i, ' pages').replace(/^1 pages$/i, '1 page')
        if (!tasks.includes('Build ' + name)) {
          tasks.push('Build ' + name)
          taskRows.push(row)
        }
        continue
      }
      const plural =
        /s$/i.test(phrase) ||
        (!/(?:website|site|portfolio|store|blog)$/i.test(phrase) &&
          new RegExp('^(?:' + numbers + ') ', 'i').test(phrase))
      const article = plural ? '' : /^[aeiou]/i.test(phrase) ? 'an ' : 'a '
      const action = ['site', 'landing', 'store', 'count', 'other'].includes(row.tag) ? 'Build ' : 'Add '
      let task = action + article + phrase
      if (['integration', 'payments', 'account', 'booking', 'quality', 'cart'].includes(row.tag))
        task = 'Include ' + phrase
      if (/^(?:mobile[ -]friendly|responsive|multilingual|bilingual|mobile[ -]first)$/i.test(phrase))
        task = 'Make the layout ' + phrase
      if (
        /^(?:business cards?|logo|brochure|poster|flyer|wireframes?|brand identity|presentation|redesign)/i.test(
          phrase
        )
      )
        task = 'Design ' + article + phrase
      if (!tasks.some((t) => t.toLowerCase() === task.toLowerCase())) {
        tasks.push(task)
        taskRows.push(row)
      }
    }
    // A short interpretation makes the exact quote useful as evidence.
    const meanings = {
      style: 'Visual style',
      timing: 'Timing',
      budget: 'Budget',
      size: 'Quantity or scope',
      standard: 'Success criteria',
      price: 'Amount',
      date: 'Date',
      names: 'Pages',
      duration: 'Delivery period',
      route: 'Form routing',
      quantity: 'Catalog size'
    }
    for (const row of rows) {
      if (row.kind === 'excluded') continue
      if (meanings[row.tag]) row.text = meanings[row.tag] + ' — ' + row.quote
      else if (row.kind === 'unclear') row.text = 'Check scope of “' + row.quote + '”'
      else if (row.tag === 'owner')
        row.text = row.text.replace('Client responsibility: ', 'Client responsibility — ')
    }
    const missing = (tag, label, q) => {
      if (!questions.has(tag)) {
        add('missing', label, -1, 0, tag)
        ask(tag, q)
      }
    }
    const web = ['site', 'landing', 'count', 'store', 'pages'].some((t) => tags.has(t))
    if (!tasks.length)
      missing('goal', 'Main deliverable', 'What should we build, and what should the finished result do?')
    if (
      web &&
      !tags.has('names') &&
      !tags.has('landing') &&
      !/\b(?:home|about|contact|services|pricing)\b.{0,25}\b(?:about|contact|services|pricing|home)\b/i.test(
        s
      )
    ) {
      missing(
        'pages',
        tags.has('count') ? 'Page names' : 'Page count and names',
        tags.has('count')
          ? 'Which pages should the site include?'
          : 'How many pages do you need, and what are their names?'
      )
    }
    if (tags.has('form') && !tags.has('route'))
      missing('route', 'Form destination', 'Where should form submissions go?')
    if (tags.has('store') || tags.has('catalog'))
      if (!/\d+\s+products/i.test(s))
        missing('products', 'Catalog size', 'How many products should be available at launch?')
    if (tags.has('payments') && !/\b(?:stripe|paypal|upi|razorpay)\b/i.test(s))
      missing('method', 'Payment method', 'Which payment provider and currency should checkout use?')
    if (tags.has('booking'))
      missing(
        'slots',
        'Booking rules',
        'Which time slots can visitors book, and how should bookings be confirmed?'
      )
    if (tags.has('account'))
      missing('access', 'Account permissions', 'Which user roles and permissions do you need?')
    if (!tags.has('deadline') && !tags.has('duration') && questions.has('timing'))
      add('missing', 'Exact delivery date', -1, 0, 'timing')
    if (!tags.has('deadline') && !tags.has('duration'))
      missing('timing', 'Delivery date', 'What is the target delivery date?')
    if (web && !tags.has('owner'))
      missing('assets', 'Content ownership', 'Who will supply the text, images and brand assets?')
    if (!tags.has('price') && questions.has('budget')) add('missing', 'Budget range', -1, 0, 'budget')
    if (questions.has('style')) add('missing', 'Visual reference', -1, 0, 'style')
    if (!tags.has('price'))
      missing('budget', 'Budget range', 'What budget range and currency should we plan for?')
    if (!tags.has('approval'))
      missing('approval', 'Approval criteria', 'What will you check before approving the work?')
    if (!web && !tags.has('other')) ask('audience', 'Who will use the finished product?')
    return { rows, tasks, taskRows, questionIds: [...questions.keys()], questions: [...questions.values()] }
  }
  if (typeof module !== 'undefined') module.exports = review
  else root.reviewRequest = review
})(globalThis)
