import { WebGLRenderer, CanvasRenderer, VERSION } from 'pixi.js'
import { Scene } from './scene'
import { Input, el } from './input'
import { Meter } from './perf'

const canvas = el('game') as HTMLCanvasElement
const menu = el('menu') as HTMLDialogElement
const fallback = el('fallback') as HTMLDialogElement
const people = el('people') as HTMLInputElement
const objects = el('objects') as HTMLInputElement
const low = el('low') as HTMLInputElement
const meter = new Meter()
const input = new Input()
let playing = false,
  lost = false,
  losses = 0,
  last = 0,
  scheduled = 0,
  clock = 0,
  frames = 0
let quality = location.hash === '#low',
  count = 8,
  amount = 80
let timer = 0
function notice(text: string) {
  clearTimeout(timer)
  el('notice').textContent = text
  el('notice').hidden = false
  timer = window.setTimeout(() => (el('notice').hidden = true), 1900)
}
function stop() {
  cancelAnimationFrame(scheduled)
  input.clear()
  last = clock = frames = 0
}
function fail(message: string) {
  playing = false
  stop()
  menu.close()
  fallback.close()
  el('error').hidden = false
  el('reason').textContent = message
  el('retry').hidden = false
}
el('retry').onclick = () => {
  location.hash = 'low'
  location.reload()
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  lost = true
  losses++
  fail('WebGL bağlantısı kesildi. Geri gelmesi bekleniyor…')
})
async function start() {
  const opts: WebGLContextAttributes = {
    alpha: false,
    stencil: true,
    antialias: false,
    powerPreference: 'low-power',
  } as const
  const context = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts)
  const gl = context ? new WebGLRenderer() : new CanvasRenderer()
  if (!context) {
    quality = true
    notice('WebGL yok · Canvas modu')
  }
  const backend = context ? context.getParameter(context.VERSION) : 'Canvas 2D (WebGL yok)'
  await gl.init({
    canvas,
    width: innerWidth,
    height: innerHeight,
    resolution: 1,
    antialias: false,
    background: '#21313a',
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  })
  const scene = new Scene()
  const config = () => [
    'KIYAMET · Son Mahalle v0.1.0',
    'PixiJS ' + VERSION + ' · ' + backend,
    navigator.userAgent,
    innerWidth + '×' + innerHeight + ' CSS · ' + canvas.width + '×' + canvas.height + ' px',
    'Kalite ' + (quality ? 'düşük' : 'standart') + ' · yakınlık ' + scene.zoom.toFixed(2),
    'Karakter ' + count + ' · ek nesne ' + amount,
    'WebGL kaybı ' + losses,
  ]
  function reset() {
    meter.clear()
    stop()
    el('rate').textContent = '–'
    el('stats').textContent = 'Ölçülüyor…'
    resume()
  }
  function resize() {
    const scale = Math.min(
      quality ? 0.75 : 1.35,
      devicePixelRatio || 1,
      Math.sqrt((quality ? 400000 : 950000) / (innerWidth * innerHeight)),
    )
    gl.resize(innerWidth, innerHeight, scale)
    reset()
  }
  function resume() {
    stop()
    if (playing && !document.hidden && !menu.open && !fallback.open && !lost)
      scheduled = requestAnimationFrame(tick)
  }
  function stats() {
    el('stats').textContent = [context ? 'WebGL' : 'Canvas 2D', ...meter.summary()].join('\n')
  }
  function tick(now: number) {
    const dt = last ? now - last : 0
    last = now
    if (dt > 0) {
      meter.add(dt)
      clock += dt
      frames++
      if (clock >= 600) {
        const fps = (frames * 1000) / clock
        el('rate').textContent = String(Math.round(fps))
        el('rate').style.color = fps >= 29.5 ? '#84e6b4' : '#ffb249'
        if (!el('stats').hidden) stats()
        clock = frames = 0
      }
    }
    try {
      scene.step(Math.min(dt * 0.001, 0.1), input.x, input.y, input.run, innerWidth, innerHeight)
      gl.render(scene.root)
      if (playing) scheduled = requestAnimationFrame(tick)
    } catch (e) {
      console.error(e)
      fail('Görüntü oluşturulamadı.')
    }
  }
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false
    playing = true
    el('error').hidden = true
    resize()
    notice('WebGL geri geldi. Ölçüm yenilendi.')
  })
  const labels = () => {
    el('count').textContent = people.value
    el('amount').textContent = objects.value
  }
  people.oninput = objects.oninput = labels
  el('settings').onclick = () => {
    stop()
    people.value = String(count)
    objects.value = String(amount)
    low.checked = quality
    labels()
    menu.showModal()
  }
  el('close').onclick = () => menu.close()
  menu.onclose = fallback.onclose = resume
  el('apply').onclick = () => {
    count = people.valueAsNumber
    amount = objects.valueAsNumber
    quality = low.checked
    scene.load(count, amount)
    resize()
    menu.close()
    notice('Yeni ölçüm başladı')
  }
  el('fps').onclick = () => {
    const s = el('stats')
    s.hidden = !s.hidden
    el('fps').setAttribute('aria-expanded', String(!s.hidden))
    stats()
  }
  el('done').onclick = () => fallback.close()
  el('copy').onclick = async () => {
    if (!meter.count) return notice('Ölçüm bekleniyor')
    const report = [...config(), ...meter.summary()].join('\n')
    try {
      await navigator.clipboard.writeText(report)
      notice('Rapor kopyalandı')
    } catch {
      const field = el('report') as HTMLTextAreaElement
      field.value = report
      stop()
      fallback.showModal()
      field.select()
      try {
        if (document.execCommand('copy')) {
          fallback.close()
          notice('Rapor kopyalandı')
        }
      } catch {}
    }
  }
  function zoom(by: number) {
    scene.zoom = Math.max(0.7, Math.min(1.9, Math.round((scene.zoom + by) * 100) / 100))
    el('minus').toggleAttribute('disabled', scene.zoom <= 0.701)
    el('plus').toggleAttribute('disabled', scene.zoom >= 1.899)
  }
  el('plus').onclick = () => zoom(0.15)
  el('minus').onclick = () => zoom(-0.15)
  window.addEventListener('resize', () => {
    if (!lost) resize()
  })
  document.addEventListener('visibilitychange', resume)
  document.addEventListener('contextmenu', (e) => {
    if (!fallback.open) e.preventDefault()
  })
  scene.load(count, amount)
  if (!lost) {
    playing = true
    resize()
    el('error').hidden = true
  }
}
start().catch((e) => {
  console.error(e)
  fail('Görüntü başlatılamadı. Chrome’da açıp tekrar dene.')
})
