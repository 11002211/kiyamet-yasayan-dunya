import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const result = await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2020',
  write: false,
  legalComments: 'inline',
  metafile: true,
})
const html = await readFile('src/index.html', 'utf8')
const css = await readFile('src/style.css', 'utf8')
const media = async (name) => (await readFile('media/' + name)).toString('base64')
const title = await media('title.webp')
const tracks = (
  await Promise.all(
    'music wind blaze groan battle hunt quiet rescue unease storm bat pistol rifle shotgun rack radio steps infected glass'
      .split(' ')
      .map(async (k) => `<script type="text/plain" id="snd-${k}">${await media(k + '.mp3')}</script>`),
  )
).join('')
const libs = new Set(
  Object.keys(result.metafile.inputs)
    .filter((k) => k.includes('node_modules/'))
    .map((k) => k.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/)[0]),
)
let notices = ''
for (const lib of libs) {
  const info = JSON.parse(await readFile(lib + '/package.json', 'utf8'))
  notices += info.name + ' ' + info.version + ' ' + info.license + '\n'
  for (const f of ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENSE-MIT', 'license', 'LICENSE-MIT.txt']) {
    try {
      notices += (await readFile(lib + '/' + f, 'utf8')) + '\n'
      break
    } catch {}
  }
}
await mkdir('dist', { recursive: true })
await writeFile(
  'dist/index.html',
  html
    .replace('/*STYLE*/', () => css.replace('TITLEART', title))
    .replace('<!--AUDIO-->', () => tracks)
    .replace('/*GAME*/', () => result.outputFiles[0].text)
    .replace(
      '<!--LICENSE-->',
      () =>
        '<script type="text/plain" id="licenses">' +
        notices.replaceAll('</script', '<\\/script') +
        '</script>',
    ),
)
