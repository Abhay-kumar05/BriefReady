'use strict'
const $ = (id) => document.getElementById(id)
let hinglish = false
const tr = (text) =>
  hinglish && Object.hasOwn(BriefLanguage.labels, text) ? BriefLanguage.labels[text] : text
const itemText = (row, key) =>
  row.hi != null ? Brief.show(row, hinglish) : hinglish ? BriefLanguage.localize(row, key) : row.text
function el(tag, cls = '', value = '') {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = value
  return node
}
// Only local, pre-bundled icons reach the HTML parser. All user text is plain text.
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.innerHTML = icons[name]
  return svg
}
document.querySelectorAll('[data-i]').forEach((i) => i.replaceWith(icon(i.dataset.i)))
function button(label, fn, name = '', cls = '') {
  const b = el('button', cls, cls === 'term' || cls === 'quote' ? label : tr(label))
  b.type = 'button'
  b.onclick = fn
  if (name) b.prepend(icon(name))
  return b
}
let timer
function toast(message) {
  clearTimeout(timer)
  $('toast').textContent = tr(message)
  $('toast').hidden = false
  positionToast()
  timer = setTimeout(() => ($('toast').hidden = true), 2700)
}
const modal = $('modal'),
  input = $('request')
modal.setAttribute('aria-labelledby', 'dialogTitle')
function closeDialog() {
  modal.close()
  $('body').replaceChildren()
  $('choices').replaceChildren()
}
$('close').onclick = closeDialog
modal.oncancel = () => {
  closeDialog()
}
function popup(title, content, buttons = []) {
  $('dialogTitle').textContent = tr(title)
  $('body').replaceChildren(...content)
  $('choices').replaceChildren(...buttons)
  modal.showModal()
}
function confirmAction(title, message, label, action) {
  popup(
    title,
    [el('p', '', tr(message))],
    [
      button('Cancel', closeDialog),
      button(
        label,
        () => {
          closeDialog()
          action()
        },
        '',
        'primary'
      )
    ]
  )
}
$('changes').onclick = scopeControls
$('help').onclick = () => {
  const tips = hinglish
    ? [...BriefLanguage.tips]
    : [
        [
          'Start with a message. ',
          'Paste a short English or Hinglish website request or choose an example. Remove private details, then select Review request.'
        ],
        [
          'Check the evidence. ',
          'Select an underlined finding or source quote to highlight its exact wording. Use the pencil to edit, reclassify or delete an item.'
        ],
        ['Prepare a reply. ', 'Review all open questions in the draft before sending.'],
        [
          'Choose what to keep. ',
          'Save keeps a copy in this browser’s local storage until deleted or cleared. Anyone with this browser profile can see it. Unsaved drafts disappear on refresh.'
        ]
      ]
  tips.splice(
    2,
    1,
    ...(hinglish
      ? [
          [
            'Badlav dekho. ',
            'Badlav mein Naya message chuno aur follow-up compare karo. Approval ke baad Purane version se pehle ka brief wapas la sakte ho.'
          ],
          [
            'Dates check karo. ',
            'Alag dates milne par date chuno ya client se pucho. Number wali date mein din pehle likho.'
          ],
          [
            'Sawaal kholo. ',
            'Jawab likho aur apply karo. Saare baaki sawaal ek hi draft mein aayenge. WhatsApp kholne se pehle text padh lo.'
          ]
        ]
      : [
          [
            'Review changes. ',
            'Open Changes and select Client update to compare a follow-up with the brief. Approve or reject it, then use Versions to undo.'
          ],
          [
            'Check dates. ',
            'Choose a date or ask the client about conflicting milestones. Numeric dates use day/month/year or ISO.'
          ],
          [
            'Answer and reply. ',
            'In Questions, record a reply and apply it. The reply includes every unanswered question. Only share a draft after checking its contents.'
          ]
        ])
  )
  popup(
    'How to use BriefReady',
    tips.map(([a, b]) => {
      const p = el('p')
      p.append(el('strong', '', a), b)
      return p
    }),
    [button('Got it', closeDialog, '', 'primary')]
  )
}
const samples = [
  [
    'Website redesign',
    'globe',
    'Build a modern three-page website with a contact form ASAP. I’ll supply the photos.'
  ],
  [
    'Online store',
    'shopping-bag',
    'We need a clean online store with a product catalog, shopping cart and Stripe checkout by 15 March. No blog. Our budget is ₹45,000.'
  ],
  [
    'Design portfolio',
    'camera',
    'Please design a minimalist portfolio website with a gallery and testimonials. Maybe add a newsletter later. I will provide the images.'
  ],
  [
    'Booking site',
    'calendar-days',
    'Build a mobile-friendly website with appointment booking. We need it quickly. No online payments. We will supply the text.'
  ]
]
const subtitles = [
  'A three-page site with a contact form',
  'A product catalog, cart and checkout',
  'A gallery with testimonials',
  'An appointment calendar for mobile'
]
const fallback = 'New project brief'
let title = fallback,
  recordId = null,
  sourceMode = false,
  tab = 'findings',
  pristine = true
const isMobile = () => matchMedia('(max-width:850px)').matches
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('shortcut').textContent = '⌘ ↵'
// Track explicit sample selection only. Never translate a pasted or authored request.
let chosenSample = null
function sampleText(i, hi) {
  return hi ? BriefLanguage.examples[i] : samples[i][2]
}
function switchExample(hi) {
  if (chosenSample === null || hi === hinglish || input.value !== sampleText(chosenSample, hinglish)) return
  const next = sampleText(chosenSample, hi)
  if (message) {
    // Use the matching example's own quote offsets. Protect all review work.
    if (!sourceMode || message !== input.value || dirty || recordId || versions.length || answerDrafts.size)
      return
    groups = Brief.analyze(next)
    message = next
  }
  input.value = next
  input.scrollTop = 0
}
function drawSamples() {
  const items = samples.map(([label, name], i) => {
    const value = sampleText(i, hinglish)
    const choose = () => {
      const load = () => {
        chosenSample = i
        input.value = value
        input.scrollTop = 0
        count()
        input.focus()
      }
      if (input.value.trim() && chosenSample === null)
        confirmAction('Replace request?', 'The example will replace what you typed.', 'Use example', load)
      else load()
    }
    return { label: tr(label), name, subtitle: tr(subtitles[i]), choose }
  })
  if (window.showExampleCards) return window.showExampleCards(items)
  // Basic buttons work while the optional effects load or if unavailable.
  $('samples').replaceChildren()
  items.forEach(({ label, name, subtitle, choose }) => {
    const b = button('', choose, '', 'sample')
    const wrap = el('span', 'tile'),
      desc = el('span')
    wrap.append(icon(name))
    desc.append(el('strong', '', label), el('small', '', subtitle))
    b.append(wrap, desc, icon('chevron-right'))
    $('samples').append(b)
  })
}
function count() {
  const length = input.value.length
  $('count').textContent = length.toLocaleString('en-US') + ' / 4,000'
  $('clear').hidden = !length
  $('paste').hidden = !!length
  $('error').textContent = length > 4000 ? tr('Shorten the request to 4,000 characters or less.') : ''
  input.setAttribute('aria-invalid', length > 4000)
  if (input.value !== message) pristine = false
}
input.oninput = () => {
  chosenSample = null
  pristine = false
  count()
}
input.onkeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') $('composer').requestSubmit()
}
$('paste').onclick = async () => {
  try {
    const text = await navigator.clipboard.readText()
    if (!input.value) input.value = text
    if (!text) toast('Clipboard is empty.')
    count()
  } catch {
    toast('Use Ctrl+V, ⌘V or long-press to paste in the box.')
  }
  input.focus()
}
$('clear').onclick = () => {
  chosenSample = null
  input.value = ''
  count()
  input.focus()
}
let message = '',
  groups = {},
  dirty = false
const meta = {
  confirmed: ['Confirmed requirements', 'circle-check', '#09825d'],
  unclear: ['Unclear wording', 'circle-alert', '#ae6105'],
  missing: ['Missing decisions', 'circle-dashed', '#cb435a'],
  excluded: ['Out of scope', 'ban', '#65748b'],
  tasks: ['Deliverables checklist', 'list-checks', '#1858ee'],
  questions: ['Client questions', 'messages-square', '#7540cd']
}

const washes = { confirmed: '#d7f3e6', unclear: '#ffedc1', excluded: '#e2e6ed', missing: '#fee6ec' }
const findingKeys = ['confirmed', 'unclear', 'missing', 'excluded']
function displayTitle() {
  return title === fallback ? tr(fallback) : title
}
function setTitle(text) {
  title = text.trim() || fallback
  $('title').textContent = displayTitle()
  document.title = displayTitle() + ' — BriefReady'
}
function nameDialog(saveAfter) {
  const field = el('input')
  field.type = 'text'
  field.maxLength = 80
  field.value = displayTitle()
  field.placeholder = tr('Project name')
  field.setAttribute('aria-label', tr('Project name'))
  function apply() {
    if (saveAfter && !field.value.trim()) {
      field.setCustomValidity(tr('Name the brief first.'))
      field.reportValidity()
      return
    }
    setTitle(field.value === tr(fallback) ? fallback : field.value)
    pristine = false
    closeDialog()
    if (sourceMode) render()
    if (saveAfter) save()
  }
  field.oninput = () => field.setCustomValidity('')
  field.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      apply()
    }
  }
  popup(
    saveAfter ? 'Save to history' : 'Rename brief',
    [
      field,
      ...(saveAfter
        ? [
            el(
              'p',
              '',
              tr(
                'This saves the request and brief in this browser only. Anyone using this profile can open it.'
              )
            )
          ]
        : [])
    ],
    [button('Cancel', closeDialog), button(saveAfter ? 'Save brief' : 'Rename', apply, '', 'primary')]
  )
  field.focus()
  field.select()
}
$('rename').onclick = () => nameDialog(false)
function showReview(ready) {
  sourceMode = ready
  const editing = !ready && !!message
  document.body.classList.toggle('reviewing', ready)
  document.body.classList.toggle('editing', editing)
  $('review').hidden = !ready && !editing
  $('empty').hidden = ready || editing
  $('review').inert = editing
  $('editBanner').hidden = !editing
  $('editBanner').textContent = L(
    'Editing request · Update brief to refresh',
    'Message badal rahe ho · Brief update karo'
  )
  $('cancelEdit').hidden = !editing
  document.querySelector('.counter').hidden = ready
  for (const id of ['legend', 'editSource', 'original', 'changes']) $(id).hidden = !ready
  $('examples').hidden = ready || editing
  for (const id of ['request', 'run']) $(id).hidden = ready
  $('copyAll').disabled = !ready
  $('clear').hidden = ready || !input.value
  $('paste').hidden = ready || !!input.value
  $('runLabel').textContent = tr(message ? 'Update brief' : 'Review request')
  if (ready || editing) {
    $('error').textContent = ''
    render()
  }
  $('save').disabled = $('export').disabled = editing
  savedCount()
}
function clearState() {
  chosenSample = null
  message = ''
  groups = {}
  versions = []
  answerDrafts.clear()
  dirty = false
  recordId = null
  tab = 'findings'
  for (const id of ['original', 'groups', 'legend', 'tabs', 'paper']) $(id).replaceChildren()
}
function wipe() {
  clearState()
  input.value = ''
  setTitle(fallback)
  count()
  pristine = true
  showReview(false)
  window.scrollTo(0, 0)
  input.focus({ preventScroll: true })
}
$('reset').onclick = () => {
  if (!pristine && (input.value || message || title !== fallback))
    confirmAction(
      'Start a new brief?',
      'Any unsaved changes will be lost. Saved briefs stay in History.',
      'Start over',
      wipe
    )
  else wipe()
}
let wasClean = false
$('editSource').onclick = () => {
  wasClean = pristine
  showReview(false)
  input.focus()
}
$('cancelEdit').onclick = () => {
  input.value = message
  count()
  pristine = wasClean
  showReview(true)
  $('editSource').focus()
}
$('composer').onsubmit = (e) => {
  e.preventDefault()
  try {
    if (message && input.value !== message) {
      previewChange(input.value, false)
      return
    }
    if (!message) {
      groups = Brief.analyze(input.value)
      message = input.value
      dirty = false
      pristine = false
      tab = 'findings'
    }
    showReview(true)
    $('output').focus({ preventScroll: true })
    if (isMobile()) $('output').scrollIntoView({ block: 'start' })
  } catch (err) {
    $('error').textContent = tr(err.message)
    input.setAttribute('aria-invalid', 'true')
    input.focus()
  }
}
const links = new Map()
function quoteButton(r, line) {
  links.set(r, line)
  const b = button('“' + r.quote + '”', () => highlight(r, b), 'quote', 'quote')
  b.title = tr('Show in original request')
  return b
}
function paint(active) {
  const box = $('original')
  box.replaceChildren()
  $('legend').replaceChildren()
  const spans = []
  for (const k of findingKeys) {
    const items = groups[k]
      .flatMap((r) => [r, ...(r.also || [])])
      .filter((r) => r.quote && r.start >= 0 && message.slice(r.start, r.start + r.quote.length) === r.quote)
    if (!items.length) continue
    const label = el(
      'span',
      'tag',
      tr({ confirmed: 'Confirmed', unclear: 'Unclear', excluded: 'Excluded', missing: 'Missing' }[k])
    )
    label.style.setProperty('--tone', meta[k][2])
    label.style.setProperty('--wash', washes[k])
    $('legend').append(label)
    for (const r of items) spans.push({ k, r })
  }
  for (const r of groups.flags.filter((x) => !x.dismissed)) spans.push({ k: 'warning', r })
  const end = (r) => r.start + r.quote.length
  const points = [...new Set([0, message.length, ...spans.flatMap(({ r }) => [r.start, end(r)])])].sort(
    (x, y) => x - y
  )
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i],
      b = points[i + 1],
      part = message.slice(a, b)
    const matches = spans.filter(({ r }) => r.start <= a && end(r) >= b)
    if (!matches.length) {
      box.append(part)
      continue
    }
    const { r, k } =
      matches.find((x) => x.r === active) || matches.find((x) => x.r.reclassified) || matches[0]
    const mark = el('mark', (active === r ? 'active ' : '') + k, part)
    mark.style.setProperty('--wash', washes[k] || '#ffe5d9')
    mark.tabIndex = 0
    mark.setAttribute('role', 'button')
    mark.title = L('Find in brief', 'Brief mein dekho')
    mark.onclick = () => {
      if (tab !== 'findings') {
        tab = 'findings'
        render()
      }
      const dest = links.get(r)
      if (!dest) return
      const fold = dest.closest('details')
      if (fold) fold.open = true
      paint(r)
      dest.scrollIntoView({ block: 'center' })
      dest.querySelector('button')?.focus({ preventScroll: true })
      dest.classList.add('pulse')
      setTimeout(() => dest.classList.remove('pulse'), 1500)
    }
    mark.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault()
        mark.click()
      }
    }
    box.append(mark)
  }
}

function highlight(row, b) {
  document.querySelectorAll('.item button.active').forEach((x) => x.classList.remove('active'))
  b.classList.add('active')
  paint(row)
  const box = $('original'),
    mark = box.querySelector('mark.active')
  if (!mark) return
  box.scrollTop += mark.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2
  if (isMobile()) {
    const copy = box.cloneNode(true)
    copy.removeAttribute('id')
    copy.className = 'excerpt'
    copy.querySelectorAll('mark').forEach((m) => {
      m.removeAttribute('role')
      m.removeAttribute('tabindex')
    })
    popup('Original request', [copy], [button('Done', closeDialog, '', 'primary')])
    const focus = copy.querySelector('mark.active')
    copy.scrollTop =
      focus.getBoundingClientRect().top - copy.getBoundingClientRect().top - copy.clientHeight / 2
  }
}
function edit(key, item) {
  const area = el('textarea')
  area.rows = 4
  area.value = item ? itemText(item, key) : ''
  area.maxLength = 4000
  area.setAttribute('aria-label', tr('Item text'))
  const parts = [],
    btns = []
  const isFinding = !['questions', 'tasks'].includes(key)
  const select = el('select')
  select.setAttribute('aria-label', tr('Finding type'))
  if (isFinding) {
    for (const k of ['confirmed', 'unclear', 'missing', 'excluded'])
      select.add(new Option(tr(meta[k][0]), k, false, k === key))
    const holder = el('div', 'select')
    holder.append(select, icon('chevron-down'))
    parts.push(
      holder,
      el(
        'p',
        'small',
        tr('Changes here leave the checklist and questions as written. Review those separately.')
      )
    )
  }
  if (item?.quote) parts.push(el('p', 'small', (hinglish ? 'Original — “' : 'Source — “') + item.quote + '”'))
  parts.push(area)
  const remove = () => {
    if (item) groups[key].splice(groups[key].indexOf(item), 1)
  }
  function finish(k) {
    closeDialog()
    Brief.arrange(groups)
    changed()
    render()
    const target = $(k) || $('confirmed')
    if (target.getBoundingClientRect().top > innerHeight - 60 || target.getBoundingClientRect().bottom < 60)
      target.scrollIntoView({ block: 'start' })
    target?.querySelector('button')?.focus({ preventScroll: true })
  }
  if (item)
    btns.push(
      button(
        'Delete',
        () => {
          remember(L('Deleted', 'Hataya') + ' · ' + itemText(item, key))
          remove()
          finish(key)
        },
        'trash-2',
        'danger'
      )
    )
  btns.push(
    button('Cancel', closeDialog),
    button(
      'Save',
      () => {
        const text = area.value.trim()
        if (!text) {
          area.setCustomValidity(tr('Enter some text.'))
          area.reportValidity()
          return
        }
        const k = isFinding ? select.value : key
        const updated = item && text === itemText(item, key) ? { ...item } : { ...item, text, edited: true }
        if (
          key === 'questions' &&
          groups.questions.some((q) => q !== item && q.text.trim().toLowerCase() === text.toLowerCase())
        ) {
          area.setCustomValidity(L('Question already exists', 'Sawaal pehle se hai'))
          area.reportValidity()
          return
        }
        remember((item ? itemText(item, key) + ' → ' : '') + text)
        if (!item) {
          updated.manual = true
          updated.id = 'manual-' + Date.now()
        }
        if (isFinding) {
          updated.kind = k
          updated.manual = true
          if (item && k !== key) updated.reclassified = true
        }
        if (item && k === key) Object.assign(item, updated)
        else {
          remove()
          groups[k].push(updated)
        }
        finish(k)
      },
      '',
      'primary'
    )
  )
  area.oninput = () => area.setCustomValidity('')
  popup(
    (item ? 'Edit' : 'Add') + (isFinding ? ' finding' : key === 'tasks' ? ' deliverable' : ' question'),
    parts,
    btns
  )
  area.focus()
}

function render() {
  links.clear()
  paint()
  summary()
  $('tabs').replaceChildren()
  $('groups').replaceChildren()
  for (const [key, label, num] of [
    ['findings', 'Findings', findingKeys.reduce((a, k) => a + groups[k].length, 0)],
    ['tasks', 'Checklist', groups.tasks.length],
    ['questions', 'Questions', Brief.open(groups).length]
  ]) {
    const b = button(label, () => {
      tab = key
      render()
      $('tabs').querySelector('[aria-pressed=true]').focus({ preventScroll: true })
    })
    b.setAttribute('aria-pressed', tab === key)
    b.append(el('span', 'badge', num))
    $('tabs').append(b)
  }
  if (tab === 'findings') {
    if (isMobile())
      $('groups').append(
        el(
          'small',
          'mobileHint',
          L('Tap an underlined item to see its quote.', 'Quote ke liye underline par tap karo.')
        )
      )
    renderTimeline()
    renderFlags()
  }
  if (tab === 'questions') {
    renderQuestions()
    return
  }
  for (const key of tab === 'findings' ? findingKeys : [tab]) {
    const [title, name, tone] = meta[key]
    const rows = groups[key]
    if (key === 'excluded' && !rows.length) continue
    const section = el('section', 'group')
    section.id = key
    section.style.setProperty('--tone', tone)
    const header = el('div', 'row'),
      heading = el('h3', '', tr(title))
    heading.prepend(icon(name))
    if (tab === 'findings') heading.append(el('span', 'badge', rows.length))
    const add = button('Add', () => edit(key), 'plus')
    add.setAttribute('aria-label', hinglish ? tr(title) + ' mein jodo' : 'Add to ' + title)
    header.append(heading, add)
    section.append(header)
    if (!rows.length)
      section.append(
        el(
          'p',
          'small',
          tr(
            key === 'confirmed'
              ? 'No clear requirement matched. Check the message and add any confirmed work.'
              : 'No items yet.'
          )
        )
      )
    rows.forEach((row) => {
      const shown = itemText(row, key)
      const line = el('div', 'item')
      if (key === 'tasks') {
        const check = el('input')
        check.type = 'checkbox'
        check.checked = !!row.done
        check.setAttribute('aria-label', shown)
        check.onchange = () => {
          row.done = check.checked
          dirty = true
          pristine = false
        }
        line.append(check)
      } else {
        line.append(el('span', 'bullet', '•'))
      }
      const value = el('div', 'value')
      if (row.quote) {
        const b = button(shown, () => highlight(row, b), '', 'term')
        b.title = tr('Show in original request')
        value.append(b, quoteButton(row, line))
        for (const other of row.also || []) value.append(quoteButton(other, line))
      } else value.append(shown)
      if (row.previousQuote)
        value.append(
          el('small', '', L('Earlier source', 'Pehle ka message') + ' · “' + row.previousQuote + '”')
        )
      if (row.reply && !row.reviewer)
        value.append(el('small', 'clientTag', L('Client reply', 'Client ka jawab')))
      if (row.manual || row.reviewer)
        value.append(el('small', 'clientTag', L('Reviewer edit', 'Aapka badlav')))
      const pencil = button('', () => edit(key, row), 'pencil')
      pencil.setAttribute('aria-label', tr('Edit') + ' ' + shown)
      pencil.title = tr('Edit item')
      line.append(value, pencil)
      section.append(line)
    })

    $('groups').append(section)
  }
}
function lines(key) {
  return groups[key]
    .map((r, i) => {
      let prefix = key === 'tasks' ? (r.done ? '[x] ' : '[ ] ') : key === 'questions' ? i + 1 + '. ' : '- '
      return (
        prefix +
        itemText(r, key) +
        (r.answer ? ' → ' + r.answer : '') +
        (r.quote ? (hinglish ? '  (original “' : '  (source “') + r.quote + '”)' : '')
      )
    })
    .join('\n')
}
function fullText() {
  return [
    displayTitle(),
    tr('Original request') + '\n“' + message + '”',
    ...extraLines(),
    ...Object.keys(meta)
      .filter((k) => groups[k].length)
      .map((k) => tr(meta[k][0]) + '\n' + lines(k))
  ].join('\n\n')
}
async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text)
    toast(label)
  } catch {
    const area = el('textarea')
    area.value = text
    area.rows = 9
    area.readOnly = true
    area.setAttribute('aria-label', tr('Text to copy'))
    popup(
      'Copy manually',
      [el('p', '', tr('Use Ctrl+C, ⌘C or long-press to copy.')), area],
      [button('Done', closeDialog, '', 'primary')]
    )
    area.select()
  }
}
$('copyAll').onclick = () => copyText(fullText(), 'Brief copied')
// Records are kept locally and only created on explicit Save.
const storageKey = 'briefready.saved.v1'
function readHistory() {
  try {
    const list = JSON.parse(localStorage.getItem(storageKey) || '[]')
    if (!Array.isArray(list)) throw Error()
    return list
  } catch {
    toast('History is unavailable in this browser. Try exporting instead.')
    return null
  }
}
function writeHistory(entries) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(entries))
    return true
  } catch {
    toast('Could not save locally. Download a copy instead.')
    return false
  }
}
function needsReview() {
  if (sourceMode) return false
  toast('Review the request first.')
  input.focus()
  return true
}
function save() {
  if (needsReview()) return
  const records = readHistory()
  if (!records) return
  const id = recordId || Date.now().toString(36)
  if (
    !writeHistory([
      { id, date: Date.now(), title, message, groups, versions },
      ...records.filter((r) => r.id !== id)
    ])
  )
    return
  recordId = id
  savedCount()
  pristine = true
  toast('Saved to history on this device')
}
$('save').onclick = () => {
  if (needsReview()) return
  if (!recordId) nameDialog(true)
  else save()
}
function historyList() {
  const records = readHistory()
  if (!records) return
  const parts = [
    el(
      'p',
      '',
      tr(
        records.length
          ? 'Saved in this browser only.'
          : 'No saved briefs yet. Select Save after reviewing a request to keep it in this browser.'
      )
    )
  ]
  for (const record of records) {
    const row = el('div', 'record')
    const open = button('', () => {
      closeDialog()
      const load = () => {
        clearState()
        recordId = record.id
        message = record.message
        input.value = message
        groups = record.groups
        versions = record.versions || []
        upgradeLegacy()
        setTitle(record.title)
        count()
        dirty = true
        pristine = true
        showReview(true)
        window.scrollTo(0, 0)
        toast('Brief opened')
      }
      if (!pristine)
        confirmAction('Open this brief?', 'Any unsaved changes in the workspace will be lost.', 'Open', load)
      else load()
    })
    open.append(el('strong', '', record.title), el('small', '', new Date(record.date).toLocaleString()))
    const del = button(
      '',
      () => {
        closeDialog()
        confirmAction(
          'Delete saved brief?',
          hinglish
            ? '“' + record.title + '” ko History se hata dein?'
            : 'Remove “' + record.title + '” from this browser’s history?',
          'Delete',
          () => {
            const current = readHistory()
            if (!current || !writeHistory(current.filter((x) => x.id !== record.id))) return
            if (record.id === recordId) {
              recordId = null
              pristine = false
            }
            savedCount()
            historyList()
          }
        )
      },
      'trash-2',
      'danger'
    )
    del.setAttribute('aria-label', tr('Delete') + ' ' + record.title)
    row.append(open, del)
    parts.push(row)
  }
  popup('History', parts, [button('Done', closeDialog, '', 'outline')])
}
$('history').onclick = historyList
function menu(open) {
  $('options').hidden = !open
  $('export').setAttribute('aria-expanded', open)
}
$('export').onclick = () => {
  if (!needsReview()) menu($('options').hidden)
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.menu')) menu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('options').hidden) {
    menu(false)
    $('export').focus()
  }
})
$('download').onclick = () => {
  menu(false)
  const text = fullText()
  const link = el('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  link.download = (displayTitle().replace(/[/\\:*?"<>|]/g, '-') || 'BriefReady') + '.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
function buildPaper() {
  const paper = $('paper')
  paper.replaceChildren(el('h1', '', displayTitle()))
  if (!sourceMode) {
    paper.append(el('p', '', input.value))
    return
  }
  paper.append(el('h2', '', tr('Original request')), el('p', '', message))
  for (const line of extraLines()) paper.append(el('p', '', line))
  for (const k of Object.keys(meta))
    if (groups[k].length) {
      paper.append(el('h2', '', tr(meta[k][0])))
      for (const line of lines(k).split('\n')) paper.append(el('p', '', line))
    }
}
window.onbeforeprint = buildPaper
window.onafterprint = () => $('paper').replaceChildren()
$('print').onclick = () => {
  menu(false)
  buildPaper()
  window.print()
}

// Capture static UI once. User messages, names and hand edits never pass through this walker.
const labels = []
const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
while (walk.nextNode()) {
  const node = walk.currentNode
  if (Object.hasOwn(BriefLanguage.labels, node.data.trim())) {
    const original = node.data
    labels.push(() => {
      node.data = original.replace(original.trim(), tr(original.trim()))
    })
  }
}
for (const attr of ['aria-label', 'placeholder', 'title']) {
  for (const node of document.querySelectorAll('[' + attr + ']')) {
    const original = node.getAttribute(attr)
    if (Object.hasOwn(BriefLanguage.labels, original))
      labels.push(() => node.setAttribute(attr, tr(original)))
  }
}
function setLanguage(useHindi, remember = true) {
  switchExample(useHindi)
  hinglish = useHindi
  document.documentElement.lang = hinglish ? 'hi-Latn' : 'en'
  $('en').setAttribute('aria-pressed', !hinglish)
  $('hi').setAttribute('aria-pressed', hinglish)
  for (const update of labels) update()
  if (remember)
    try {
      localStorage.setItem('briefready.language', hinglish ? 'hi-Latn' : 'en')
    } catch {}
  clearTimeout(timer)
  $('toast').hidden = true
  drawSamples()
  setTitle(title)
  const previous = pristine
  count()
  showReview(sourceMode)
  pristine = previous
}
$('en').onclick = () => setLanguage(false)
$('hi').onclick = () => setLanguage(true)
let preference = false
try {
  preference = localStorage.getItem('briefready.language') === 'hi-Latn'
} catch {}
setLanguage(preference, false)

// Move only the empty-state artwork. Release the tilt on exit or when
// a review hides the illustration before the pointer can leave it.
{
  const scene = document.querySelector('.art')
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  function rest() {
    scene.style.removeProperty('--pitch')
    scene.style.removeProperty('--yaw')
  }
  scene.addEventListener(
    'pointermove',
    (event) => {
      if (!motion.matches || event.pointerType === 'touch') return
      const bounds = scene.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      const x = (event.clientX - bounds.left) / bounds.width - 0.5
      const y = (event.clientY - bounds.top) / bounds.height - 0.5
      scene.style.setProperty('--yaw', (x * 25).toFixed(1) + 'deg')
      scene.style.setProperty('--pitch', (-y * 18).toFixed(1) + 'deg')
    },
    { passive: true }
  )
  scene.addEventListener('pointerleave', rest)
  scene.addEventListener('pointercancel', rest)
  motion.addEventListener?.('change', rest)
  $('composer').addEventListener('submit', rest)
}

if ('serviceWorker' in navigator && location.protocol !== 'file:' && window.isSecureContext) {
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('./offline.js').catch(() => {
      // The standalone ZIP also works with no worker or network.
    })
  )
}
