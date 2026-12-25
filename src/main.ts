import { supplies } from './game'
import { unlock, sound } from './sound'
import { rooms, doors, inside, portals, iso, distance } from './world'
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
  count = 0,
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
  const g = scene.game
  const pack = el('pack') as HTMLDialogElement,
    finish = el('finish') as HTMLDialogElement
  const key = 'kiyamet.son-mahalle.v2'
  g.effect = sound
  g.tell = notice
  document.addEventListener('pointerdown', unlock, { passive: true, capture: true })
  try {
    const data = localStorage.getItem(key)
    if (data) {
      g.restore(data)
      notice('Kayıttan devam ediliyor')
    }
  } catch {
    doors.mask = 0
    notice('Kayıt açılamadı')
  }
  let saved = 0
  function save(manual = false) {
    try {
      if (g.status === 'live') localStorage.setItem(key, g.save())
      else localStorage.removeItem(key)
      saved = g.clock
      if (manual) el('save').textContent = 'Kaydedildi'
    } catch {
      if (manual) el('save').textContent = 'Kayıt kapalı'
    }
  }
  let restarting = false
  function restart() {
    restarting = true
    try {
      localStorage.removeItem(key)
    } catch {}
    location.reload()
  }
  el('again').onclick = restart
  el('restart').onclick = () => {
    if (el('restart').textContent === 'Emin misin?') restart()
    else el('restart').textContent = 'Emin misin?'
  }
  el('save').onclick = () => save(true)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !restarting) save()
  })
  window.addEventListener('pagehide', () => {
    if (!restarting) save()
  })
  const items = ['eat', 'drink', 'heal']
  const syncBag = () => {
    el('cargo').textContent =
      rooms.map((r, i) => (g.claimed.includes(i) ? '✓ ' : '○ ') + r.item).join('   ') +
      ' · ' +
      g.ammo +
      ' mermi'
    const values = [g.food, g.water, g.hp]
    items.forEach((id, i) => {
      const btn = el(id) as HTMLButtonElement
      btn.textContent =
        supplies[i] +
        ' ×' +
        g.bag[i] +
        '   ·   ' +
        ['Tokluk', 'Su', 'Can'][i] +
        ' %' +
        Math.ceil(values[i])
      btn.disabled = !g.bag[i] || values[i] >= 100
      btn.style.opacity = btn.disabled ? '.54' : '1'
    })
  }
  items.forEach(
    (id, i) =>
      (el(id).onclick = () => {
        g.use(i)
        syncBag()
        save()
      }),
  )
  el('bag').onclick = () => {
    stop()
    syncBag()
    el('restart').textContent = 'Baştan başla'
    el('save').textContent = 'Kaydet'
    pack.showModal()
  }
  el('back').onclick = () => pack.close()
  pack.onclose = resume
  finish.oncancel = (e) => e.preventDefault()
  el('action').onclick = () => {
    g.interact()
    save()
    hud()
  }
  el('gun').onpointerdown = () => g.attack(true)
  el('bat').onpointerdown = () => g.attack(false)
  window.addEventListener('keydown', (e) => {
    if (pack.open || menu.open || fallback.open || finish.open || e.repeat) return
    if (e.code === 'KeyE') g.interact()
    if (e.code === 'Space' || e.code === 'KeyF') g.attack(e.code === 'KeyF')
    if (e.code === 'KeyB') el('bag').click()
  })
  function label(id: string, text: string) {
    if (el(id).textContent !== text) el(id).textContent = text
  }
  let nextHud = 0
  function hud() {
    nextHud = g.clock + 0.09
    label('hp', String(g.hp))
    ;(el('meter') as HTMLMeterElement).value = g.hp
    el('bag').classList.toggle('urgent', g.water < 20 || g.food < 20 || g.hp < 35)
    label('ammo', String(g.ammo))
    el('gun').classList.toggle('empty', !g.ammo)
    const a = g.near
    el('action').hidden = !a
    if (a) label('action', a.label)
    const r = rooms.find((r) => inside(g.p, r) && g.claimed.includes(rooms.indexOf(r)))
    const dest = r ? portals[rooms.indexOf(r) * 2] : g.target
    const q = iso(dest),
      p = iso(g.p)
    el('direction').style.transform = 'rotate(' + Math.atan2(q.y - p.y, q.x - p.x) + 'rad)'
    label('task', r ? 'Sokağa çık' : g.task)
    label('metres', Math.ceil(distance(g.p, dest)) + ' m')
    el('damage').hidden = g.hit < 0.29
    if (g.clock - saved > 12) save()
    if (g.status !== 'live' && !finish.open) {
      stop()
      save()
      label('result', g.status === 'won' ? 'Tahliye tamamlandı' : 'Hayatta kalamadın')
      label(
        'score',
        Math.floor(g.clock) +
          ' sn · ' +
          g.kills +
          ' zombi · ' +
          g.claimed.filter((i) => i < 3).length +
          '/3 malzeme',
      )
      finish.showModal()
    }
  }
  const config = () => [
    'KIYAMET · Son Mahalle v0.2.0',
    'PixiJS ' + VERSION + ' · ' + backend,
    navigator.userAgent,
    innerWidth + '×' + innerHeight + ' CSS · ' + canvas.width + '×' + canvas.height + ' px',
    'Kalite ' + (quality ? 'düşük' : 'standart') + ' · yakınlık ' + scene.zoom.toFixed(2),
    'Zombi ' + (g.z.length - g.kills) + ' · ek karakter ' + count + ' · ek nesne ' + amount,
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
    if (
      playing &&
      !document.hidden &&
      !pack.open &&
      !finish.open &&
      !menu.open &&
      !fallback.open &&
      !lost
    )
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
      if (g.clock >= nextHud || g.status !== 'live') hud()
      if (playing && !finish.open) scheduled = requestAnimationFrame(tick)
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
