import { opt, remember } from './options'
import { mark, inventory, lobby, preferences } from './ui'
import { audioInfo, audioState, ambience } from './sound'
import { project } from './cinema'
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
let shooting = false,
  started = false,
  applySettings = () => {}
const meter = new Meter()
const input = new Input()
let playing = false,
  lost = false,
  losses = 0,
  last = 0,
  scheduled = 0,
  clock = 0,
  frames = 0
if (location.hash === '#low') Object.assign(opt, { quality: 0, lights: 0, shadow: 0, fog: 0, particles: 0 })
let count = 0,
  amount = 80
let timer = 0
function notice(text: string) {
  clearTimeout(timer)
  el('notice').textContent = text
  el('notice').hidden = false
  timer = window.setTimeout(() => (el('notice').hidden = true), 3000)
}
function stop() {
  cancelAnimationFrame(scheduled)
  shooting = false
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
    opt.quality = 0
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
  const key = 'kiyamet.son-mahalle.v4'
  let stored = ''
  const appearance = () => {
    scene.zoom = opt.zoom
    document.body.classList.toggle('leftHand', !!opt.hand)
    document.body.style.setProperty('--inset', opt.inset + 'px')
    document.body.style.setProperty('--opacity', String(opt.opacity / 100))
    for (const id of ['fps', 'brand', 'copy']) el(id).hidden = !opt.hud
    el('stats').hidden = true
    el('map').hidden = !opt.map
    document.documentElement.style.setProperty('--btn', String(opt.size / 100))
    el('shade').hidden = opt.quality === 0 && !opt.fog
  }
  appearance()
  audioState(g, false)
  g.effect = sound
  g.tell = notice
  document.addEventListener('pointerdown', unlock, { passive: true, capture: true })
  try {
    stored = localStorage.getItem(key) || ''
  } catch {}
  try {
    if (stored) {
      const v = JSON.parse(stored)
      if (
        !v.p ||
        !v.hp ||
        !Array.isArray(v.z) ||
        v.z.length < g.z.length ||
        !Array.isArray(v.mag) ||
        !Array.isArray(v.bag)
      )
        stored = ''
    }
  } catch {
    stored = ''
  }
  const boot = Math.round(performance.now())
  lobby(scene.art, !!stored, (cont) => {
    if (cont) {
      try {
        g.restore(stored)
      } catch {
        el('continue').textContent = 'Kayıt açılamadı'
        return
      }
    }
    started = playing = true
    el('home').hidden = true
    document.body.classList.remove('lobby')
    audioState(g, true)
    resize()
    hud()
    save()
    notice(cont ? 'Kayıt yüklendi' : 'Kanal 07 · Turuncu oku takip et')
  })
  let saved = 0
  function save(manual = false) {
    if (!started) return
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
    location.hash = 'play'
    location.reload()
  }
  el('homeBtn').onclick = el('finishMenu').onclick = () => {
    save()
    restarting = true
    location.hash = ''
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
    inventory(g, syncBag)
    el('cargo').textContent =
      rooms
        .slice(0, 3)
        .map((r, i) => (g.claimed.includes(i) ? '✓ ' : '○ ') + r.item)
        .join('   ') +
      ' · ' +
      'Şarjör ' +
      g.ammo +
      ' · Yedek ' +
      g.reserve[g.firearm]
    const values = [g.food, g.water, g.hp]
    items.forEach((id, i) => {
      const btn = el(id) as HTMLButtonElement
      btn.textContent =
        supplies[i] + ' ×' + g.bag[i] + '   ·   ' + ['Tokluk', 'Su', 'Can'][i] + ' %' + Math.ceil(values[i])
      mark(btn, ['food', 'water', 'kit'][i])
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
  el('full').hidden = !document.fullscreenEnabled
  el('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      el('full').hidden = true
    }
  }
  document.onfullscreenchange = () =>
    (el('full').textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran')
  el('bag').onclick = () => {
    stop()
    audioState(g, true, true)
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
  const fire = el('gun')
  fire.onpointerdown = (e) => {
    fire.setPointerCapture(e.pointerId)
    shooting = true
    g.attack(true)
  }
  fire.onpointerup =
    fire.onpointercancel =
    fire.onlostpointercapture =
      () => {
        shooting = false
      }
  window.addEventListener('blur', () => {
    shooting = false
  })
  el('reload').onpointerdown = () => g.reload()
  for (const id of ['gun', 'bat']) {
    const k = document.createElement('small')
    k.id = id + 'Name'
    el(id).append(k)
  }
  el('bat').onpointerdown = () => g.attack(false)
  window.addEventListener('keydown', (e) => {
    if (!started || !playing || pack.open || menu.open || fallback.open || finish.open || e.repeat) return
    if (e.code === 'KeyE') g.interact()
    if (e.code === 'Space' || e.code === 'KeyF') g.attack(e.code === 'KeyF')
    if (e.code === 'KeyB') el('bag').click()
  })
  function label(id: string, text: string) {
    if (el(id).textContent !== text) el(id).textContent = text
  }
  let nextHud = 0,
    nextMap = 0
  function hud() {
    nextHud = g.clock + 0.09
    label('hp', String(Math.ceil(g.hp)))
    label('needs', (g.food < 20 ? 'Açlık  ' : '') + (g.water < 20 ? 'Susuzluk' : ''))
    if (opt.map && g.clock >= nextMap) {
      nextMap = g.clock + 0.28
      const c = (el('map') as HTMLCanvasElement).getContext('2d')!
      c.clearRect(0, 0, 180, 112)
      c.strokeStyle = '#5c767a77'
      c.lineWidth = 1.5
      for (let n = -35; n <= 35; n += 10) {
        c.beginPath()
        c.moveTo(90 + n - 43, 56 + n * 0.56 + 24)
        c.lineTo(90 + n + 43, 56 + n * 0.56 - 24)
        c.moveTo(90 - n - 43, 56 + n * 0.56 - 24)
        c.lineTo(90 - n + 43, 56 + n * 0.56 + 24)
        c.stroke()
      }
      const loc = (p: typeof g.p) => [90 + (p.x - p.y) * 0.98, 56 + (p.x + p.y) * 0.56] as const
      const dot = (p: typeof g.p, r: number, col: string) => {
        c.fillStyle = col
        c.beginPath()
        c.arc(...loc(p), r, 0, Math.PI * 2)
        c.fill()
      }
      for (const r of rooms) dot(r, 4, '#749695')
      c.strokeStyle = '#ffd17d'
      c.beginPath()
      c.moveTo(...loc(g.p))
      c.lineTo(...loc(g.target))
      c.stroke()
      dot(g.target, 5, '#ffa635')
      dot(g.p, 4, '#fff')
    }
    ;(el('meter') as HTMLMeterElement).value = g.hp
    el('bag').classList.toggle('urgent', g.water < 20 || g.food < 20 || g.hp < 35)
    label('ammo', g.action === 'reload' ? 'Doluyor' : g.ammo + '/' + g.reserve[g.firearm])
    label('batName', ['Sopa', 'Levye', 'Balta'][g.melee])
    label('gunName', ['Tabanca', 'Pompalı', 'Tüfek'][g.firearm - 3])
    el('energy').style.transform = 'scaleX(' + g.stamina / 100 + ')'
    el('shade').classList.toggle(
      'indoor',
      rooms.some((r) => inside(g.p, r)),
    )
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
    if (g.status === 'dead' && g.down < 0.62) return
    if (g.status !== 'live' && !finish.open) {
      audioState(g, g.status === 'won')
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
      playing = false
      if (g.status === 'won') project(scene.art, () => finish.showModal(), true)
      else finish.showModal()
    }
  }
  let jsMax = 0,
    drawMax = 0,
    deadline = 0
  const diag = () => 'En uzun işlem · oyun ' + jsMax.toFixed(1) + ' / çizim ' + drawMax.toFixed(1) + ' ms'
  const config = () => [
    'KIYAMET · Son Mahalle v0.4.0',
    'PixiJS ' + VERSION + ' · ' + backend,
    navigator.userAgent,
    innerWidth + '×' + innerHeight + ' CSS · ' + canvas.width + '×' + canvas.height + ' px',
    'Kalite ' + ['düşük', 'standart', 'yüksek'][opt.quality] + ' · yakınlık ' + scene.zoom.toFixed(2),
    'Zombi ' + (g.z.length - g.kills) + ' · ek karakter ' + count + ' · ek nesne ' + amount,
    'WebGL kaybı ' + losses,
    diag(),
    'DPR ' + devicePixelRatio + ' · hedef ' + opt.fps + ' · uyarlama ' + Math.round(factor * 100) + '%',
    'Menü hazır ' + boot + ' ms · ilk çizim ' + firstFrame + ' ms',
    'Ses ' + JSON.stringify(audioInfo),
    ...((performance as any).memory
      ? ['JS heap ' + Math.round((performance as any).memory.usedJSHeapSize / 1048576) + ' MiB']
      : []),
  ]
  function reset() {
    meter.clear()
    jsMax = drawMax = deadline = 0
    stop()
    el('rate').textContent = '–'
    el('stats').textContent = 'Ölçülüyor…'
    resume()
  }
  let factor = 1,
    pressure = 0,
    firstFrame = 0,
    warm = 3
  function resize(adjust = false) {
    if (!adjust) {
      factor = 1
      pressure = 0
      warm = 3
    }
    const scale = Math.min(
      ([0.78, 1.4, 2][opt.quality] * opt.scale) / 100,
      devicePixelRatio || 1,
      Math.sqrt(([450000, 1100000, 1700000][opt.quality] * opt.scale) / 100 / (innerWidth * innerHeight)),
    )
    gl.resize(innerWidth, innerHeight, scale * factor)
    if (!adjust) reset()
  }
  function resume() {
    stop()
    audioState(g, started, document.hidden || pack.open || menu.open || fallback.open)
    if (
      started &&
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
    el('stats').textContent = [
      context ? 'WebGL' : 'Canvas 2D',
      ...meter.summary(),
      diag(),
      'WebGL kaybı ' + losses,
    ].join('\n')
  }
  function tick(now: number) {
    if (last && now < deadline - 1.5) {
      scheduled = requestAnimationFrame(tick)
      return
    }
    const target = 1000 / opt.fps
    deadline = last && now - deadline < target ? deadline + target : now + target
    const dt = last ? now - last : 0
    last = now
    if (dt > 0 && !warm) {
      meter.add(dt)
      clock += dt
      frames++
      if (clock >= 600) {
        const fps = (frames * 1000) / clock
        el('rate').textContent = String(Math.round(fps))
        el('rate').style.color = fps >= 29.5 ? '#84e6b4' : '#ffb249'
        if (!el('stats').hidden) stats()
        if (opt.adaptive) {
          pressure =
            fps < opt.fps * 0.82
              ? Math.min(0, pressure) - 1
              : fps >= opt.fps * 0.97
                ? Math.max(0, pressure) + 1
                : 0
          if (pressure <= -4 || pressure >= 16) {
            const next = Math.max(0.72, Math.min(1, factor + (pressure < 0 ? -0.07 : 0.035)))
            pressure = 0
            if (Math.abs(next - factor) > 0.001) {
              factor = next
              resize(true)
            }
          }
        }
        clock = frames = 0
      }
    }
    try {
      const then = performance.now()
      if (shooting) g.attack(true)
      scene.step(Math.min(dt * 0.001, 0.1), input.x, input.y, input.run, innerWidth, innerHeight)
      ambience()
      const drawn = performance.now()
      if (!warm) jsMax = Math.max(jsMax, drawn - then)
      gl.render(scene.root)
      if (!firstFrame) firstFrame = Math.ceil(performance.now() - then)
      if (warm) warm--
      else drawMax = Math.max(drawMax, performance.now() - drawn)
      if (g.clock >= nextHud || g.status !== 'live') hud()
      if (playing && !finish.open) scheduled = requestAnimationFrame(tick)
    } catch (e) {
      console.error(e)
      fail('Görüntü oluşturulamadı.')
    }
  }
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false
    playing = started && !finish.open && g.status === 'live'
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
    audioState(g, started, true)
    applySettings = preferences()
    labels()
    menu.showModal()
  }
  el('close').onclick = () => menu.close()
  menu.onclose = fallback.onclose = resume
  el('apply').onclick = () => {
    count = people.valueAsNumber
    amount = objects.valueAsNumber
    applySettings()
    appearance()
    scene.load(count, amount)
    resize()
    menu.close()
    if (started) notice('Ayarlar kaydedildi')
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
    scene.zoom = Math.max(0.7, Math.min(2.2, Math.round((scene.zoom + by) * 100) / 100))
    opt.zoom = scene.zoom
    remember()
    el('minus').toggleAttribute('disabled', scene.zoom <= 0.701)
    el('plus').toggleAttribute('disabled', scene.zoom >= 2.199)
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
  window.visualViewport?.addEventListener('resize', () => input.clear())
  if (!lost) {
    el('error').hidden = true
    if (location.hash === '#play') {
      location.hash = ''
      el('new').click()
    }
  }
}
start().catch((e) => {
  console.error(e)
  fail('Görüntü başlatılamadı. Chrome’da açıp tekrar dene.')
})
