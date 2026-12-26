'use strict'
;(() => {
  const chooser = $('shot')
  const editor = input.closest('.editor')
  const title = () => L('WhatsApp screenshot', 'WhatsApp ka screenshot')
  const privacy = () =>
    L(
      'Read on this device. The image is never uploaded.',
      'Image isi device par padhi jaati hai. Upload nahi hoti.',
    )
  const hint = () =>
    L(
      'Crop to the client’s messages. Use a clear PNG, JPG or WebP up to 12 MB.',
      'Sirf client ke messages crop karo. Saaf PNG, JPG ya WebP chuno, 12 MB tak.',
    )
  const cancel = () => button('Cancel', closeDialog)
  function retry(message) {
    popup(
      title(),
      [el('p', 'scan-error', message), el('p', 'scan-note', hint())],
      [
        cancel(),
        button(
          L('Choose another', 'Dusri image chuno'),
          () => {
            closeDialog()
            chooser.click()
          },
          '',
          'primary',
        ),
      ],
    )
  }

  // Keep a clock that could be part of a delivery instruction. Join wrapped lines within a bubble.
  function clean(raw) {
    const messages = []
    let group = ''
    const finish = () => {
      if (group) messages.push(group)
      group = ''
    }
    const chrome =
      /^(?:today|yesterday|online|typing[. …]*|forwarded|message|type a message|you|last seen .+|\d+ unread messages?|messages and calls are end-to-end encrypted.*|this message was deleted|hi|hello|hey|thanks|thank you|ok(?:ay)?)[.! …]*$/i
    for (const line of raw.split(/\r?\n/)) {
      let s = line.replace(/[\u200e\u200f]/g, '').trim()
      if (!s || chrome.test(s) || /^\+?[\d ()-]{10,19}$/.test(s)) continue
      const time = /(?:^|\s)(?:edited\s+)?\d{1,2}[:.]\d{2}\s*(?:[ap]\.?\s*m\.?|(?=\s*[✓✔]{1,2}$))\s*[✓✔v/]*$/i
      const clock = s.match(time)
      if (
        clock &&
        !/(?:\b(?:by|before|after|at|till|from|until|around|tak|deadline|time|launch|delivery|meeting)\s*[:=-]?\s*)$/i.test(
          s.slice(0, clock.index),
        )
      ) {
        s = s.slice(0, clock.index).trim()
      }
      if (/^\d{1,2}:\d{2}$/.test(s)) s = ''
      if (s && !chrome.test(s) && /[A-Za-z0-9]/.test(s)) {
        if (
          /^(?:budget|deadline|delivery|launch|no |exclude|without|don't |do not |we need |need |mujhe |humein )/i.test(
            s,
          )
        )
          finish()
        group = (group + ' ' + s).trim()
      }
      if (!s || clock || /[.!?]$/.test(s)) finish()
    }
    finish()
    return messages.join('\n')
  }

  // Convert both light and dark chats to dark text on a white background.
  async function prepare(file) {
    const url = URL.createObjectURL(file)
    const image = new Image()
    try {
      image.src = url
      await image.decode()
      const w = image.naturalWidth,
        h = image.naturalHeight
      if (!w || !h || w * h > 26000000 || h > w * 10) throw Error('Size')
      const scale = Math.min(2.5, 1250 / w, 2800 / h, Math.sqrt(2800000 / (w * h)))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(w * scale)
      canvas.height = Math.round(h * scale)
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const pixels = frame.data
      let sum = 0
      for (let p = 0; p < pixels.length; p += 4) sum += pixels[p + 1]
      const dark = sum < pixels.length * 32
      for (let p = 0; p < pixels.length; p += 4) {
        const v = (pixels[p] + 2 * pixels[p + 1] + pixels[p + 2]) / 4
        const ink = dark ? 255 - v : v
        pixels[p] = pixels[p + 1] = pixels[p + 2] = (ink - 78) * 2.5
      }
      ctx.putImageData(frame, 0, 0)
      const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      return await png.arrayBuffer()
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  function review(text) {
    const field = el('textarea', 'scan-field')
    field.id = 'scannedRequest'
    field.value = text
    const caption = el('label', 'scan-caption', L('Extracted text', 'Screenshot ka text'))
    caption.htmlFor = field.id
    const advice = el(
      'p',
      'scan-note',
      L(
        'Remove your own replies and personal details. Check dates and prices against the image.',
        'Apne replies aur personal details hata do. Date aur budget image se mila lo.',
      ),
    )
    const summary = el('div', 'scan-results')
    const label = el('div', 'scan-caption', L('Key details', 'Zaroori baatein'))
    const info = el('p', 'scan-note')
    info.setAttribute('role', 'status')
    const current = input.value
    const append = current.trim().length > 0
    const combine = () => (append ? current + '\n' : '') + field.value.trim()
    const next = button(
      append ? L('Add to request', 'Message mein jodo') : L('Create brief', 'Brief banao'),
      () => {
        input.value = combine()
        input.dispatchEvent(new Event('input', { bubbles: true }))
        closeDialog()
        if (append || message) {
          input.focus()
          input.setSelectionRange(input.value.length, input.value.length)
          input.scrollTop = input.scrollHeight
        } else $('composer').requestSubmit()
      },
      '',
      'primary',
    )
    function update() {
      const value = field.value.trim()
      const invalid = !/[a-z0-9]/i.test(value),
        long = combine().length > 4000
      next.disabled = invalid || long
      summary.replaceChildren()
      info.className = next.disabled ? 'scan-note scan-error' : 'scan-note'
      info.textContent = long
        ? tr('Shorten the request to 4,000 characters or less.')
        : invalid
          ? tr('Enter some text.')
          : append
            ? L('This adds the text below your current request.', 'Ye text aapke message ke neeche judega.')
            : ''
      if (!next.disabled) {
        const findings = Brief.analyze(value)
        for (const key of ['confirmed', 'excluded', 'unclear']) {
          for (const row of findings[key]) summary.append(el('span', key, itemText(row, key)))
        }
        if (!summary.childElementCount)
          info.textContent = L(
            'No clear details found. Check the text or try a closer crop.',
            'Details clear nahi hain. Text check karo ya image crop karke try karo.',
          )
      }
      label.hidden = summary.hidden = !summary.childElementCount
      info.hidden = !info.textContent
    }
    field.oninput = update
    update()
    popup(title(), [advice, caption, field, label, summary, info], [cancel(), next])
  }

  async function read(file) {
    if (!file || sourceMode || modal.open) return
    if (!/^image\/(?:jpeg|png|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024)
      return retry(L('Unsupported image or file too large.', 'File ka format ya size sahi nahi hai.'))
    if (location.protocol === 'file:' || !window.Worker || !window.WebAssembly)
      return retry(
        L(
          'Open the hosted site in a current browser to read images. You can also paste text.',
          'Image padhne ke liye website naye browser mein kholo. Text bhi paste kar sakte ho.',
        ),
      )
    const status = el('p', 'scan-note', L('Preparing screenshot…', 'Screenshot taiyaar ho raha hai…'))
    status.setAttribute('role', 'status')
    const bar = el('progress', 'scan-progress')
    bar.setAttribute('aria-label', title())
    popup(title(), [status, bar, el('p', 'scan-note', privacy())], [cancel()])
    let worker
    const active = () => modal.open && status.isConnected
    function stop() {
      clearTimeout(timeout)
      modal.removeEventListener('close', stop)
      worker?.terminate()
    }
    function fail() {
      stop()
      if (active())
        retry(
          L(
            'The reader could not start. Check your connection or paste the message.',
            'Reader start nahi hua. Internet check karo ya text paste karo.',
          ),
        )
    }
    const timeout = setTimeout(fail, 90000)
    modal.addEventListener('close', stop)
    let bytes
    try {
      bytes = await prepare(file)
    } catch {
      stop()
      if (active()) retry(L('Could not open this screenshot.', 'Screenshot open nahi hua.'))
      return
    }
    if (!active()) return stop()
    status.textContent = L('Loading the reader…', 'Reader load ho raha hai…')
    try {
      worker = new Worker('ocr/reader.js')
      worker.onerror = fail
      worker.onmessage = ({ data }) => {
        if (!active()) return stop()
        if (data.error) return fail()
        if (data.reading) {
          status.textContent = L('Reading the conversation…', 'Chat padh rahe hain…')
          return
        }
        stop()
        const text = clean(data.text)
        if (!/[a-z]{2}/i.test(text))
          return retry(
            L('No readable English or Hinglish text found.', 'English ya Hinglish text padh nahi paaye.'),
          )
        review(text)
      }
      worker.postMessage(bytes, [bytes])
    } catch {
      fail()
    }
  }
  $('scan').onclick = () => chooser.click()
  chooser.onchange = () => {
    const file = chooser.files[0]
    chooser.value = ''
    read(file)
  }
  input.addEventListener('paste', (e) => {
    const file = e.clipboardData?.files[0]
    if (file?.type.startsWith('image/')) {
      e.preventDefault()
      read(file)
    }
  })
  editor.addEventListener('dragover', (e) => {
    if (!sourceMode && e.dataTransfer.types.includes('Files')) {
      e.preventDefault()
      editor.classList.add('dropping')
    }
  })
  editor.addEventListener('dragleave', () => editor.classList.remove('dropping'))
  editor.addEventListener('drop', (e) => {
    editor.classList.remove('dropping')
    if (!e.dataTransfer.files.length) return
    e.preventDefault()
    read(e.dataTransfer.files[0])
  })
})()
