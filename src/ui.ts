import { icon } from './art'
import { project } from './cinema'
import { lootType } from './game'
export function mark(b: HTMLElement, k: string) {
  const a = document.createElement('canvas')
  a.width = a.height = 64
  const c = a.getContext('2d')!
  c.translate(32, 32)
  c.scale(2, 2)
  icon(c, k)
  b.prepend(a)
}
import { el } from './input'
import { Game, weapons, boxes } from './game'
import { opt, remember } from './options'
import { sound } from './sound'
type Key = keyof typeof opt
const prefs: [Key, string, string[] | number[]][] = [
  ['quality', 'Grafik kalitesi', ['Düşük', 'Standart', 'Yüksek']],
  ['scale', 'Çözünürlük', [60, 125, 5]],
  ['fps', 'FPS sınırı', [30, 60, 30]],
  ['shadow', 'Gölgeler', ['Kapalı', 'Çevre', 'Tümü']],
  ['lights', 'Işıklandırma', ['Kapalı', 'Standart', 'Yüksek']],
  ['particles', 'Parçacıklar', ['Az', 'Orta', 'Yoğun']],
  ['fog', 'Sis', ['Kapalı', 'Açık']],
  ['blood', 'Kan izleri', ['Kapalı', 'Az', 'Yoğun']],
  ['weather', 'Ortam sesi', ['Rüzgâr', 'Yağmur', 'Hafif rüzgâr']],
  ['radio', 'Telsiz', [0, 100, 1]],
  ['score', 'Müzik geçişi', ['Kapalı', 'Sade', 'Dinamik']],
  ['adaptive', 'Uyarlanır çözünürlük', ['Kapalı', 'Açık']],
  ['hand', 'Hareket kolu', ['Solda', 'Sağda']],
  ['opacity', 'Görünürlük', [45, 100, 1]],
  ['inset', 'Kenar payı', [0, 24, 1]],
  ['hud', 'FPS ve logo', ['Gizle', 'Göster']],
  ['map', 'Mini harita', ['Kapalı', 'Açık']],
  ['zoom', 'Yakınlık', [0.7, 2.2, 0.05]],
  ['shake', 'Kamera sarsıntısı', ['Kapalı', 'Açık']],
  ['size', 'Düğme boyutu', [85, 115, 5]],
  ['auto', 'Otomatik nişan', ['Kapalı', 'Açık']],
  ['master', 'Ana ses', [0, 100, 1]],
  ['music', 'Müzik', [0, 100, 1]],
  ['effects', 'Efektler', [0, 100, 1]],
  ['ambient', 'Ortam', [0, 100, 1]],
]
export function preferences() {
  const root = el('preferences')
  root.replaceChildren()
  const draft = { ...opt }
  const tabs = el('tabs')
  tabs.replaceChildren()
  const preview = el('preview')
  function previewStyle() {
    preview.style.flexDirection = draft.hand ? 'row-reverse' : 'row'
    preview.style.paddingInline = draft.inset + 14 + 'px'
    preview.style.opacity = String(draft.opacity / 100)
    preview.style.setProperty('--size', String(draft.size / 100))
  }
  el('dirty').textContent = 'Uygulamak ölçümü sıfırlar.'
  el('scroll').oninput = () => {
    el('dirty').textContent = 'Henüz uygulanmadı'
    previewStyle()
  }
  const groups: Record<string, Key[]> = {
    Grafik: ['quality', 'scale', 'shadow', 'lights', 'particles', 'fog', 'blood'],
    Ses: ['master', 'score', 'music', 'effects', 'ambient', 'weather', 'radio'],
    Kontroller: ['hand', 'size', 'opacity', 'inset', 'auto'],
    Oynanış: ['map', 'zoom', 'shake', 'hud'],
    Performans: ['fps', 'adaptive'],
  }
  for (const [k, name, values] of prefs) {
    const label = document.createElement('label')
    label.textContent = name
    const range = typeof values[0] === 'number'
    const input = document.createElement(range ? 'input' : 'select') as HTMLInputElement | HTMLSelectElement
    label.append(input)
    input.id = 'set-' + k
    const out = document.createElement('output')
    if (input instanceof HTMLInputElement) {
      input.type = 'range'
      input.min = String(values[0])
      input.max = String(values[1])
      input.step = String(values[2])
      label.append(out)
    } else values.forEach((v, i) => input.add(new Option(String(v), String(i))))
    input.value = String(draft[k])
    root.append(label)
    const sync = () => {
      draft[k] = Number(input.value)
      out.textContent = input.value + (k === 'inset' ? ' px' : k === 'fps' ? '' : k === 'zoom' ? '×' : '%')
    }
    sync()
    input.oninput = () => {
      sync()
      if (k === 'quality') {
        for (const id of ['shadow', 'lights', 'particles', 'fog'] as Key[]) {
          const v = id === 'fog' ? Math.min(1, draft.quality) : draft.quality
          ;(el('set-' + id) as HTMLSelectElement).value = String(v)
          draft[id] = v
        }
      }
    }
  }
  for (const [name, keys] of Object.entries(groups)) {
    const b = document.createElement('button')
    b.textContent = name
    tabs.append(b)
    b.onclick = () => {
      for (const t of Array.from(tabs.children)) t.classList.toggle('primary', t === b)
      for (const [k] of prefs) el('set-' + k).parentElement!.hidden = !keys.includes(k)
      keys.forEach((k) => root.append(el('set-' + k).parentElement!))
      preview.hidden = name !== 'Kontroller'
      previewStyle()
      el('stress').hidden = name !== 'Performans'
      el('scroll').scrollTop = 0
    }
  }
  ;(tabs.firstElementChild as HTMLElement).click()
  return () => {
    Object.assign(opt, draft)
    remember()
  }
}
export function inventory(g: Game, refresh: () => void) {
  const route = el('route') as HTMLSelectElement
  route.replaceChildren(new Option('Telsiz görevi', '-1'))
  const camp = boxes.findIndex((b) => b.x > 11 && b.x < 13 && b.y > 20 && b.y < 21)
  for (const [i, name] of [
    [3, 'Acil servis · Balta'],
    [4, 'Polis · Pompalı'],
    [camp, 'Çadır kent · Tüfek'],
    [5, 'Konut · Mektup'],
    [6, 'Laboratuvar · İlaç'],
    [7, 'Üs · Çip'],
    [lootType.indexOf('blackbox'), 'Helikopter · Kayıt'],
    [boxes.findIndex((b) => b.x < -35), 'Tank · Mühimmat'],
  ] as const) {
    if (i >= 0 && !g.claimed.includes(i) && g.alarm < 0) route.add(new Option(name, String(i)))
  }
  route.value = String(g.route)
  route.onchange = () => {
    g.route = Number(route.value)
    sound('click')
  }
  el('arms').replaceChildren()
  weapons.forEach((a, i) => {
    const b = document.createElement('button')
    b.disabled = !g.owned[i]
    b.textContent = g.owned[i]
      ? a.name + (i > 2 ? '\n' + g.mag[i] + ' / ' + g.reserve[i] : '')
      : ['', 'Market', 'Acil servis', '', 'Polis noktası', 'Güney kampı'][i] + ' · Kilitli'
    mark(b, ['bat', 'bar', 'axe', 'pistol', 'pumpgun', 'rifle'][i])
    b.classList.toggle('selected', g.melee === i || g.firearm === i)
    b.onclick = () => {
      if (!g.select(i)) {
        el('cargo').textContent = 'Hareket tamamlanınca silah değiştir.'
        return
      }
      sound('click')
      refresh()
    }
    el('arms').append(b)
  })
  el('notes').replaceChildren()
  for (const txt of [
    'Kanal 07 · Marketten erzak, eczaneden serum, büfeden pil al. Kuzeybatıdaki telsizden tahliye iste.',
    ...g.journal,
  ]) {
    const line = document.createElement('div')
    line.textContent = txt
    el('notes').append(line)
  }
}
export function lobby(
  art: Parameters<typeof project>[0],
  saved: boolean,
  enter: (fromSave: boolean) => void,
) {
  const info = el('info') as HTMLDialogElement
  for (let i = 0; i < 22; i++) {
    const x = document.createElement('i')
    x.style.cssText =
      'left:' +
      Math.random() * 95 +
      '%;top:' +
      (50 + Math.random() * 60) +
      '%;animation-delay:-' +
      Math.random() * 7 +
      's;animation-duration:' +
      (4 + Math.random() * 6) +
      's'
    el('embers').append(x)
  }
  for (const id of ['guide', 'credits'])
    el(id).onclick = () => {
      el('infoTitle').textContent = el(id).textContent
      const help = el('help')
      if (id === 'guide') {
        help.innerHTML =
          '<b id="lesson"></b><div id="practice"><button id="drag">●</button><span id="dummy">◎</span><button id="tryBat"></button><button id="tryAct">Al</button><button id="tryBag"></button></div><p>Hareket kolunu sürükle. Koşmak için koşu tuşunu basılı tut. Yeşil çizgi dayanıklılığın.</p>'
        let stage = 0
        const check = (n: number) => {
          if (stage === n) stage++
          el('lesson').textContent = [
            '1 · Kolu sürükle',
            '2 · Sopayla hedefe vur',
            '3 · Al düğmesine dokun',
            '4 · Çantayı aç',
            '✓ Erzak ×1 · Alıştırma bitti',
          ][stage]
          el('dummy').textContent = ['◎', '◎', '▣', '✓', '✓'][stage]
          ;['drag', 'tryBat', 'tryAct', 'tryBag'].forEach((k, i) =>
            el(k).classList.toggle('primary', stage === i),
          )
          el('tryAct').hidden = stage !== 2
        }
        check(-1)
        const pad = el('drag')
        pad.onpointerdown = (e) => pad.setPointerCapture(e.pointerId)
        pad.onpointermove = (e) => {
          if (pad.hasPointerCapture(e.pointerId)) {
            check(0)
            el('dummy').style.left = '46%'
          }
        }
        for (const [i, k] of ['bat', 'action', 'bag'].entries()) {
          const button = el(['tryBat', 'tryAct', 'tryBag'][i])
          if (i !== 1) button.append(el(k).querySelector('svg')!.cloneNode(true))
          button.onclick = () => {
            if (stage === i + 1) sound(i ? 'loot' : 'hit')
            check(i + 1)
          }
        }
        for (const [k, msg] of Object.entries({
          run: 'Koşma ses çıkarır ve sürüyü çeker.',
          bat: 'Zombi kollarını kaldırınca vur.',
          gun: 'Basılı tutarak ateş et. Sayılar şarjör / yedek.',
          reload: 'Yedekten doldur.',
          bag: 'Duraklat, rotanı seç, kaydet.',
          plus: 'Yakınlaştır. Eksi ile uzaklaş.',
          fps: 'Ölçümleri aç. Yanındaki simge raporu kopyalar.',
        })) {
          const row = document.createElement('p')
          row.append(el(k).querySelector('svg')?.cloneNode(true) ?? (k === 'plus' ? '±' : 'FPS'), '  ' + msg)
          help.append(row)
        }
      } else {
        help.innerHTML =
          '<b>KIYAMET · Yaşayan Dünya</b><p>Son Mahalle · v0.4.0<br>Kanal 07 sinyalini takip ederek karantina bölgesinden çık.</p><p>1021 · Yaratıcı yön, oyun tasarımı ve cihaz testleri<br>ChatGPT · Oyun geliştirme, çizimler ve ses düzenleme</p><p>PixiJS 8.20.1 · TypeScript · esbuild<br>Çizim ve efektler · Canvas 2D ve Web Audio<br>Kapak · OpenAI Image<br>Müzik ve sesler · OpenAI Sound</p><details><summary>Yazılım lisansları</summary><pre></pre></details>'
        help.querySelector('pre')!.textContent = el('licenses').textContent
      }
      info.showModal()
    }
  el('infoClose').onclick = () => info.close()
  el('options').onclick = () => el('settings').click()
  const cont = el('continue') as HTMLButtonElement
  cont.disabled = !saved
  if (saved) {
    cont.classList.add('primary')
    el('new').classList.remove('primary')
    cont.parentElement!.prepend(cont)
  }
  cont.onclick = () => enter(true)
  function begin() {
    try {
      localStorage.setItem('ky.intro4', '1')
    } catch {}
    enter(false)
  }
  el('replay').onclick = () => project(art, () => {})
  el('new').onclick = () => {
    if (saved && el('new').textContent !== 'Kaydı sil ve başla') {
      el('new').textContent = 'Kaydı sil ve başla'
      return
    }
    try {
      if (localStorage.getItem('ky.intro4')) return begin()
    } catch {}
    project(art, begin)
  }
}
