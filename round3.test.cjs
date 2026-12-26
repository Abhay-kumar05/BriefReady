const test = require('node:test')
const assert = require('node:assert/strict')
const B = require('./brief.js')
const { analyze, score, schedule, answer, undoAnswer, revise } = B
const source = 'Build a modern three-page website with a contact form ASAP. I’ll supply the photos.'
const sample =
  'Bhai ek 5-page business website chahiye with WhatsApp chat, contact form, and razorpay payment integration. Design classy aur clean hona chahiye, jaldi chahiye next week tak. Photos hum bhej denge, content aap likh dena. Budget around 25000 INR.'
test('never invent a mobile requirement', () => {
  const g = analyze(source)
  assert.ok(g.confirmed.every((r) => r.quote && source.slice(r.start, r.start + r.quote.length) === r.quote))
  assert.ok(!g.confirmed.some((r) => /mobile/i.test(r.text)))
  assert.deepEqual(
    g.tasks.map((t) => t.text),
    ['Build 3-page website', 'Build contact form']
  )
})
test('responsibilities, exact offsets and merged natural deliverables', () => {
  const g = analyze(sample)
  for (const r of [...g.confirmed, ...g.unclear, ...g.flags])
    assert.equal(sample.slice(r.start, r.start + r.quote.length), r.quote)
  assert.deepEqual(g.tasks.map((t) => t.text).sort(), [
    'Build 5-page business website',
    'Build contact form',
    'Integrate Razorpay payments',
    'Set up WhatsApp chat button',
    'Write content'
  ])
  assert.ok(g.confirmed.some((r) => r.hi === 'Photos client bhejega'))
  assert.ok(g.confirmed.some((r) => r.text === 'Stated budget — ₹25,000'))
})
test('both orders, mixed client and agency responsibilities', () => {
  for (const s of [
    'I will supply photos, you design the logo',
    'Photos hum de denge, logo aap bana dena',
    'Hum photos bhej denge, aap logo design kar dena'
  ]) {
    const g = analyze(s)
    assert.deepEqual(
      g.tasks.map((t) => t.text),
      ['Design logo']
    )
    assert.ok(g.confirmed.some((r) => r.text === 'Client provides photos'))
  }
})
test('INR grouping, shorthand, foreign amounts', () => {
  for (const [s, v] of [
    ['2 lakh', '₹2,00,000'],
    ['$500', '$500'],
    ['25k', '₹25,000'],
    ['25000 INR', '₹25,000']
  ])
    assert.equal(B.amount(s), v)
})
test('warning quotes remain literal', () => {
  const msg =
    'Bhai ek 5-page business website chahiye with razorpay, exact clone jaisa design, unlimited revisions, jaldi kal tak chahiye. Budget baad mein dekhenge.'
  assert.deepEqual(
    B.warnings(msg).map((f) => f.quote),
    ['exact clone', 'unlimited revisions', 'kal tak', 'baad mein dekhenge']
  )
  assert.deepEqual(B.warnings('No unlimited revisions. Not urgent.'), [])
})
test('resolve and undo an unclear topic without losing evidence', () => {
  const g = analyze(source),
    q = g.questions.find((x) => x.id === 'style'),
    old = score(g).value
  answer(g, q, 'Simple grid')
  assert.equal(g.confirmed.at(-1).quote, 'modern')
  assert.ok(score(g).value > old)
  undoAnswer(g, q)
  assert.equal(score(g).value, old)
})
test('editing an answer replaces the linked task, undo restores missing field', () => {
  const g = analyze(source),
    q = g.questions.find((x) => x.id === 'route')
  answer(g, q, 'A')
  answer(g, q, 'B')
  assert.equal(g.tasks.length, 3)
  assert.ok(g.tasks.at(-1).text.endsWith('B'))
  undoAnswer(g, q)
  assert.equal(g.tasks.length, 2)
  assert.ok(g.missing.some((r) => r.tag === 'route'))
})
test('priority order and no duplicate topics', () => {
  const g = analyze(
    'Build a modern website with booking, login, contact form and checkout ASAP. urgent. modern.'
  )
  assert.ok(g.questions.length >= 8)
  assert.equal(new Set(g.questions.map((q) => q.id)).size, g.questions.length)
  assert.deepEqual(
    g.questions.slice(0, 3).map((q) => q.id),
    ['pages', 'timing', 'budget']
  )
})
test('proposal leaves original untouched and retains accepted decisions', () => {
  const g = analyze(source)
  answer(
    g,
    g.questions.find((q) => q.id === 'budget'),
    '₹45,000'
  )
  g.tasks[1].done = true
  const x = revise(source, g, 'Make it five pages.', true)
  assert.equal(g.tasks[0].text, 'Build 3-page website')
  assert.ok(x.groups.confirmed.some((r) => r.text === '5-page website'))
  assert.ok(x.groups.confirmed.some((r) => r.text.includes('₹45,000')))
  assert.ok(x.groups.tasks.some((r) => r.done))
  assert.ok(x.groups.tasks.some((r) => r.text === 'Build 5-page website'))
  const y = revise(x.message, x.groups, 'Add a gallery.', true)
  assert.equal(y.groups.tasks.filter((r) => /page website/.test(r.text)).length, 1)
})
test('date formats, equal milestones and chronology', () => {
  assert.equal(B.dateOf('31 Feb 2026'), null)
  const g = analyze('Review 18 Jan. Launch 15 January. Launch Jan 15.')
  assert.equal(schedule(g).events.length, 2)
  assert.equal(schedule(g).issues.length, 1)
  assert.equal(g.confirmed.filter((r) => r.phase === 'launch').length, 1)
  const q = B.dateQuestion('launch')
  g.questions.push(q)
  answer(g, q, '20 Jan')
  assert.equal(schedule(g).issues.length, 0)
  undoAnswer(g, q)
  assert.equal(schedule(g).issues.length, 1)
  assert.equal(schedule(analyze('Review 28 Dec 2026. Launch 03/01/2027.')).issues.length, 0)
})
test('conflicting dates have distinct evidence and can be resolved', () => {
  const g = analyze('Launch 2027-05-20 or May 22, 2027.')
  assert.equal(schedule(g).issues.length, 1)
  const q = g.questions.find((q) => q.id === 'date-launch')
  answer(g, q, '22 May 2027')
  assert.equal(schedule(g).issues.length, 0)
  assert.equal(g.confirmed.at(-1).also.length, 1)
})
test('numeric page counts explain the quote without repeating it', () => {
  for (const source of ['Build a 5-page business website.', 'Need 5 pages.']) {
    const row = analyze(source).confirmed.find((r) => r.tag === 'count')
    assert.notEqual(row.text, row.quote)
    assert.notEqual(row.hi, row.quote)
    assert.equal(source.slice(row.start, row.start + row.quote.length), row.quote)
  }
})
