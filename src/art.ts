import { CanvasSource, Texture, Rectangle } from 'pixi.js'

// Paint reusable low-resolution textures once. All coordinates use the foot of the sprite.
let c: CanvasRenderingContext2D
let seed = 73
function rand() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}
function rect(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}
function poly(color: string, ...xy: number[]) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(xy[0], xy[1])
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  c.closePath()
  c.fill()
}
function oval(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  c.fill()
}
function plane(side: number, x: number, y: number, paint: () => void) {
  c.save()
  c.transform(side, 0.5, 0, 1, x, y)
  paint()
  c.restore()
}
function flat(paint: () => void) {
  c.save()
  c.transform(1, 0.5, -1, 0.5, 0, 0)
  paint()
  c.restore()
}
const dark = '#13212b',
  shadow = '#09132088',
  cream = '#ffe3aa'
function floor() {
  flat(() => {
    rect(-161, -161, 322, 322, '#38424b')
    for (let i = 0; i < 380; i++)oval(rand() * 292 - 146, rand() * 292 - 146, 2 + rand() * 12, rand() * 9, i % 2 ? '#12162626' : '#c0966722')
    for (let i = 0; i < 2200; i++)
      rect(
        rand() * 320 - 160,
        rand() * 320 - 160,
        rand() * 4 + 1,
        1 + rand() * 2,
        rand() > 0.5 ? '#bbc5b91c' : '#0d1a2928',
      )
    for (let k = 0; k < 4; k++) {
      for (let x = -115; x < 116; x += 36) rect(x, -160, 18, 2, '#d1a65c')
      rect(-112, -113, 224, 2, '#a9a797')
      for (let x = 56; x < 102; x += 11) rect(x, -159, 6, 41, '#bfc1ae99')
      for (let i = 0; i < 5; i++) {
        const x = rand() * 210 - 105,
          y = -145 + rand() * 28
        poly('#303e49', x, y, x + 8, y - 4, x + 16, y, x + 26, y - 7, x + 16, y + 2, x + 8, y - 2)
      }
      c.rotate(Math.PI / 2)
    }
    rect(-104, -104, 208, 208, '#263340')
    rect(-106, -106, 208, 208, '#c1b596')
    for (let i = -5; i < 5; i++)
      for (let j = -5; j < 5; j++)
        rect(i * 20 - 2, j * 20 - 2, 19.6, 19.6, rand() > 0.5 ? '#717978' : '#757e7b')
    for (let k = 0; k < 4; k++) {
      for (let i = 0; i < 12; i++) rect(i * 17 - 104, 98, 16, 4, i % 2 ? '#545755' : '#bd934d')
      for (let i = 0; i < 7; i++) rect(-85 + i * 3, 105, 2, 7, '#182b35')
      c.rotate(Math.PI / 2)
    }
    for (let i = 0; i < 1700; i++) {
      const u = rand() * 310 - 155, v = rand() * 310 - 155
      rect(u, v, rand() * 7, rand() * 3, i % 3 ? '#0d121b30' : '#ce984b4b')
    }
    for (let i = 0; i < 18; i++) {
      let u = rand() * 220 - 110, v = rand() * 220 - 110
      for (let j = 0; j < 15; j++) {
        const a = u + rand() * 8 - 2, b = v + rand() * 9 - 4
        poly('#242731aa', u, v, a, b, a + 1, b + 1, u, v + 1.5); u = a; v = b
      }
    }
    for (let i = 0; i < 42; i++) {
      const x = rand() * 290 - 145,
        y = rand() * 290 - 145
      rect(x, y, 2 + rand() * 3, 2, rand() > 0.5 ? '#bda580' : '#273542')
    }
  })
}
function building(kind: string) {
  const high = kind === 'apart' || kind === 'burnt',
    h = high ? 147 : 95
  const shop = kind === 'market',
    med = kind === 'eczane'
  const accent = kind === 'police' ? '#385384' : kind === 'clinic' ? '#ac3725' : med ? '#26837b' : shop ? '#ba4b31' : high ? '#416272' : '#b37c36'
  const name = kind === 'clinic' ? 'ACİL SERVİS' : kind === 'police' ? 'POLİS' : kind === 'burnt' ? 'BLOK 4' : med ? 'ECZANE' : shop ? 'MARKET' : high ? 'NO. 17' : 'BÜFE'
  flat(() => rect(-80, -64, 146, 140, shadow))
  for (const s of [-1, 1]) {
    plane(s, -128 * s, 0, () => {
      rect(0, -h, 129, h, s < 0 ? '#59646b' : '#a3957f')
      rect(0, -14, 128, 14, s < 0 ? '#354652' : '#53616a')
      for (let i = 0; i < 80; i++)
        rect(rand() * 124, -rand() * h, 2 + rand() * 4, rand() * 3, '#302c292b')
      for (let l = 0; l < (high ? 2 : 1); l++) {
        for (const x of [10, 47, 87]) {
          const y = -h + 11 + l * 48
          rect(x - 2, y - 2, 28, 33, '#41454a')
          rect(x, y, 24, 28, '#243949')
          for (let j = 0; j < 3; j++) {
            const lit = rand() > 0.68
            rect(x + 1 + j * 8, y + 1, 6, 22, lit ? '#edac5e' : '#345363')
            rect(x + 1 + j * 8, y + 1, 6, 7, lit ? '#af6537' : '#1b3141')
          }
          rect(x - 4, y + 27, 32, 4, '#b7ac93')
          rect(x - 4, y + 31, 32, 3, shadow)
        }
      }
      if (s === 1) {
        rect(6, -38, 113, 38, dark)
        rect(14, -34, 24, 34, '#36525a')
        rect(17, -31, 17, 18, cream)
        for (let x = 45; x < 115; x += 18) {
          rect(x, -34, 16, 26, med ? '#95d9bc' : '#f5bb66')
          for (let j = 0; j < 5; j++) rect(x + j * 3, -18 - rand() * 4, 3, 10, '#854a33')
          rect(x, -24, 16, 2, '#6e6154')
        }
        rect(4, -56, 119, 18, dark)
        rect(5, -55, 117, 16, accent)
        c.fillStyle = '#fff1ce'
        c.font = '900 14px sans-serif'
        c.textAlign = 'center'
        c.fillText(name, 64, -42)
        for (let j = 0; j < 14; j++) rect(4 + j * 8.5, -37, 8.7, 6, j % 2 ? accent : '#e2cfad')
        rect(0, -32, 128, 5, '#221e2c66')
      } else {
        rect(15, -46, 52, 46, '#303d49')
        for (let y = -41; y < 0; y += 4) rect(17, y, 48, 3, '#495860')
        rect(83, -39, 24, 39, dark)
        rect(86, -36, 19, 36, '#35434b')
        rect(74, -62, 27, 15, '#313b45')
        rect(73, -64, 25, 14, '#a2a295')
        for (let j = 0; j < 5; j++) rect(76, -62 + j * 2, 16, 1, '#445764')
        rect(114, -h, 4, h, '#31414a')
        rect(114, -h, 1, h, '#8f9088')
        rect(4, -58, 25, 9, accent)
      }
      for (let i = 0; i < (kind === 'burnt' ? 490 : 65); i++) {
        const a = rand() * 125, b = rand() * h
        rect(a, -b, rand() * 11, rand() * 25, '#160f1a42')
      }
      for (const a of [21, 59, 97]) {
        const y = -h + 12
        poly('#101823', a - 9, y + 2, a + 4, y + 7, a + 11, y, a + 9, y + 15, a + 14, y + 25, a + 1, y + 18, a - 11, y + 24, a - 5, y + 11)
        poly('#d6d4bf', a + 8, y, a + 3, y + 6, a + 5, y)
        if (kind === 'burnt') for (let j = 0; j < 38; j++)rect(a + rand() * 23 - 10, y - rand() * 25, 6, 30, '#201a2366')
      }
      if (s < 0) { c.fillStyle = '#de8b57'; c.font = 'bold italic 11px sans-serif'; c.translate(61, -9); c.scale(-1, 1); c.rotate(-.12); c.fillText(high ? 'YARDIM' : 'GİRME', 0, 0); c.rotate(.12); c.scale(-1, 1); c.translate(-61, 9) }
      else for (const a of [47, 83]) {
        poly('#1c2530', a, -33, a + 11, -29, a + 15, -32, a + 13, -20, a + 18, -9, a + 3, -10)
        poly('#b7814c', a - 2, -14, a + 19, -29, a + 20, -25, a, -10)
      }
      rect(-1, -h - 5, 130, 8, '#263642')
      rect(-1, -h - 6, 130, 3, '#b6b2a2')
    })
  }
  c.save()
  c.translate(0, -h - 5)
  flat(() => {
    rect(-65, -65, 130, 130, '#bab29f')
    rect(-61, -61, 122, 122, '#394b53')
    rect(-57, -57, 117, 117, '#667079')
    for (let i = 0; i < 90; i++) rect(rand() * 110 - 53, rand() * 110 - 53, rand() * 7, 2, '#19273335')
    rect(-35, -30, 70, 15, shadow)
  })
  box(0, 0, 24, 16, 18, '#c6baa0', '#908979', '#465563')
  for (let i = 0; i < 4; i++) rect(-10, -12 + i * 3, 16, 1, dark)
  rect(52, -46, 2, 53, dark)
  for (let j = 0; j < 3; j++) rect(39, -44 + j * 6, 28 - j * 4, 2, dark)
  rect(-53, -30, 4, 37, '#36424b')
  oval(-52, -28, 12, 9, '#a4aa9f')
  rect(-64, -30, 12, 2, '#565e63')
  c.restore()
}
function box(
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  top: string,
  left: string,
  right: string,
) {
  c.save()
  c.translate(x, y)
  const b = (w + d) / 2
  poly(left, -w - d, (w - d) / 2, -w - d, (w - d) / 2 - h, d - w, b - h, d - w, b)
  poly(right, d - w, b, d - w, b - h, d + w, (d - w) / 2 - h, d + w, (d - w) / 2)
  poly(top, w - d, -b - h, d + w, (d - w) / 2 - h, d - w, b - h, -w - d, (w - d) / 2 - h)
  c.restore()
}
function prop(k: string) {
  const car = k === 'car'
  oval(-4, 1, car ? 72 : 28, car ? 18 : 10, shadow)
  if (k === 'lamp') {
    rect(-5, -14, 10, 15, dark)
    rect(-2, -86, 5, 80, dark)
    rect(-2, -86, 1, 72, '#a2a48b')
    rect(-2, -88, 24, 4, dark)
    rect(14, -86, 13, 5, cream)
    const g = c.createRadialGradient(20, -82, 1, 20, -82, 35)
    g.addColorStop(0, '#ffcf69cd')
    g.addColorStop(1, '#ffc26400')
    c.fillStyle = g
    c.fillRect(-16, -118, 72, 72)
  } else if (k === 'barrier') {
    box(0, 0, 9, 36, 20, '#c1bca8', '#a39580', '#635e5c')
    plane(1, -45, -13.5, () => {
      for (let x = 0; x < 62; x += 16) poly('#aa422a', x, -4, x + 7, -16, x + 15, -16, x + 8, -4)
    })
  } else if (k === 'bin') {
    box(0, 0, 14, 24, 27, '#628376', '#32605d', '#1d4848')
    box(0, -26, 15, 25, 4, '#769084', '#29454a', '#162f38')
    rect(-7, -16, 13, 6, '#dab765')
  } else {
    box(0, 0, 14, 14, 24, '#ba8e59', '#936039', '#613f2e')
    for (const s of [-1, 1])
      plane(s, -s * 28, 0, () => {
        rect(2, -21, 24, 18, s === 1 ? '#694431' : '#4b362a')
        poly('#a67a49', 2, -3, 20, -21, 26, -21, 8, -3)
      })
  }
}
// Segmented silhouettes. Pose 0–7 is distance driven, 8–14 are action poses.
function body(id: number, f: number) {
  const hero = id < 0, heavy = id === 4, nurse = id === 2, cop = id === 3
  const [cloth, fold, lit] = [
    ['#ab4632', '#602b32', '#dc8757'], ['#536471', '#303544', '#90a6a0'],
    ['#b6ada1', '#555964', '#e1d9bb'], ['#3b4c5c', '#252d45', '#607c88'],
    ['#797747', '#393934', '#b7a65f'], ['#7a4860', '#382939', '#be8485'],
    ['#dd6224', '#782f20', '#ffba50']][hero ? 6 : id]
  const ink = '#121722', skin = hero ? '#e19c65' : '#90a585', bone = hero ? '#ffce87' : '#ccd19c', blood = '#771f25'
  const phase = f * Math.PI / 4, walk = f < 8, bend = f === 11 || f === 13, reach = f === 10, hit = f === 12
  const lean = hit ? -6 : reach ? 6 : f === 9 ? -3 : bend ? 4 : hero ? 0 : 3
  const bob = bend ? 5 : walk ? Math.round(Math.abs(Math.sin(phase)) * 2) : f === 14 ? -1 : 0
  const half = heavy ? 11 : 8
  function limb(x: number, y: number, X: number, Y: number, w: number, color: string, shine: string) {
    const len = Math.ceil(Math.hypot(X - x, Y - y))
    for (let pass = 0; pass < 2; pass++)for (let j = 0; j <= len; j++) {
      const u = Math.round(x + (X - x) * j / len), v = Math.round(y + (Y - y) * j / len)
      if (!pass) rect(u - w - 1, v - w - 1, w * 2 + 2, w * 2 + 2, ink)
      else { rect(u - w, v - w, w * 2, w * 2, color); rect(u - w, v - w, 2, 2, shine) }
    }
  }
  for (const s of [1, -1]) {
    const dx = walk ? Math.round(Math.cos(phase) * s * (hero ? 8 : 6)) : s * 2
    const foot = walk ? Math.max(0, Math.round(Math.sin(phase) * s * 5)) : 0
    const x = s * 3 + dx, y = -4 - foot
    limb(s * 4, -19 + bob, x * .5 + 2, -11 + bob, 3, s > 0 ? ink : '#354351', '#506065')
    limb(x * .5 + 2, -11 + bob, x, y, 3, '#242b38', hero ? '#43555b' : '#4c4244')
    rect(x - 4, y, 11, 4, ink); rect(x - 3, y, 7, 2, hero ? '#76513b' : '#594544')
    rect(x - 1, y + 3, 8, 1, '#847462')
    if (!hero) rect(x - 2, y - 6, 3, 3, blood)
  }
  c.save(); c.translate(0, bob)
  const arm = (s: number) => {
    const a = hero ? (reach ? 16 : f === 9 ? -4 : bend ? 7 : 10) : reach ? 23 : f === 9 ? 10 : 14
    const j = walk ? Math.round(Math.cos(phase) * s * 3) : 0
    const y = hero ? (reach ? -31 : f === 9 ? -36 : bend ? -22 : -24) : reach ? -30 : f === 9 ? -36 : hit ? -19 : -24 + j
    const x = lean + a + (s === 1 ? 2 : 0)
    const ex = lean + s * 5 + (reach ? 6 : 1), ey = -25 + j
    limb(lean + s * 5, -32, ex, ey, 3, s === 1 ? fold : cloth, lit)
    limb(ex, ey, x, y, 2, hero ? '#52362c' : skin, hero ? '#94613a' : bone)
    rect(x - 2, y - 3, 6, 6, hero ? ink : skin)
    if (!hero) { rect(x + 1, y - 2, 5, 1, bone); rect(x + 2, y + 1, 4, 1, blood); rect(ex - 2, ey - 2, 4, 3, blood) }
  }
  arm(1)
  poly(ink, -half - 1, -15, lean - half - 1, -34, lean, -38, lean + half, -34, half + 1, -15)
  poly(fold, -half, -17, lean - half, -33, lean + 1, -36, lean + half - 1, -32, half, -17)
  poly(cloth, lean - half, -32, lean, -35, lean + 5, -32, 4, -23, -half + 1, -20)
  rect(lean - half, -33, 8, 2, lit)
  rect(-half, -19, half * 2, 3, ink); rect(2, -19, 4, 2, '#cbb16c')
  if (hero || cop) {
    rect(lean - 2, -32, 8, 10, '#293238'); rect(lean, -31, 5, 2, '#6a7871')
    for (let i = 0; i < 3; i++)rect(lean - 2 + i * 3, -26, 2, 4, '#9a7b46')
    rect(lean - 12, -34, 9, 16, ink); rect(lean - 11, -33, 7, 13, '#5f583d')
    rect(lean - 11, -32, 7, 3, '#a19863'); rect(lean - 10, -25, 5, 4, '#867348')
    rect(lean - 11, -35, 9, 3, '#cf9141')
  } else {
    for (let j = 0; j < 5; j++) rect(lean + j - 1, -29 + j * 2, 3, 3, j % 2 ? '#461826' : blood)
    poly(cloth, -7, -20, -4, -14, 0, -18, 4, -15, 6, -21)
    if (nurse) { rect(lean + 2, -32, 2, 6, blood); rect(lean, -30, 6, 2, blood) }
  }
  c.save(); c.translate(lean + (hero ? 0 : 4), hero ? -43 : -40 + (id % 3))
  rect(-7, -4, 14, 12, ink); rect(-5, -7, 10, 3, ink)
  rect(-5, -5, 11, 9, skin); rect(-3, -5, 8, 5, bone)
  rect(2, 1, 5, 5, skin); rect(6, 1, 2, 2, bone)
  if (hero) {
    rect(-7, -6, 12, 8, fold); rect(-5, -8, 9, 9, cloth); rect(-4, -8, 7, 2, lit)
    rect(-7, -4, 5, 8, cloth); rect(-5, -5, 3, 4, lit)
    rect(-3, -3, 10, 4, ink); rect(1, -2, 5, 2, '#91d8c7'); rect(3, -2, 2, 1, cream)
    rect(-3, 3, 10, 5, '#212637'); rect(-6, 7, 12, 3, fold); rect(-6, 6, 9, 2, lit)
  } else {
    if (id !== 0) { rect(-6, -6, 11, 4, cop ? '#202739' : nurse ? '#e4d8b9' : '#463536'); rect(-6, -3, 3, 4, fold) }
    if (cop) rect(-6, -4, 15, 2, ink)
    rect(-1, -1, 7, 3, '#35222a'); rect(2, -1, 2, 2, '#ffc75c'); rect(6, 0, 1, 2, '#fbce83')
    rect(1, 4, 7, 3, '#441a22'); rect(3, 4, 3, 1, '#fbcda7'); rect(5, 6, 2, 3, blood)
    rect(-5, -3, 3, 6, blood); rect(-3, 1, 2, 3, '#b44634')
  }
  c.restore(); arm(-1); c.restore()
}
function weapon(id: number) {
  if (id < 3) {
    const reach = [30, 24, 29][id]
    rect(-4, -2, reach + 5, 5, dark); rect(-3, -1, reach + 3, 3, id === 1 ? '#b6422c' : '#b87339')
    if (!id) { rect(11, -3, 19, 7, '#523329'); rect(12, -2, 18, 5, '#c48042'); rect(13, -2, 16, 2, '#f6c17a'); rect(16, -2, 2, 5, '#cec5a5') }
    if (id === 1) { rect(21, -6, 4, 7, '#adb3a9'); rect(18, -7, 6, 3, '#e2d6c1') }
    if (id === 2) { poly('#373844', 21, -6, 29, -6, 33, 8, 19, 9); poly('#c03926', 22, -5, 28, -5, 31, 6, 21, 7); rect(20, 6, 12, 2, '#dee4d8') }
  } else {
    const len = id === 3 ? 12 : id === 4 ? 30 : 26
    rect(-3, -5, len + 3, 6, '#111923'); rect(-2, -5, len, 2, '#7a8889'); rect(0, 0, 4, 6, dark)
    if (id > 3) { rect(-10, -4, 11, 6, '#78452b'); rect(9, -1, 11, 3, '#b47846'); rect(len - 4, -5, 6, 3, '#252e33') }
    if (id === 5) { rect(4, -8, 8, 3, '#171924'); rect(7, 0, 5, 8, '#20252b') }
  }
  rect(-3, -2, 6, 6, '#272332'); rect(-2, -2, 4, 2, '#a88759')
}
function leafTree(k: string) {
  const dry = k === 'deadTree', pine = k === 'pine'
  oval(-4, 2, 24, 9, shadow)
  const branch = (x: number, y: number, dx: number, dy: number, w: number) => {
    poly('#211e24', x - w, y, x + dx - 1, y + dy, x + dx + 1, y + dy, x + w, y)
    poly(dry ? '#68534a' : '#8d6341', x - w + 1, y, x + dx, y + dy, x - w / 2, y)
  }
  branch(0, 2, -4, -94, 7); branch(0, -16, 10, -65, 4)
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? 1 : -1, x = s * (9 + rand() * 22), y = -28 - i * 4
    branch(-2, y, x, -22, 3); branch(x * .62, y - 12, s * 11, -4, 1.5)
    if (dry) continue
    const u = pine ? x * (1 - i / 19) : x, v = y - 19
    for (let j = 0; j < 120; j++) {
      const r = Math.sqrt(rand()), a = rand() * 6.28
      const dx = Math.cos(a) * r * (pine ? 14 : 18), dy = Math.sin(a) * r * 14
      const t = Math.floor(Math.max(0, Math.min(4, 2 - (dx + dy) / 10 + rand() * 1.5 - 1)))
      rect(Math.round(u + dx), Math.round(v + dy), 3 + rand() * 5, pine ? 7 : 4, (pine ? ['#10282d', '#163a3e', '#23524d', '#446752', '#7b8b5b'] : ['#222d2c', '#394332', '#646135', '#8c7e3b', '#c79f4c'])[t])
    }
  }
}
function vehicle(k: string) {
  const bus = k === 'bus', van = k === 'ambulance', flip = k === 'flipped', burn = k === 'wreck', cop = k === 'patrol', truck = k === 'truck'
  const l = bus ? 88 : van || truck ? 59 : 48, h = bus ? 46 : van || truck ? 38 : 21
  const top = burn ? '#775446' : cop || van ? '#ddd9c5' : truck ? '#7a8064' : bus ? '#be934b' : '#7b9996'
  const side = burn ? '#452e2b' : cop || van ? '#7c8789' : truck ? '#424f41' : bus ? '#91602e' : '#344e57'
  flat(() => rect(-26, -l - 3, 50, 2 * l + 5, '#090e19bd'))
  if (flip) { c.save(); c.translate(0, -22); c.scale(1, -1) }
  box(0, -6, l, 23, h, top, side, burn ? '#29252a' : side)
  if (h < 30) {
    poly('#253238', -50, -24, -14, -49, 29, -27, -6, -2)
    poly('#131f28', -6, -2, 29, -27, 57, -40, 61, -34)
    box(5, -25, 25, 20, 14, top, '#21313b', '#16252f')
    plane(1, -40, -27, () => { rect(0, -12, 40, 12, '#24383e'); rect(2, -11, 32, 3, '#9fbabe'); rect(16, -12, 2, 12, side) })
    plane(-1, 50, -28, () => { rect(0, -10, 49, 10, '#152532'); rect(22, -11, 4, 12, side); rect(2, -9, 14, 2, '#506565') })
  }
  plane(-1, l + 23, (23 - l) / 2, () => {
    if (h > 30) for (let x = 3; x < 2 * l - 7; x += 20) {
      rect(x, -h - 3, 18, 19, '#172530'); rect(x + 2, -h, 14, 7, '#355160')
      rect(x + 2, -h, 3, 6, '#79918a'); rect(x, -21, 18, 2, dark)
    }
    rect(0, -12, l * 2, 5, '#1f2429')
    if (van || cop || bus) rect(0, -18, 2 * l, 6, van ? '#a22823' : cop ? '#294779' : '#e1c67c')
    if (van) { rect(27, -39, 21, 19, '#e2d9c0'); rect(35, -37, 5, 15, '#bf372e'); rect(30, -32, 15, 5, '#bf372e') }
    for (let i = 0; i < 2; i++) { rect(l - 19 + i * 20, -24, 1, 14, dark); rect(l - 15 + i * 20, -23, 6, 2, '#cbbba4') }
    for (const x of [16, 2 * l - 16]) {
      oval(x, -7, 11, 12, '#11151e'); oval(x, -7, 6, 7, '#59575a'); oval(x, -7, 4, 5, '#24232c')
      rect(x - 2, -9, 4, 4, '#988d79')
    }
    for (let j = 0; j < 92; j++)rect(rand() * l * 2, -8 - rand() * 18, rand() * 4, 1, '#19131761')
  })
  plane(1, -l - 23, (l - 23) / 2, () => {
    if (h > 30) { rect(2, -h - 4, 42, 21, '#152734'); rect(5, -h - 1, 36, 10, '#446470'); rect(22, -h - 4, 2, 21, side) }
    rect(0, -12, 46, 6, '#171d25')
    for (let i = 0; i < 4; i++)rect(12, -23 + i * 3, 22, 2, dark)
    rect(16, -12, 14, 4, '#b0a595')
    for (const j of [2, 35]) { rect(j, -22, 9, 6, burn ? '#291f22' : cream); rect(j, -16, 6, 2, '#d06925') }
  })
  if (cop || van) { rect(-12, -h - 12, 26, 7, dark); rect(-11, -h - 12, 10, 4, '#ff4638'); rect(3, -h - 12, 10, 4, '#4799ff') }
  if (flip) { box(0, -1, l, 22, 4, '#353337', dark, dark); rect(-32, -1, 65, 3, '#7e7062'); c.restore() }
  if (burn || flip) for (let i = 0; i < 370; i++)rect((rand() - .5) * 70, -12 - rand() * 28, 5 * rand(), 3, rand() > .3 ? '#1f1b2399' : '#bc512c7a')
}
function debris(k: string) {
  if (k === 'puddle' || k === 'crater' || k === 'trail') {
    const wet = k === 'puddle', blood = k === 'trail'
    for (let i = 0; i < 85; i++) {
      const u = (rand() - .5) * 76, v = (rand() - .5) * (blood ? 8 : 30) + (blood ? u * .32 : 0)
      oval(u, v, 1 + rand() * (blood ? 4 : 13), 1 + rand() * (blood ? 2 : 5), wet ? '#27404b77' : blood ? '#641b21ad' : '#17171f55')
    }
    for (let j = 0; j < 60; j++)rect(rand() * 74 - 37, rand() * 24 - 12, rand() * (wet ? 25 : 5), 1, wet ? '#f3cf9752' : blood ? '#bb362a8a' : '#99816978')
  } else for (let j = 0; j < 65; j++) {
    const x = (rand() - .5) * 78, y = (rand() - .5) * 29
    if (k === 'dry') poly(j % 2 ? '#917541' : '#4b422b', x, y, x + rand() * 13 - 6, y - rand() * 15, x + 2, y)
    else {
      const a = 2 + rand() * 7
      rect(x, y, a + 2, a * .7, shadow)
      rect(x, y - 2, a, a * .7, k === 'trash' ? ['#232431', '#83715b', '#baa989', '#26313a'][j % 4] : ['#84513a', '#726962', '#44393a'][j % 3])
      rect(x, y - 2, a, 1, '#d7b08277')
    }
  }
}
function special(k: string) {
  if (['car', 'patrol', 'truck', 'bus', 'ambulance', 'wreck', 'flipped'].includes(k)) return vehicle(k)
  if (['pine', 'deadTree', 'tree'].includes(k)) return leafTree(k)
  if (['crater', 'trail', 'puddle', 'rubble', 'trash', 'dry'].includes(k)) return debris(k)
  if (k === 'border' || k === 'border2') {
    plane(k === 'border' ? -1 : 1, k === 'border' ? 159 : -159, -79.5, () => {
      for (let i = 0; i < 320; i += 40) {
        rect(i, -19, 39, 19, '#48494c'); rect(i, -20, 39, 3, '#a59a84')
        rect(i, -39, 3, 27, dark); rect(i, -31, 40, 1, dark); rect(i, -37, 40, 1, dark)
        for (let j = 0; j < 5; j++)rect(i + 4 + j * 7, -16, 4, 6, j % 2 ? dark : '#d4913a')
      }
    }); return
  }
  if (k === 'ruin' || k === 'tent' || k === 'petrol') {
    flat(() => rect(-64, -64, 128, 128, '#413c3bd9'))
    if (k === 'ruin') {
      for (const d of [-1, 1]) {
        c.save(); c.transform(d, -.5, 0, 1, -128 * d, 0)
        for (let i = 0; i < 16; i++) {
          const h = Math.round((Math.sin(i * .51) + 1) * 3 + rand() * 5)
          for (let j = 1; j <= h; j++) { rect(i * 8, -j * 7, 8, 7, '#322c31'); rect(i * 8, -j * 7, 7, 6, d > 0 ? '#996349' : '#5a4540') }
          rect(i * 8, -h * 7, 8, 2, '#c4a381')
          if (i % 5 === 0) rect(i * 8, -h * 7 - 14, 2, 16, dark)
        }
        c.restore()
      }
      for (let j = 0; j < 10; j++) { c.save(); c.translate(rand() * 118 - 59, rand() * 48 - 23); debris('rubble'); c.restore() }
      poly('#332932', -76, -47, 56, 20, 61, 17, -72, -52); poly('#8a6345', -76, -47, 56, 20, 59, 19, -74, -49)
      box(-48, -5, 14, 24, 15, '#69544a', '#49332d', '#322b2c')
    } else if (k === 'tent') {
      poly('#30352c', -122, 0, -58, -96, 57, -42, 121, 0, 0, 62)
      poly('#928651', -122, 0, -58, -96, 57, -42, 0, 62)
      poly('#56583a', 0, 62, 57, -42, 121, 0)
      poly('#141922', 25, 49, 55, -21, 86, 19)
      for (let i = 0; i < 5; i++)poly('#423d2dd9', -120 + i * 30, i * 15, -58 + i * 29, -96 + i * 14, -54 + i * 29, -95 + i * 14, -116 + i * 30, i * 15)
      rect(-51, -40, 27, 8, '#c5b989'); rect(-42, -49, 8, 26, '#c5b989')
    } else {
      for (const x of [-75, 0, 75]) rect(x, -65, 7, 71, '#a9a096')
      box(0, -65, 64, 64, 14, '#82776b', '#b63b25', '#7e291c')
      plane(1, -128, -65, () => { c.fillStyle = cream; c.font = 'bold 13px sans-serif'; c.fillText('PETROL', 26, -2) })
    }
    return
  }
  oval(-3, 0, 23, 8, shadow)
  if (k === 'bed') { box(0, -4, 11, 25, 7, '#b4ae97', '#898881', '#4d5658'); box(-13, -17, 9, 8, 3, '#d0c5b1', '#968f87', '#7f7063'); rect(6, -11, 13, 5, '#83312a'); for (const x of [-28, 8]) rect(x, -3, 3, 9, dark) }
  if (k === 'cabinet' || k === 'pump') {
    box(0, 0, 10, 12, 39, '#958d77', k === 'pump' ? '#b23920' : '#846147', '#443b36')
    for (let i = 0; i < 3; i++)rect(-13, -31 + 9 * i, 12, 2, dark)
    if (k === 'pump') { rect(-16, -34, 16, 12, dark); rect(-14, -31, 10, 3, '#9fbb8b'); rect(21, -29, 2, 28, dark) }
  }
  if (k === 'sand') for (let j = 0; j < 3; j++)for (let i = -2; i <= 2; i++)box(13 * i + (j % 2) * 4, 6.5 * i - j * 7, 10, 7, 6, '#a89773', '#746347', '#484437')
  if (k === 'pallet') for (let j = 0; j < 4; j++)box(0, -j * 6, 7, 24, 4, '#b38958', '#7f4b32', '#473537')
  if (k === 'sign' || k === 'wire' || k === 'signal') {
    if (k === 'wire') c.rotate(.62)
    rect(-3, -67, 6, 68, dark); rect(-3, -67, 2, 65, '#82685d')
    if (k === 'sign') {
      rect(-32, -58, 64, 32, dark); rect(-31, -57, 62, 30, '#e39535'); rect(-30, -56, 60, 28, '#302827')
      c.fillStyle = cream; c.font = '900 10px sans-serif'; c.fillText('KARANTİNA', -29, -36)
      for (let i = 0; i < 7; i++)rect(i * 8 - 27, -52, 5, 4, '#d57426')
    } else if (k === 'signal') {
      rect(-8, -78, 16, 36, dark)
      for (let i = 0; i < 3; i++)oval(0, -71 + i * 11, 4, 4, i ? '#4c3932' : '#ff4c27')
    } else {
      rect(-18, -64, 36, 4, '#483a34')
      for (const i of [-15, 15]) { c.strokeStyle = dark; c.lineWidth = 1.5; c.beginPath(); c.moveTo(i, -63); c.quadraticCurveTo(i - 18, -44, i + 17, -14); c.stroke() }
    }
  }
}
function roomFloor(k: string) {
  const accent = k === 'market' ? '#e07d43' : k === 'eczane' ? '#46c8ad' : '#eab749'
  flat(() => {
    rect(-65, -65, 130, 130, dark)
    for (let i = -4; i < 4; i++)
      for (let j = -4; j < 4; j++) rect(i * 16, j * 16, 15.5, 15.5, (i + j) % 2 ? '#817464' : '#aa9275')
    rect(-19, 37, 38, 27, accent)
    for (let j = 0; j < 95; j++)rect(rand() * 117 - 59, rand() * 110 - 59, rand() * 6, rand() * 3, j % 3 ? '#20263172' : '#e4cc974a')
    rect(-63, -63, 125, 125, k === 'clinic' ? '#06344086' : '#1420367a')
  })
  for (const s of [-1, 1]) {
    c.save()
    c.transform(s, -0.5, 0, 1, -128 * s, 0)
    rect(0, -50, 128, 50, s === 1 ? '#42515a' : '#33454e')
    rect(0, -51, 128, 5, accent)
    rect(10, -40, 42, 31, dark)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++) rect(13 + i * 6, -37 + j * 9, 4, 6, (j + i) % 3 ? accent : cream)
    rect(66, -36, 44, 22, '#d1bfa0')
    rect(69, -33, 38, 16, accent)
    c.restore()
  }
}

export function artwork() {
  const art: Record<string, Texture> = {}
  let x = 2, y = 2, row = 0, sheet: HTMLCanvasElement, source: CanvasSource
  function paint(k: string, w: number, h: number, foot: number, fn: () => void) {
    if (x + w >= 2048) { y += row + 4; x = 2; row = 0 }
    if (!sheet || y + h >= 2048) {
      sheet = document.createElement('canvas'); sheet.width = sheet.height = 2048
      c = sheet.getContext('2d')!
      source = new CanvasSource({ resource: sheet }); source.scaleMode = 'nearest'
      x = y = 2; row = 0
    }
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x + w / 2, y + foot)
    fn(); c.restore()
    art[k] = new Texture({ source, frame: new Rectangle(x, y, w, h), defaultAnchor: { x: .5, y: foot / h } })
    x += w + 4; row = Math.max(row, h)
  }
  for (let i = 0; i < 3; i++)paint('floor' + i, 644, 324, 162, floor)
  for (const k of ['market', 'bufe', 'eczane', 'apart', 'clinic', 'police', 'burnt']) paint(k, 320, 352, 270, () => building(k))
  for (const k of ['ruin', 'tent', 'petrol', 'border', 'border2']) paint(k, 340, 290, 190, () => special(k))
  for (const k of ['car', 'truck', 'ambulance', 'patrol', 'wreck', 'bus', 'flipped']) paint(k, 240, 198, 127, () => special(k))
  for (const k of ['tree', 'pine', 'deadTree', 'sign', 'signal', 'wire', 'cabinet', 'bed', 'sand', 'pump', 'pallet', 'crater', 'trail', 'rubble', 'puddle', 'trash', 'dry']) paint(k, 148, 184, 140, () => special(k))
  for (let i = -1; i < 6; i++)for (let j = 0; j < 15; j++)paint(i + '@' + j, 88, 68, 59, () => body(i, j))
  for (let i = 0; i < 6; i++)paint('arm' + i, 84, 30, 15, () => weapon(i))
  paint('light', 192, 192, 96, () => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 96)
    g.addColorStop(0, '#ffffffe3'); g.addColorStop(.24, '#ffffff7a'); g.addColorStop(.63, '#ffffff2c'); g.addColorStop(1, '#ffffff00')
    c.fillStyle = g; c.fillRect(-96, -96, 192, 192)
  })
  paint('shade', 160, 58, 29, () => oval(0, 0, 78, 28, '#060d19'))
  paint('dot', 6, 6, 3, () => rect(-2, -2, 4, 4, '#ffffff'))
  paint('blast', 66, 66, 33, () => {
    poly('#ffac39', -6, 0, 2, -11, 4, -4, 19, -9, 14, -3, 32, 0, 10, 4, 14, 10, 3, 6, 1, 14)
    poly('#ffffdc', -6, 0, 5, -5, 4, -1, 22, 0, 6, 2, 4, 6)
  })
  for (let j = 0; j < 8; j++)paint('flame' + j, 96, 124, 102, () => {
    for (let i = 0; i < 16; i++) {
      const x = (rand() - .5) * 53, y = rand() * 9, h = 16 + rand() * 47 - Math.abs(x) * .36
      for (let v = 0; v < 3; v++) {
        const w = 10 - v * 2, a = h * (1 - .32 * v)
        poly(['#ff411178', '#ff8917c1', '#ffe571ed'][v], x - w, y, x - w * .8, y - a * .42, x + Math.sin(j + i) * 7, y - a * .71, x + 5 + Math.cos(i + j) * 9, y - a, x + w, y - a * .32, x + w, y)
      }
    }
    for (let j = 0; j < 14; j++)rect(rand() * 54 - 27, -20 - rand() * 69, 2, 3, '#ffa02b')
  })
  for (const k of ['market', 'eczane', 'bufe', 'clinic', 'police']) paint(k + 'Inside', 272, 200, 124, () => roomFloor(k))
  paint('sill', 272, 104, 30, () => {
    for (const s of [-1, 1])
      plane(s, -128 * s, 0, () => {
        for (const x of [0, 87]) {
          rect(x, -12, 41, 13, dark)
          rect(x, -11, 41, 3, '#dcc098')
          rect(x, -7, 41, 7, '#786959')
          for (let j = 0; j < 3; j++) rect(x + 3 + j * 14, -7, 1, 6, '#454242')
        }
        rect(41, -7, 46, 6, s === 1 ? '#e7ad54' : '#599ea9')
      })
  })
  paint('desk', 150, 100, 62, () => {
    for (const x of [-23, -12, 14, 23]) rect(x, -20 - x * .28, 4, 19, '#432f29')
    box(0, -16, 21, 8, 4, '#bf956b', '#815034', '#4c342c')
    box(-10, -14, 6, 4, 1, '#dcd0b4', '#b2aba2', dark)
    box(9, -24, 6, 5, 7, '#53504b', '#252c33', '#32353a')
    rect(6, -31, 7, 3, '#9dbcac')
  })
  paint('shelf', 150, 100, 62, () => {
    box(0, 0, 7, 23, 29, '#b3a483', '#604637', '#493a31')
    plane(1, -30, -8, () => {
      for (let j = 0; j < 3; j++) {
        rect(1, -28 + j * 9, 44, 8, '#211d26')
        for (let x = 2; x < 42; x += 5)if (rand() > .38) rect(x, -26 + j * 9, 4, 6, ['#ac6039', '#c6c4a7', '#609385'][j])
      }
    })
  })
  for (const s of [-1, 1])
    paint(s === 1 ? 'door' : 'window', 60, 85, 63, () => {
      plane(s, -s * 23, -11.5, () => {
        rect(0, -47, 46, 47, dark)
        rect(3, -45, 40, 44, s === 1 ? '#975736' : '#5da7b4')
        rect(7, -41, 32, 19, s === 1 ? '#613926' : '#9adad6')
        if (s === 1) {
          rect(30, -18, 8, 4, cream)
          rect(7, -15, 18, 10, '#654331')
        } else {
          rect(21, -47, 4, 47, dark)
          rect(0, -24, 46, 4, dark)
        }
      })
    })
  paint('case', 60, 50, 34, () => {
    box(0, 0, 10, 13, 13, '#ffcb61', '#cb7b2e', '#7c4430')
    rect(-4, -10, 9, 8, dark)
    rect(-2, -9, 5, 5, cream)
  })
  paint('radio', 156, 140, 95, () => {
    oval(0, 0, 72, 35, '#37ebbc50')
    oval(0, 0, 57, 27, '#113f44bb')
    box(0, 0, 16, 21, 29, '#61827a', '#3f5752', '#233d40')
    rect(10, -82, 3, 54, dark)
    rect(9, -83, 5, 5, '#ff8359')
    rect(-20, -23, 18, 9, '#8effcc')
    for (let i = 0; i < 4; i++) rect(5, -18 + i * 4, 13, 2, dark)
  })
  paint('mark', 32, 32, 16, () => {
    poly('#352619', 0, -14, 14, 0, 0, 14, -14, 0)
    poly('#ffd368', 0, -11, 11, 0, 0, 11, -11, 0)
    rect(-2, -7, 4, 8, dark)
    rect(-2, 3, 4, 3, dark)
  })
  paint('alert', 16, 24, 22, () => {
    rect(-2, -18, 5, 11, '#ff5338')
    rect(-2, -5, 5, 5, cream)
  })
  paint('slash', 110, 80, 40, () =>
    poly('#fff1b9df', -51, 6, -29, 22, 4, 25, 41, 10, 53, -16, 44, 17, 7, 32, -29, 26),
  )
  paint('line', 10, 4, 2, () => rect(-5, -1, 10, 2, '#ffdf8c'))
  for (const k of ['crate', 'lamp', 'bin', 'barrier']) paint(k, 164, 186, 126, () => prop(k))
  for (const f of [-1, 0, 1]) art['npc' + f] = art['1@' + (2 + f * 2)]
  paint('ring', 60, 34, 17, () => {
    c.lineWidth = 2
    c.strokeStyle = '#ffe896'
    c.beginPath()
    c.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2)
    c.stroke()
  })
  paint('scrub', 32, 28, 21, () => {
    oval(0, 0, 14, 4, shadow)
    for (let j = 0; j < 16; j++) {
      const x = rand() * 24 - 12
      poly(j % 2 ? '#9b914a' : '#646d45', x, 0, x + rand() * 8 - 4, -rand() * 16, x + 3, 0)
    }
  })
  return art
}
