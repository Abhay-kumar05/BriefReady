'use strict'
const L = (en, hi) => (hinglish ? hi : en)
const local = (values) => values[Number(hinglish)]
const answerDrafts = new Map()
let versions = []
function changed() {
  dirty = true
  pristine = false
}
function savedCount() {
  try {
    $('savedCount').textContent = JSON.parse(localStorage.getItem(storageKey) || '[]').length
  } catch {
    $('savedCount').textContent = '–'
  }
}
function upgradeLegacy() {
  if (groups.flags) return
  const next = Brief.analyze(message)
  // Upgrade v1 records without replacing authored text or losing checked tasks.
  for (const k of Object.keys(meta)) {
    for (const [i, r] of groups[k].entries()) {
      const related = next[k].find((t) =>
        r.quote ? t.start === r.start && r.quote === t.quote : r.text === t.text
      )
      if (k === 'questions') r.id = related?.id || 'legacy-' + i
      if (r.edited) r.manual = true
      if (related && !r.edited) Object.assign(r, related)
    }
  }
  Object.assign(groups, { flags: next.flags, notes: false, tone: 0, drafts: {} })
}
function positionToast() {
  document.body.style.removeProperty('--status-height')
  const n = $('toast')
  n.style.top = ''
  n.style.bottom = ''
  n.style.left = ''
  // Prefer free space in the left column. On small screens find a clear gap.
  const rect = n.getBoundingClientRect()
  const occupied = [
    ...document.querySelectorAll(
      'button,textarea,input,a,.item,.risk,#original,.sample,.reply,h2,h3,.summary,summary'
    )
  ]
    .map((x) => x.getBoundingClientRect())
    .filter((b) => b.height && b.right > rect.left && b.left < rect.right)
  for (let y = innerHeight - rect.height - 24; y >= 8; y -= 6) {
    if (!occupied.some((b) => y + rect.height + 3 > b.top && y - 3 < b.bottom)) {
      n.style.top = y + 'px'
      n.style.bottom = 'auto'
      return
    }
  }
  // Reserve a status row if there is no free corner.
  document.body.style.setProperty('--status-height', rect.height + 16 + 'px')
  n.style.top = '8px'
  n.style.bottom = 'auto'
}
function summary() {
  const { value, c, u, m, level } = Brief.score(groups)
  const host = $('summary')
  host.className = 'summary level' + level
  const ring = el('span', 'ring', value + '%')
  ring.style.setProperty('--value', value + '%')
  const block = el('div', 'stats')
  const caption = el('strong', '', L('Clarity', 'Kitna clear hai'))
  const state = el(
    'span',
    'status',
    L(
      ['Ready to quote', 'Needs clarification', 'High scope risk'][level],
      ['Quote bhej sakte hain', 'Kuch baatein baaki hain', 'Kaam ka risk zyada hai'][level]
    )
  )
  block.append(
    caption,
    state,
    el(
      'small',
      '',
      c + ' ' + tr('Confirmed') + '  ·  ' + u + ' ' + tr('Unclear') + '  ·  ' + m + ' ' + tr('Missing')
    )
  )
  host.replaceChildren(ring, block)
  host.title = L(
    'Confirmed items divided by confirmed, unclear and missing items. Warnings affect the risk label.',
    'Pakka hissa, sabhi pakke aur baaki sawaalon ke hisaab se. Risk label warnings bhi dekhta hai.'
  )
}
function extraLines() {
  const result = [L('Clarity', 'Kitna clear hai') + ' · ' + Brief.score(groups).value + '%']
  const active = groups.flags.filter((f) => !f.dismissed)
  if (active.length)
    result.push(
      L('Scope warnings', 'Kaam ke risk') +
        '\n' +
        active.map((f) => local(f.label) + ' · “' + f.quote + '”').join('\n')
    )
  for (const issue of Brief.schedule(groups).issues)
    result.push(local(issue.reason) + ' · ' + local(issue.name))
  return result
}
function remember(label) {
  versions.unshift({ message, groups: structuredClone(groups), label: label.slice(0, 160), at: Date.now() })
  versions.length = Math.min(versions.length, 15)
}
function scopeControls() {
  const update = button(L('Client update', 'Naya message'), followup, 'plus', 'outline')
  update.id = 'followup'
  const list = button(L('Versions', 'Purane version') + ' · ' + versions.length, versionList, 'history')
  list.disabled = !versions.length
  const actions = el('div', 'actions')
  actions.id = 'scopeActions'
  actions.append(update, list)
  popup(L('Changes', 'Badlav'), [actions])
}
function versionList() {
  const parts = [
    el(
      'small',
      '',
      L(
        'Up to 15 previous states. Restore a snapshot to undo the changes made since then.',
        'Pichhle 15 version tak rakhe jaate hain. Restore karne se us waqt ka brief wapas aayega.'
      )
    )
  ]
  versions.forEach((snapshot, i) => {
    const d = el('details', 'snapshot'),
      s = el(
        'summary',
        '',
        new Date(snapshot.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
          ' · ' +
          snapshot.label
      )
    const back = button(
      i ? L('Restore version', 'Wapas lao') : L('Undo last change', 'Pichhla badlav hatao'),
      () => {
        remember(L('Before restore', 'Restore se pehle'))
        message = snapshot.message
        input.value = message
        groups = structuredClone(snapshot.groups)
        answerDrafts.clear()
        count()
        closeDialog()
        changed()
        showReview(true)
        toast(L('Version restored', 'Version wapas aa gaya'))
      },
      '',
      'outline'
    )
    const before = snapshot.groups
    d.append(
      s,
      el('p', '', snapshot.message),
      el('strong', '', tr('Checklist')),
      el('p', '', before.tasks.map((t) => itemText(t, 'tasks')).join('\n'))
    )
    const diff = el('p', '', before.confirmed.map((r) => itemText(r, 'confirmed')).join(' · '))
    d.append(diff, back)
    if (!i) d.open = true
    parts.push(d)
  })
  popup(L('Version history', 'Purane version'), parts, [button('Done', closeDialog)])
}
function followup() {
  const field = el('textarea')
  field.rows = 4
  field.placeholder = L('For example, “Make it five pages.”', 'Jaise “Ab 5 pages chahiye.”')
  field.setAttribute('aria-label', L('Follow-up message', 'Naya message'))
  const error = el('small', 'danger')
  popup(
    L('Client update', 'Client ka naya message'),
    [
      el(
        'p',
        '',
        L(
          'Paste a follow-up. You can compare the proposed brief before accepting it.',
          'Naya message paste karo. Apply karne se pehle dono brief mila kar dekho.'
        )
      ),
      field,
      error
    ],
    [
      button('Cancel', closeDialog),
      button(
        L('Compare changes', 'Badlav dekho'),
        () => {
          const v = field.value.trim()
          if (!/[\p{L}\p{N}]/u.test(v) || v.length + 1 + message.length > 4000) {
            error.textContent = L(
              'Enter a reply. Combined limit is 4,000 characters.',
              'Jawab likho. Dono messages mila kar 4,000 characters tak.'
            )
            return
          }
          previewChange(v, true)
        },
        '',
        'primary'
      )
    ]
  )
  field.focus()
}
function previewChange(v, append) {
  const next = Brief.revise(message, groups, v, append)
  const views = el('div', 'compare')
  for (const [name, quote, g] of [
    [L('Current', 'Abhi'), message, groups],
    [L('Proposed', 'Badlav ke baad'), v, next.groups]
  ]) {
    const col = el('section')
    col.append(el('h3', '', name), el('blockquote', '', quote))
    for (const k of ['confirmed', 'excluded', 'tasks']) {
      if (!g[k].length) continue
      col.append(el('strong', '', tr(meta[k][0])))
      for (const t of g[k])
        col.append(el('p', !groups[k].some((r) => r.text === t.text) ? 'added' : '', '• ' + itemText(t, k)))
    }
    views.append(col)
  }
  const reject = () => {
    closeDialog()
    if (!append) $('cancelEdit').click()
  }
  popup(
    L('Review scope changes', 'Badlav check karo'),
    [
      views,
      el(
        'small',
        '',
        L(
          'Review the whole proposal. Approval refreshes generated items. Earlier versions remain available.',
          'Poora badlav check karo. Approval par brief update hoga. Purane version dekh sakte ho.'
        )
      )
    ],
    [
      button(L('Reject', 'Mana karo'), reject),
      button(
        L('Approve changes', 'Badlav manzoor karo'),
        () => {
          remember((append ? L('Follow-up', 'Naya message') : L('Request edit', 'Message badla')) + ' · ' + v)
          chosenSample = null
          message = next.message
          input.value = message
          groups = next.groups
          tab = 'findings'
          answerDrafts.clear()
          closeDialog()
          changed()
          count()
          showReview(true)
          toast(L('Brief and checklist updated', 'Brief aur checklist update ho gaye'))
        },
        '',
        'primary'
      )
    ]
  )
  modal.scrollTop = 0
}
function dateEditor(event) {
  const id = event.id
  const field = el('input')
  field.type = 'text'
  field.placeholder = L('20 Jan or 2027-01-20', '20 Jan ya 2027-01-20')
  field.setAttribute('aria-label', local(event.name))
  field.value = event.date?.label || ''
  const options = el('div', 'actions')
  const error = el('small', 'danger')
  for (const r of event.original)
    if (r.date)
      options.append(
        button(
          '“' + r.quote + '”',
          () => {
            field.value = r.date.label
            field.focus()
          },
          '',
          'outline'
        )
      )
  const commit = () => {
    const dt = Brief.dateOf(field.value)
    if (!dt) {
      error.textContent = L('Use a valid date, e.g. 20 Jan.', 'Sahi date likho, jaise 20 Jan.')
      return
    }
    remember(local(event.name) + ' → ' + dt.label)
    let q = event.chosen || groups.questions.find((q) => q.id === 'date-' + id)
    if (!q) {
      q = Brief.dateQuestion(id, event.original)
      groups.questions.push(q)
    }
    if (q.id === 'timing' && event.original.length) q.id = 'date-' + id
    Brief.answer(groups, q, dt.label)
    q.reviewed = true
    const entry = groups.confirmed.at(-1)
    entry.reviewer = true
    closeDialog()
    changed()
    render()
    toast(L('Timeline updated', 'Dates update ho gayi'))
  }
  field.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      commit()
    }
  }
  popup(
    local(event.name) + ' · ' + L('Choose date', 'Date chuno'),
    [
      options,
      field,
      el('small', '', L('Use day/month/year for numeric dates.', 'Number mein din/mahina/saal likho.')),
      error
    ],
    [button('Cancel', closeDialog), button(L('Apply', 'Lagu karo'), commit, '', 'primary')]
  )
  field.focus()
  field.select()
}
function askClient(event) {
  const id = 'date-' + event.id
  let q = groups.questions.find((q) => q.id === id)
  if (!q) {
    q = Brief.dateQuestion(event.id, event.original)
    groups.questions.push(q)
  }
  if (q.answer) {
    remember(q.answer)
    Brief.undoAnswer(groups, q)
  }
  if (event.other && !q.edited)
    Object.assign(q, {
      text:
        event.other.name[0] +
        ' is scheduled for ' +
        event.other.date.label +
        '. Which later launch date works for you?',
      hi:
        event.other.name[1] +
        ' ' +
        event.other.date.label +
        ' ko hai. Iske baad launch ki kaunsi date rakhein?'
    })
  Brief.arrange(groups)
  changed()
  tab = 'questions'
  render()
  $('questions').scrollIntoView({ block: 'start' })
}
function renderTimeline() {
  const { issues, events } = Brief.schedule(groups)
  if (!events.length && !issues.length) return
  const box = el('section', 'timeline')
  box.append(el('h3', '', L('Project timeline', 'Project ki dates')))
  const controls = el('div', 'actions')
  for (const event of events) {
    const b = button(
      local(event.name) + ' · ' + event.date.label,
      () => dateEditor(event),
      'pencil',
      'outline'
    )
    controls.append(b)
  }
  box.append(controls)
  for (const item of issues) {
    const row = el('div', 'conflict')
    row.append(el('strong', '', local(item.reason) + ' · ' + local(item.name)))
    const choices = el('div', 'actions')
    for (const r of [...(item.other?.original || []), ...item.original]) {
      const b = button('“' + r.quote + '”', () => highlight(r, b), '', 'quote')
      choices.append(b)
    }
    const actions = el('div', 'actions')
    actions.append(
      button(L('Choose date', 'Date chuno'), () => dateEditor(item), '', 'outline'),
      button(L('Ask client', 'Client se pucho'), () => askClient(item))
    )
    row.append(choices, actions)
    box.append(row)
  }
  $('groups').append(box)
}
function renderFlags() {
  if (!groups.flags.length) return
  const active = groups.flags.filter((f) => !f.dismissed)
  const section = el('section', 'risks')
  const heading = el('div', 'row')
  heading.append(el('h3', '', L('Scope warnings', 'Kaam ke risk') + ' · ' + active.length))
  if (active.length < groups.flags.length)
    heading.append(
      button(L('Restore dismissed', 'Hataye risk dikhao'), () => {
        groups.flags.forEach((f) => (f.dismissed = false))
        changed()
        render()
      })
    )
  section.append(heading)
  for (const f of active) {
    const box = el('div', 'risk')
    const top = el('div', 'actions')
    top.append(
      el('strong', '', local(f.label)),
      el('span', f.high ? 'high' : 'medium', f.high ? L('High', 'Zyada') : L('Medium', 'Madhyam')),
      quoteButton(f, box)
    )
    box.append(top, el('small', '', local(f.why)))
    const detail = el('details')
    const line = el('summary', '', L('Suggested reply', 'Kya keh sakte hain'))
    detail.append(
      line,
      el('p', '', local(f.note)),
      button(
        L('Copy', 'Copy karo'),
        () => copyText(local(f.note), L('Copied', 'Copy ho gaya')),
        'copy',
        'outline'
      )
    )
    const dismiss = button(L('Dismiss', 'Hatao'), () => {
      f.dismissed = true
      changed()
      render()
    })
    dismiss.className = 'dismiss'
    box.append(dismiss, detail)
    section.append(box)
  }
  $('groups').append(section)
}
function shareLink(value) {
  const link = el('a', 'wa', L('Share on WhatsApp', 'WhatsApp par bhejo'))
  link.rel = 'noopener noreferrer'
  link.target = '_blank'
  link.href = 'https://wa.me/?text=' + encodeURIComponent(value)
  return link
}
function answerRow(q, i) {
  const row = el('section', 'ask')
  const shown = itemText(q, 'questions')
  const heading = el('div', 'row')
  heading.append(el('span', '', i + '. ' + shown))
  if (!q.answer) {
    const pencil = button('', () => edit('questions', q), 'pencil')
    pencil.setAttribute('aria-label', tr('Edit') + ' ' + shown)
    heading.append(pencil)
  }
  row.append(heading)
  if (q.answer)
    row.append(
      el(
        'p',
        'answered',
        (q.reviewed ? L('Selected date', 'Chuni hui date') : L('Answered', 'Jawab mila')) + ' · ' + q.answer
      )
    )
  const operations = el('div', 'actions')
  const expand = button(
    q.answer ? tr('Edit') : L('Answer', 'Jawab likho'),
    () => {
      answerDrafts.set(q.id, q.answer || '')
      expandInput()
      row.querySelector('input').focus()
    },
    '',
    'link'
  )
  operations.append(expand)
  if (q.answer)
    operations.append(
      button(L('Undo', 'Wapas lo'), () => {
        remember(L('Undo answer', 'Jawab hataya') + ' · ' + q.answer)
        Brief.undoAnswer(groups, q)
        changed()
        render()
      })
    )
  row.append(operations)
  function expandInput() {
    operations.hidden = true
    const form = el('form', 'answer')
    const field = el('input')
    field.type = 'text'
    field.required = true
    field.maxLength = 600
    field.placeholder = L("Type the client's reply…", 'Client ka jawab yahan likho…')
    field.setAttribute('aria-label', shown)
    field.value = answerDrafts.get(q.id)
    const hint = el('small')
    function preview() {
      field.setCustomValidity('')
      answerDrafts.set(q.id, field.value)
      hint.textContent = L('Apply to update your brief', 'Apply karne par brief badlega')
      if (field.value.trim()) {
        const g = structuredClone(groups)
        const k = Brief.answer(
          g,
          g.questions.find((t) => t.id === q.id),
          field.value.trim()
        )
        hint.textContent = tr(meta[k][0]) + ' → ' + itemText(g[k].at(-1), k)
      }
    }
    field.oninput = preview
    preview()
    const apply = el('button', 'primary', L('Apply', 'Lagu karo'))
    apply.type = 'submit'
    form.append(
      field,
      hint,
      apply,
      button('Cancel', () => {
        answerDrafts.delete(q.id)
        form.remove()
        operations.hidden = false
        expand.focus()
      })
    )
    form.onsubmit = (e) => {
      e.preventDefault()
      const value = field.value.trim()
      if (!value || (q.id.startsWith('date-') && !Brief.dateOf(value))) {
        field.setCustomValidity(
          L('Enter a valid answer or date (e.g. 20 Jan).', 'Jawab ya sahi date likho (jaise 20 Jan).')
        )
        field.reportValidity()
        return
      }
      remember(shown + ' → ' + value)
      delete q.reviewed
      const k = Brief.answer(groups, q, value)
      answerDrafts.delete(q.id)
      changed()
      render()
      toast(
        k === 'confirmed'
          ? L('Added to Confirmed requirements', 'Confirmed requirements mein add ho gaya')
          : tr('Out of scope')
      )
    }
    row.append(form)
  }
  if (answerDrafts.has(q.id)) expandInput()
  return row
}
function replyText(queue) {
  const tone = groups.tone
  const intro =
    L(
      [
        'Hi! Thanks for sharing the details for ',
        'Hello, here is my understanding of ',
        'Before I commit to '
      ],
      [
        'Hi! Details bhejne ke liye shukriya. Project hai ',
        'Namaste, maine is project ke baare mein ye samjha hai — ',
        'Kaam pakka karne se pehle ye baatein tay kar lein — '
      ]
    )[tone] +
    displayTitle() +
    (tone === 2 && !hinglish ? ', let’s agree on the scope.' : '.')
  const recap = groups.confirmed
    .filter((r) => !r.reply || r.reviewer)
    .slice(0, tone === 1 ? 4 : 2)
    .map((r) => itemText(r, 'confirmed'))
  const body = recap.length ? (tone === 1 ? recap.map((x) => '• ' + x).join('\n') : recap.join(' · ')) : ''
  const questions = queue.length
    ? L('Could you confirm the following?', 'Ye baatein confirm kar denge?') +
      '\n' +
      queue.map((q, i) => i + 1 + '. ' + itemText(q, 'questions')).join('\n')
    : ''
  const notes = groups.notes
    ? [...new Set(groups.flags.filter((f) => !f.dismissed).map((f) => local(f.note)))].join('\n')
    : ''
  const end = L(
    [
      'Once you confirm, I’ll send a quote and a start date. Thanks!',
      'Please confirm these details so I can finalise the quote and start date.',
      'I’ll schedule work once scope, revision limits, budget and dates are agreed in writing.'
    ],
    [
      'Aap confirm kar do, phir main quote aur start date bhejunga. Shukriya!',
      'Kripya details confirm kar dein, taaki main quote aur start date final kar sakoon.',
      'Scope, revision limit, budget aur dates likhit mein tay hone par hi kaam schedule karunga.'
    ]
  )[tone]
  return [intro, body, questions, notes, end].filter(Boolean).join('\n\n')
}
function composerCard(open) {
  const box = el('section', 'reply')
  box.append(el('h3', '', L('Ready-to-send reply', 'Bhejne ke liye jawab')))
  const tones = el('div', 'tones')
  const reset = button(L('Reset', 'Reset karo'), () => {
    delete groups.drafts[draftKey()]
    changed()
    refresh()
  })
  const field = el('textarea')
  field.rows = 9
  field.setAttribute('aria-label', L('Reply preview', 'Jawab ka draft'))
  const copyBtn = button(
    L('Copy reply', 'Jawab copy karo'),
    () => copyText(field.value, L('Reply copied', 'Jawab copy ho gaya')),
    'copy',
    'primary'
  )
  const share = shareLink('')
  const prior = el('details', 'prior')
  const oldText = el('p')
  prior.append(el('summary', '', L('Earlier custom draft', 'Pehle ka draft')), oldText)
  // Keep the old primary key so existing hand-edited drafts remain accessible.
  const draftKey = (legacyFollowUp = false) => [hinglish, groups.tone, legacyFollowUp, groups.notes].join('/')
  let base = ''
  function update() {
    share.href = 'https://wa.me/?text=' + encodeURIComponent(field.value)
    reset.hidden = field.value === base
    copyBtn.disabled = share.hidden = !field.value.trim()
  }
  function refresh() {
    ;[...tones.children].forEach((b, i) => b.setAttribute('aria-pressed', i === groups.tone))
    base = replyText(open)
    const draft = groups.drafts[draftKey()]
    field.value = draft?.base === base ? draft.text : base
    const previous = [draft, groups.drafts[draftKey(true)]]
      .filter((d) => d && d.base !== base && d.text !== d.base)
      .map((d) => d.text)
    prior.hidden = !previous.length
    oldText.textContent = previous.join('\n\n')
    update()
  }
  field.oninput = () => {
    groups.drafts[draftKey()] = { base, text: field.value }
    changed()
    update()
  }
  L(['Friendly', 'Professional', 'Firm'], ['Dostana', 'Professional', 'Seedhi baat']).forEach((label, i) => {
    tones.append(
      button(label, () => {
        groups.tone = i
        changed()
        refresh()
      })
    )
  })
  const include = el('label', 'checkNotes')
  const chk = el('input')
  chk.type = 'checkbox'
  chk.checked = groups.notes
  chk.onchange = () => {
    groups.notes = chk.checked
    changed()
    refresh()
  }
  include.append(chk, L('Include scope & timeline notes', 'Scope aur dates ke notes jodo'))
  include.hidden = !groups.flags.some((f) => !f.dismissed)
  const actions = el('div', 'actions')
  actions.append(copyBtn, share, reset)
  box.append(
    tones,
    include,
    field,
    prior,
    actions,
    el(
      'small',
      '',
      L(
        'WhatsApp opens a draft in a new tab. Review it before sending.',
        'WhatsApp mein draft khulega. Bhejne se pehle check karo.'
      )
    )
  )
  refresh()
  return box
}
function renderQuestions() {
  const open = Brief.open(groups),
    answered = groups.questions.filter((q) => q.answer)
  const box = el('section', 'group')
  box.id = 'questions'
  const head = el('div', 'row')
  head.append(
    el('h3', '', tr('Client questions')),
    button('Add', () => edit('questions'), 'plus')
  )
  box.append(head)
  if (!open.length) box.append(el('small', '', L('No open questions.', 'Sab sawaal clear hain.')))
  open.forEach((q, i) => box.append(answerRow(q, i + 1)))
  if (answered.length) {
    const d = el('details', 'answeredList')
    d.append(el('summary', '', L('Answered', 'Jawab mil gaye') + ' (' + answered.length + ')'))
    answered.forEach((q, i) => d.append(answerRow(q, i + 1)))
    d.open = answered.some((q) => answerDrafts.has(q.id))
    box.append(d)
  }
  $('groups').append(box, composerCard(open))
}
