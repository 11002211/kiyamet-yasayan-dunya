import type { Texture } from 'pixi.js'
import { el } from './input'
import { sound } from './sound'
const scenes = [
  [
    'SON MAHALLE  /  08.10',
    'Her sabah bu köşede simit satardık.',
    'O sabah üçüncü ambulans da aynı sokağa girdi.',
  ],
  [
    '19 GÜN ÖNCE  /  ACİL',
    '“Yaralıları avluya alın. İçeride yer kalmadı.”',
    'Önce pencereler karardı. Sonra içeriden cam sesleri geldi.',
  ],
  [
    'KARANTİNA  /  23.16',
    '“Kuzey hattı, cevap verin! Geçişi kim açtı?”',
    'Kapı açıldığında herkes aynı yöne koştu. Nöbetçiler bile.',
  ],
  [
    'BUGÜN  /  18.42',
    'Eski dükkâna dönerken bir patlama oldu.',
    'Sopam hâlâ yanımda. Enkazın arkasında biri kıpırdıyor.',
  ],
  [
    'KANAL 07  /  18.43',
    '“Beni duyuyor musun? Marketten erzak, eczaneden serum al.”',
    '“Büfede pil var. Kuzeybatıdaki vericiyi çalıştır ki seni bulalım.”',
  ],
  [
    'KANAL 07  /  TAHLİYE',
    '“Sinyali aldık. Farları görüyor musun?”',
    '“Kapıyı açın! Bir kişi daha geliyor.”',
  ],
]
export function project(art: Record<string, Texture>, done: () => void, end = false) {
  const film = el('film') as HTMLCanvasElement,
    c = film.getContext('2d')!
  const home = el('home'),
    pause = el('pause')
  home.hidden = false
  home.classList.add('cine')
  for (const id of ['front', 'edition']) el(id).hidden = true
  film.hidden = el('story').hidden = false
  pause.hidden = el('skip').hidden = end
  let age = 0,
    last = 0,
    paused = false,
    id = 0,
    phase = -1
  pause.textContent = 'Duraklat'
  pause.onclick = () => {
    paused = !paused
    pause.textContent = paused ? 'Devam et' : 'Duraklat'
  }
  function finish() {
    cancelAnimationFrame(id)
    film.width = film.height = 1
    film.hidden = el('story').hidden = true
    home.classList.remove('cine')
    home.hidden = end
    for (const k of ['front', 'edition']) el(k).hidden = false
    done()
  }
  el('skip').onclick = finish
  function artAt(k: string, x: number, y: number, s = 1, flip = 1) {
    const t = art[k],
      f = t.frame,
      d = t.source.resolution
    c.save()
    c.translate(x, y)
    c.scale(s * flip, s)
    c.drawImage(
      t.source.resource as HTMLCanvasElement,
      f.x * d,
      f.y * d,
      f.width * d,
      f.height * d,
      -f.width / 2,
      -t.defaultAnchor!.y * f.height,
      f.width,
      f.height,
    )
    c.restore()
  }
  function rect(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function glow(x: number, y: number, r: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    c.fillStyle = g
    c.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  function tick(now: number) {
    id = requestAnimationFrame(tick)
    if (now - last < 48) return
    if (document.hidden || paused) {
      last = now
      return
    }
    if (last) age += Math.min(0.18, (now - last) / 1000)
    last = now
    if (age >= (end ? 5.6 : 55)) return finish()
    const i = end ? 5 : Math.floor(age / 11),
      t = end ? age / 5.6 : (age % 11) / 11,
      j = t < 0.48 ? 0 : 1
    if (i * 2 + j !== phase) {
      phase = i * 2 + j
      el('chapter').textContent = scenes[i][0]
      el('storyline').textContent = scenes[i][j + 1]
      sound(
        (
          [
            'click',
            'siren',
            'door',
            'glass',
            'siren',
            'shot',
            'shot',
            'growl',
            'siren',
            'loot',
            'siren',
            'door',
          ] as const
        )[phase],
      )
    }
    const width = Math.min(1040, Math.max(480, innerWidth * 1.2)),
      height = Math.min(870, Math.round((width * innerHeight) / innerWidth))
    if (film.width !== width || film.height !== height) {
      film.width = width
      film.height = height
    }
    const scale = Math.min(height / 360, width / 246),
      night = i > 0
    c.globalAlpha = 1
    c.setTransform(scale, 0, 0, scale, width * 0.5, height * 0.456 - 162 * scale)
    const sky = c.createLinearGradient(0, -100, 0, 162)
    sky.addColorStop(0, night ? '#081528' : '#529fcb')
    sky.addColorStop(1, ['#ffe2ab', '#c97259', '#456180', '#ff883e', '#4b6175', '#b78660'][i])
    c.fillStyle = sky
    c.fillRect(-1100, -600, 2200, 800)
    glow(71 - t * 10, 72, night ? 118 : 84, night ? '#f282483a' : '#fff4bddd')
    for (let n = -26; n < 28; n++) {
      const x = n * 38 - t * 10,
        y = 52 + Math.sin(n * 12.55 + 4 * n) * 39
      rect(x, y, 37, 166, night ? '#1c2c3ccc' : '#62859677')
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 6; b++)
          if ((n + a * b) % 4 === 0)
            rect(x + 4 + a * 8, y + 8 + b * 11, 4, 6, night ? '#ffc98165' : '#fff8df4c')
    }
    rect(-1100, 154, 2200, 760, night ? '#25303a' : '#917c67')
    for (let x = -7; x <= 7; x++)
      for (let y = 0; y < 4; y++) artAt('floor0', x * 502 - y * 252 - t * 30, 168 + 126 * y, 0.79)
    c.translate(17 - t * 34, 0)
    const person = (x: number, y: number, s: number, idx: number, flip = 1) => {
      artAt('shadow', x, y, 0.37 * s)
      artAt(idx + '@' + Math.floor((age * 10 + Math.abs(idx) * 3) % 8), x, y, s, flip)
    }
    const smoke = (x: number, y: number) => {
      for (let a = 0; a < 8; a++) {
        const q = (age * 0.19 + a / 8) % 1
        c.globalAlpha = 0.76 * (1 - q)
        artAt('smoke', x - q * 61 + 8 * Math.sin(q * 11), y - 154 * q, 0.6 + q * 1.32)
      }
      c.globalAlpha = 1
      artAt('flame' + Math.floor((age * 15) % 12), x, y, 1.13)
      glow(x, y - 14, 67, '#ff80277a')
    }
    const van = (x: number, y: number, s: number) => {
      artAt('shadow', x, y, 1.62 * s)
      artAt('ambulance', x, y, s)
      glow(x, y - 48 * s, 43 * s, Math.sin(age * 13) > 0 ? '#ff3737ed' : '#239bffdb')
    }
    if (i === 0) {
      artAt('apart', -178, 133, 0.88)
      artAt('market', 6, 135, 0.76)
      artAt('tree', 98, 151, 0.85)
      artAt('cottage', 201, 141, 0.92)
      rect(-800, 0, 1600, 520, '#ffde823e')
      for (let n = 0; n < 4; n++) person(123 + n * 59 - t * 336, 166 + (n % 2) * 10, 0.79, -1, -1)
      artAt('car', 277 - t * 747, 197, 0.91)
      van(425 - t * 651, 234 + (t - 0.6) * 151, 1.28)
      artAt('tree', -95 - t * 62, 323, 1.72)
    } else if (i === 1) {
      artAt('clinic', 0, 164, 1.04)
      artAt('tent', -154, 181, 0.64)
      if (j) rect(-900, -420, 1800, 980, '#011426af')
      else glow(14, 92, 115, '#ffce7288')
      for (let n = 0; n < 10; n++)
        person(-97 + n * 19 + (j ? -1 : 1) * t * 36, 168 + (n % 4) * 10, 0.78, -1, n % 2 ? -1 : 1)
      artAt('bed', -16, 225, 1.15)
      van(188 - t * 114, 252, 1.14)
      if (j) glow(-35, 159, 100, '#3982dc5a')
    } else if (i === 2) {
      artAt('tent', 67, 163, 0.79)
      artAt('truck', -100, 170, 0.87)
      rect(-900, -400, 1800, 960, '#0414268c')
      for (let a = -4; a < 5; a++) if (a) artAt('sand', a * 66, 189, 0.88)
      const gate = Math.min(1, Math.max(0, (t - 0.4) * 6))
      c.save()
      c.translate(-62, 166)
      c.rotate(-gate * 1.36)
      rect(0, 0, 136, 8, '#e7d8be')
      for (let x = 0; x < 132; x += 22) rect(x, 0, 10, 8, '#af3325')
      c.restore()
      for (let a = 0; a < 7; a++) {
        const v = Math.max(0, t - 0.42 - a * 0.046)
        person(-4 + Math.sin(a * 25.8) * 26 - v * 254, 158 + a * 6 + v * 241, 0.77 + v, a > 4 ? 1 : -1, -1)
      }
      artAt('patrol', 108, 250, 1.26)
      glow(98, 211, 66, Math.sin(age * 12) > 0 ? '#df221dde' : '#4174f1de')
      if (j) smoke(68, 254)
      artAt('wire', -110, 294, 1.43)
    } else if (i === 3) {
      artAt('market', -101, 134, 0.85)
      artAt('eczane', 125, 117, 0.74)
      artAt('wreck', -48, 170, 1.21)
      smoke(-73, 178)
      artAt('sign', 90, 192, 1.13)
      artAt('crater', 0, 251, 1.56)
      person(158 - t * 104, 187, 0.88, 3, -1)
      artAt('shadow', 0, 236, 0.8)
      artAt('-1@' + (t < 0.26 ? 17 : t < 0.39 ? 16 : t < 0.5 ? 15 : 8), 0, 236, 1.66)
      if (j) artAt('arm0', 6, 190, 1.5)
      if (t < 0.23) {
        c.globalAlpha = 1 - t / 0.23
        rect(-800, -600, 1600, 1200, '#fff7de')
        c.globalAlpha = 1
      }
    } else if (i === 4) {
      rect(-900, -700, 1800, 1500, '#07101af0')
      glow(40, 120, 245, '#3e797666')
      c.translate(0, Math.sin(t * 9) * 2)
      rect(-39, 18, 7, 81, '#081014')
      rect(-52, 73, 104, 124, '#0a0e12')
      rect(-48, 78, 96, 113, '#485350')
      rect(-40, 85, 80, 43, '#132e2d')
      c.fillStyle = '#a8f2c1'
      c.font = 'bold 23px monospace'
      c.fillText('CH 07', -35, 113)
      for (let n = 0; n < 18; n++) rect(-35 + n * 4, 147, 2, Math.sin(n * 4 + age * 21) * 12, '#82e8bc')
      for (let n = 0; n < 4; n++) rect(-34, 162 + n * 6, 68, 3, '#182525')
      for (let n = 0; n < 3; n++)
        if (t > 0.12 + n * 0.19) artAt('pick' + ['food', 'serum', 'battery'][n], (n - 1) * 68, 247, 1.9)
    } else {
      artAt('signal', -77, 170, 1.08)
      artAt('tent', 120, 150, 0.94)
      const d = 1 - (1 - t) ** 3
      van(210 - d * 191, 134 + d * 61, 0.44 + d * 0.99)
      glow(163 - d * 184, 150 + d * 60, 120 * d, '#fff3bce6')
      person(-58 + d * 24, 273 - t * 54, 1.42 - t * 0.42, -1)
    }
    if (i >= 2 && i !== 4)
      for (let n = 0; n < 56; n++)
        rect(((n * 127 + age * 21) % 650) - 325, (n * 93 + age * 26) % 355, 1.7, 2, '#ffe6a88a')
    const fade = Math.max(0, 1 - Math.min(t, 1 - t) * 21)
    if (fade) {
      c.globalAlpha = fade
      rect(-900, -600, 1800, 1200, '#030b12')
      c.globalAlpha = 1
    }
  }
  id = requestAnimationFrame(tick)
}
