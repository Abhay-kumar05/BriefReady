// One worker per scan. Only static files are fetched. Input stays in the worker's memory.
'use strict'
importScripts('tesseract-core-lstm.js')
async function asset(name) {
  const response = await fetch(name)
  if (!response.ok) throw Error('Unavailable reader')
  return new Uint8Array(await response.arrayBuffer())
}
self.onmessage = async ({ data }) => {
  try {
    const [wasmBinary, model] = await Promise.all([
      asset('tesseract-core-lstm.wasm'),
      asset('eng.traineddata'),
    ])
    const core = await self.TesseractCore({ wasmBinary })
    core.FS.writeFile('/eng.traineddata', model)
    const api = new core.TessBaseAPI()
    if (api.Init(null, 'eng', 1, undefined) !== 0) throw Error('Init')
    self.postMessage({ reading: true })
    core.FS.writeFile('/input', new Uint8Array(data))
    if (api.SetImageFile(1, 0) !== 0) throw Error('Image')
    api.SetVariable('tessedit_pageseg_mode', '6')
    api.SetVariable('user_defined_dpi', '250')
    api.Recognize(null)
    const text = api.GetUTF8Text()
    api.End()
    self.postMessage({ text })
  } catch {
    self.postMessage({ error: true })
  }
}
