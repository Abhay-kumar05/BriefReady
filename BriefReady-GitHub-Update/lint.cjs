const fs = require('fs'),
  { Linter } = require('eslint'),
  globals = require('globals')
const l = new Linter()
const verify = (source, ctx) => {
  const messages = l.verify(source, [
    {
      languageOptions: {
        ecmaVersion: 'latest',
        sourceType: 'script',
        globals: { ...globals.browser, ...globals.node, ...globals.serviceworker }
      },
      rules: {
        'no-undef': 'error',
        'no-unreachable': 'error',
        'no-dupe-keys': 'error',
        'no-constant-condition': 'error',
        'no-redeclare': 'error',
        'no-unused-vars': ['error', { vars: 'local' }],
        'no-dupe-args': 'error',
        'no-unsafe-finally': 'error',
        'no-fallthrough': 'error',
        'no-self-assign': 'error',
        'valid-typeof': 'error'
      }
    }
  ])
  console.log(
    ctx,
    messages.length,
    messages.slice(0, 12).map((x) => [x.line, x.message])
  )
  if (messages.length) process.exitCode = 1
}
verify(
  ['engine.js', 'icons.js', 'language.js', 'brief.js', 'workflow.js', 'app.js', 'scan.js']
    .map((f) => fs.readFileSync(f, 'utf8'))
    .join('\n;\n'),
  'browser'
)
for (const f of ['offline.js', 'ocr/reader.js', 'test.cjs', 'round3.test.cjs', 'browser-check.cjs', 'lint.cjs'])
  verify(fs.readFileSync(f, 'utf8'), f)
