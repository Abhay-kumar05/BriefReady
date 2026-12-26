const { chromium } = require('playwright')
const fs = require('fs'),
  assert = require('assert/strict')
const messages = [
  'Bhai ek 5-page business website chahiye with WhatsApp chat, contact form, and razorpay payment integration. Design classy aur clean hona chahiye, jaldi chahiye next week tak. Photos hum bhej denge, content aap likh dena. Budget around 25000 INR.',
  'Bhai ek 5-page business website chahiye with razorpay, exact clone jaisa design, unlimited revisions, jaldi kal tak chahiye. Budget baad mein dekhenge.'
]
const url = process.env.APP_URL || 'http://127.0.0.1:3106/'
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const errors = []
  try {
    for (const width of process.argv.length > 2 ? [Number(process.argv[2])] : [1280, 390]) {
      const ctx = await b.newContext({
        viewport: { width, height: width === 390 ? 844 : 800 },
        permissions: ['clipboard-read', 'clipboard-write']
      })
      const p = await ctx.newPage()
      p.setDefaultTimeout(8000)
      p.on('pageerror', (e) => {
        errors.push(e.message)
        console.error(e.stack)
      })
      p.on('console', (m) => {
        if (['warning', 'error'].includes(m.type())) errors.push(m.text())
      })
      const x = (s) => p.locator(s),
        click = (s) => x(s).first().click(),
        txt = (s) => x(s).innerText(),
        val = (s) => x(s).inputValue(),
        ev = (fn) => p.evaluate(fn)
      const tab = (n) => x('#tabs button').nth(n).click()
      const check = async (label) => {
        const overflow = await ev(() =>
          [
            document.documentElement,
            ...document.querySelectorAll('.panel,dialog[open],#groups,#tabs,.reply,.actions')
          ]
            .filter((n) => n.scrollWidth > n.clientWidth + 1)
            .map((n) => [n.id, n.className, n.scrollWidth, n.clientWidth])
        )
        assert.deepEqual(overflow, [], label + ' overflow ' + JSON.stringify(overflow))
        assert.deepEqual(errors, [])
      }
      const start = async (s) => {
        await p.goto(url)
        await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' })
        await click('#en')
        if (s) {
          await x('#request').fill(s)
          await click('#run')
        }
      }
      await start()
      await check('empty')
      await p.emulateMedia({ reducedMotion: 'no-preference' })
      const word = x('#wordmark .tech-text')
      await word.waitFor({ state: 'attached' })
      assert.equal(await word.getAttribute('aria-label'), 'BriefReady')
      assert.equal(await word.textContent(), 'BriefReady')
      assert.equal(await word.locator('canvas').count(), 0)
      const glyphs = word.locator('span')
      assert.equal(await glyphs.count(), 10)
      const validateWord = async () => {
        const geometry = await glyphs.evaluateAll((nodes) =>
          nodes.map((node) => {
            const { left, right, bottom } = node.getBoundingClientRect()
            return { left, right, bottom, opacity: getComputedStyle(node).opacity }
          })
        )
        assert.ok(
          geometry.every(
            (letter, i) => letter.opacity === '1' && (!i || letter.left >= geometry[i - 1].right - 0.1)
          )
        )
        assert.ok(geometry.at(-1).right < (await x('#history').boundingBox()).x || width < 790)
        assert.equal(await ev(() => document.documentElement.scrollWidth <= innerWidth), true)
      }
      await validateWord()
      await glyphs.last().hover()
      await validateWord()
      await glyphs.last().click()
      await p.mouse.move(1, 1)
      await click('#help')
      await check('help')
      await click('#close')
      for (let i = 0; i < 4; i++) {
        await start()
        await x('.sample').nth(i).click()
        const orig = await val('#request')
        await click('#hi')
        const mixed = await val('#request')
        assert.notEqual(mixed, orig)
        await click('#en')
        assert.equal(await val('#request'), orig)
        await click('#run')
        assert.equal(await x('#evidence, #info').count(), 0)
        await check('sample ' + i)
        if (!i) assert.doesNotMatch(await txt('#confirmed'), /mobile/i)
        for (const language of ['en', 'hi']) {
          await click('#' + language)
          await tab(0)
          for (const q of await x('.item .quote').all()) {
            const source = (await q.textContent()).trim().slice(1, -1)
            await q.click()
            assert.equal(
              await ev(() =>
                [...document.querySelectorAll('#original mark.active')].map((m) => m.textContent).join('')
              ),
              source
            )
            if (width === 390) await click('#close')
          }
          await tab(1)
          await check('tasks')
          await tab(2)
          await check('qs')
          assert.equal(await x('#copyQs, .later').count(), 0)
          assert.equal(await x('.wa').count(), 1)
          assert.equal(
            (await val('.reply textarea')).match(/^\d+\. /gm)?.length || 0,
            await x('#questions > .ask').count()
          )
        }
      }
      console.log(width, 'samples OK')
      await start(messages[0])
      assert.match(await txt('#confirmed'), /25,000/)
      assert.match(await txt('#confirmed'), /Client provides photos/)
      await tab(1)
      assert.match(await txt('#tasks'), /Write content/)
      assert.match(await txt('#tasks'), /Build 5-page business website/)
      await click('#hi')
      assert.match(await txt('#tasks'), /Content likhna/)
      await tab(0)
      await click('#en')
      for (const lang of ['hi', 'en']) {
        await click('#' + lang)
        for (const q of await x('.item .quote').all()) {
          const source = (await q.textContent()).trim().slice(1, -1)
          await q.click()
          assert.equal(
            await ev(() =>
              [...document.querySelectorAll('#original mark.active')].map((m) => m.textContent).join('')
            ),
            source
          )
          if (width === 390) await click('#close')
        }
      }
      const before = await txt('#summary')
      await click('#confirmed .item >button')
      await x('select').selectOption('excluded')
      await check('edit')
      await click('#choices .primary')
      assert.notEqual(before, await txt('#summary'))
      assert.ok(await x('mark.excluded').count())
      await click('mark.excluded')
      assert.ok(await x('#excluded .pulse').count())
      await click('#editSource')
      assert.ok(await x('#review').isVisible())
      assert.ok(await x('#empty').isHidden())
      await x('#request').fill('hello')
      await click('#cancelEdit')
      assert.equal(await ev(() => document.getElementById('request').value), messages[0])
      await start(messages[1])
      assert.equal(await x('.risk').count(), 4)
      await check('warnings')
      for (const q of await x('.risk .quote').all()) {
        await q.click()
        assert.equal(
          await ev(() =>
            [...document.querySelectorAll('#original mark.active')].map((m) => m.textContent).join('')
          ),
          (await q.textContent()).trim().slice(1, -1)
        )
        if (width === 390) await click('#close')
      }
      await tab(2)
      await click('.checkNotes input')
      assert.match(await val('.reply textarea'), /original design/)
      await tab(0)
      await click('.dismiss')
      assert.equal(await x('.risk').count(), 3)
      await tab(2)
      assert.doesNotMatch(await val('.reply textarea'), /original design/)
      const orig = await txt('.ring')
      const budget = x('.ask').filter({ hasText: 'budget range' }).first()
      await budget.locator('.link').click()
      await budget.locator('input').fill('₹45,000')
      await check('answer')
      await click('#hi')
      assert.equal(await val('.answer input'), '₹45,000')
      await click('#en')
      await x('.answer input').press('Enter')
      assert.notEqual(orig, await txt('.ring'))
      assert.doesNotMatch(await val('.reply textarea'), /budget range/)
      await tab(0)
      assert.match(await txt('#confirmed'), /₹45,000/)
      await click('#rename')
      const title = await val('#body input')
      assert.equal(title, 'New project brief')
      assert.equal(await ev(() => document.activeElement.selectionEnd), title.length)
      await x('#body input').fill('Neutron')
      await x('#body input').press('Enter')
      await tab(2)
      const tones = new Set()
      for (const lang of ['en', 'hi']) {
        await click('#' + lang)
        for (const tone of await x('.tones button').all()) {
          await tone.click()
          const text = await val('.reply textarea')
          tones.add(text)
          assert.match(text, /Neutron/)
          assert.equal(new URL(await x('.reply a').getAttribute('href')).searchParams.get('text'), text)
          assert.equal(await x('.reply a').getAttribute('rel'), 'noopener noreferrer')
          await click('.reply .primary')
          assert.equal(await ev(() => navigator.clipboard.readText()), text)
          await check('tones')
        }
      }
      assert.equal(tones.size, 6)
      await x('.reply textarea').fill('Custom & ₹? 42')
      await click('#save')
      await check('save dialog')
      await click('#choices .primary')
      await p.reload()
      await click('#history')
      await check('history')
      await click('.record button')
      assert.equal(await txt('#title'), 'Neutron')
      assert.equal(await x('.risk').count(), 3)
      assert.match(await txt('#confirmed'), /₹45,000/)
      await tab(2)
      assert.equal(await val('.reply textarea'), 'Custom & ₹? 42')
      await click('#en')
      await click('#copyAll')
      assert.match(await ev(() => navigator.clipboard.readText()), /₹45,000/)
      await click('#export')
      const download = p.waitForEvent('download')
      await click('#download')
      assert.match(fs.readFileSync(await (await download).path(), 'utf8'), /₹45,000/)
      assert.ok(
        await ev(() => {
          window.dispatchEvent(new Event('beforeprint'))
          return document.querySelector('#paper').textContent.includes('₹45,000')
        })
      )
      await click('.answeredList summary')
      await click('.answeredList .actions button:last-child')
      assert.match(await val('.reply textarea'), /budget range/)
      await click('#history')
      await click('.record .danger')
      await check('delete')
      await click('#choices .primary')
      assert.equal(await x('.record').count(), 0)
      await click('#close')
      console.log(width, 'Q&A, warnings, share, save OK')
      await start('Build a three-page website with a contact form.')
      const follow = async () => {
        await click('#changes')
        await click('#followup')
        await x('#body textarea').fill('Make it five pages.')
        await click('#choices .primary')
        await check('compare')
        assert.match(await txt('.compare'), /Build 5-page website/)
      }
      await follow()
      await click('#choices button:first-child')
      assert.match(await txt('#confirmed'), /3-page website/)
      await follow()
      await click('#choices .primary')
      assert.match(await txt('#confirmed'), /5-page website/)
      await tab(1)
      assert.match(await txt('#tasks'), /5-page website/)
      await click('#changes')
      await click('#scopeActions button:last-child')
      await check('versions')
      await click('.snapshot button')
      await tab(1)
      assert.match(await txt('#tasks'), /3-page website/)
      await click('#editSource')
      await x('#request').fill('Launch 15 Jan. Review 18 Jan.')
      await click('#run')
      await click('#choices .primary')
      assert.match(await txt('.conflict'), /after launch/)
      await click('.conflict .outline')
      await x('#body input').fill('20 Jan')
      await click('#choices .primary')
      assert.equal(await x('.conflict').count(), 0)
      await start('Launch Jan 15 or 20 Jan.')
      await check('date issue')
      await click('.conflict .outline')
      await check('date popup')
      await click('#body .actions button:last-child')
      await click('#choices .primary')
      assert.equal(await x('.conflict').count(), 0)
      assert.match(await txt('#confirmed'), /20 Jan/)
      await check('final')
      console.log(width, 'Scope, versions and timeline OK')
      await ctx.close()
    }
  } finally {
    await b.close()
  }
})()
