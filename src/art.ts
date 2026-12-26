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
    rect(-161, -161, 322, 322, '#333b45')
    for (let i = 0; i < 380; i++)
      oval(
        rand() * 292 - 146,
        rand() * 292 - 146,
        2 + rand() * 12,
        rand() * 9,
        i % 2 ? '#12162626' : '#c0966722',
      )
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
      if (rand() < 0.29) for (let x = 56; x < 102; x += 11) rect(x, -159, 6, 41, '#bfc1ae99')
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
      const u = rand() * 310 - 155,
        v = rand() * 310 - 155
      rect(u, v, rand() * 7, rand() * 3, i % 3 ? '#0d121b30' : '#ce984b4b')
    }
    for (let i = 0; i < 18; i++) {
      let u = rand() * 220 - 110,
        v = rand() * 220 - 110
      for (let j = 0; j < 15; j++) {
        const a = u + rand() * 8 - 2,
          b = v + rand() * 9 - 4
        poly('#242731aa', u, v, a, b, a + 1, b + 1, u, v + 1.5)
        u = a
        v = b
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
  const accent =
    kind === 'police'
      ? '#385384'
      : kind === 'clinic'
        ? '#ac3725'
        : med
          ? '#26837b'
          : shop
            ? '#ba4b31'
            : high
              ? '#416272'
              : '#b37c36'
  const name =
    kind === 'clinic'
      ? 'ACİL SERVİS'
      : kind === 'police'
        ? 'POLİS'
        : kind === 'burnt'
          ? 'BLOK 4'
          : med
            ? 'ECZANE'
            : shop
              ? 'MARKET'
              : high
                ? 'NO. 17'
                : 'BÜFE'
  flat(() => rect(-80, -64, 146, 140, shadow))
  for (const s of [-1, 1]) {
    plane(s, -128 * s, 0, () => {
      rect(0, -h, 129, h, s < 0 ? '#59646b' : '#a3957f')
      rect(0, -14, 128, 14, s < 0 ? '#354652' : '#53616a')
      for (let i = 0; i < 80; i++) rect(rand() * 124, -rand() * h, 2 + rand() * 4, rand() * 3, '#302c292b')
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
        const a = rand() * 125,
          b = rand() * h
        rect(a, -b, rand() * 11, rand() * 25, '#160f1a42')
      }
      for (const a of [21, 59, 97]) {
        if (kind !== 'burnt' && rand() < 0.5) continue
        const y = -h + 12
        const notch = (a + kind.length * 5 + (s + 1) * 3) % 9
        poly(
          '#101823',
          a - 9,
          y + notch,
          a + 4,
          y + 4 + notch,
          a + 11,
          y,
          a + 9 - notch,
          y + 15,
          a + 14,
          y + 25,
          a + 1,
          y + 18 + notch,
          a - 11,
          y + 24,
          a - 5,
          y + 11,
        )
        poly('#d6d4bf', a + 8, y, a + 3, y + 6, a + 5, y)
        if (kind === 'burnt')
          for (let j = 0; j < 38; j++) rect(a + rand() * 23 - 10, y - rand() * 25, 6, 30, '#201a2366')
      }
      if (s < 0) {
        c.fillStyle = '#de8b57'
        c.font = 'bold italic 11px sans-serif'
        c.translate(61, -9)
        c.scale(-1, 1)
        c.rotate(-0.12)
        c.fillText(high ? 'YARDIM' : 'GİRME', 0, 0)
        c.rotate(0.12)
        c.scale(-1, 1)
        c.translate(-61, 9)
      } else
        for (const a of [47, 83]) {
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
// Joint coordinates in projected screen units. Walk cycle follows distance.
function stroke(color: string, width: number, ...xy: number[]) {
  c.strokeStyle = color
  c.lineWidth = width
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(xy[0], xy[1])
  for (let n = 2; n < xy.length; n += 2) c.lineTo(xy[n], xy[n + 1])
  c.stroke()
}
function body(id: number, f: number) {
  const hero = id < 0,
    idx = hero ? 6 : id
  const [cloth, fold, lit, skin, hair] = [
    ['#904839', '#3c2830', '#dc9663', '#ac9979', '#352631'],
    ['#426476', '#222938', '#91ab9e', '#93a988', '#bcad82'],
    ['#c9c4aa', '#6d7674', '#fcf1d3', '#ada07a', '#643a27'],
    ['#344964', '#152435', '#628099', '#918a72', '#152435'],
    ['#92834b', '#383b35', '#e7bd72', '#baa88b', '#42302c'],
    ['#81435b', '#362538', '#c9897f', '#91a493', '#372434'],
    ['#df6726', '#6d301f', '#ffbe61', '#e3a675', '#3b2725'],
  ][idx]
  const ink = '#101924',
    boot = '#292630',
    w = [6, 7, 6, 8, 10, 5.6, 7][idx],
    phase = (f * Math.PI) / 4,
    walk = f < 8
  const reach = f === 10,
    ready = f === 9,
    hit = f === 12,
    bend = f === 11 || f === 13
  const fall = Math.max(0, f - 14),
    knee = fall === 1,
    down = fall >= 2,
    flat = fall >= 3
  const bounce = walk ? Math.abs(Math.sin(phase)) * 2 : 0
  const lean = hit ? -7 : reach ? 6 : ready ? -4 : bend ? 4 : hero ? 0 : [4, 7, 2, 3, 5, 6][id]
  const stride = walk ? Math.cos(phase) : 0
  const hipY = down ? -5 : knee ? -11 : -19 + bounce + (bend ? 4 : 0)
  const sx = down ? (flat ? 8 : 6) : lean,
    sy = flat ? -6 : down ? -17 : hipY - 15
  const face = hero ? '#f7c588' : '#bdc8a2'
  const limb = (x: number, y: number, u: number, v: number, r: number, color: string, hl: string) => {
    stroke(ink, r + 1.6, x, y, u, v)
    stroke(color, r, x, y, u, v)
    stroke(hl, Math.max(0.8, r * 0.24), x - r * 0.27, y - 1, u - r * 0.32, v - 0.8)
  }
  oval(0, 0, flat ? 24 : 12, flat ? 5.6 : 3, '#080e19a8')
  for (const d of [1, -1]) {
    const step = walk ? Math.max(0, Math.sin(phase) * d) * (hero ? 5.5 : 3.2) : 0
    const x = down ? -19 - d * 3 : 3 * d + stride * d * (hero ? 8 : 5),
      y = down ? -4 + d * (id % 2 ? 5 : 3) : -3 - step
    const u = down ? -10 : knee ? 7 * d : x * 0.5 + 2,
      v = down ? -6 - (d > 0 ? (idx % 3) * 3 : 0) : knee ? -4 : -11 + bounce - step * 0.4
    limb(d * 2, hipY, u, v, 5.2, hero ? '#394655' : fold, '#626461')
    limb(u, v, x, y, 4.1, '#28323e', '#53575a')
    stroke(ink, 4.5, x - 1, y, x + (down ? -2 : 3), y + 1)
    stroke('#866347', 1.6, x - 1, y - 1, x + 2, y)
    stroke('#8c8674', 0.8, x - 2, y + 2, x + 4, y + 2)
    if (d < 0) stroke('#908471', 1, u - 2, v - 2, u + 1, v - 1)
  }
  function arm(d: number) {
    const a = down ? sx : sx + d * w * 0.7,
      b = sy + 2
    const swing = walk ? Math.cos(phase) * d * 4 : 0
    const tx = flat
      ? d > 0
        ? 17
        : -6
      : down
        ? 17
        : hero
          ? reach
            ? 16
            : ready
              ? -5
              : bend
                ? 5
                : 10
          : sx + (reach ? 20 : ready ? 10 : hit ? -3 : 6 + (idx % 3) * 3) + d * 2 + swing
    const ty = flat
      ? -5 + d * (5 + (idx % 3))
      : down
        ? -4
        : hero
          ? reach
            ? -31
            : ready
              ? -38
              : bend
                ? -21
                : -25 + bounce
          : sy + (reach ? 3 : ready ? -5 : hit ? 15 : id % 2 ? 13 : 7) + d * 3 + swing * 0.7
    const u = (tx + a) * 0.5 - 2,
      v = (ty + b) * 0.5 + (flat ? d * 3 : 4)
    limb(a, b, u, v, 5, d > 0 ? fold : cloth, lit)
    limb(u, v, tx, ty, 3.6, hero ? '#703c28' : skin, hero ? '#c68143' : face)
    oval(tx, ty, 2.8, 2.7, hero ? ink : skin)
    if (!hero) {
      stroke('#65232b', 1.5, u - 1, v, u + 1, v + 1)
      stroke(face, 1, tx, ty, tx + 4, ty + 1)
    }
  }
  arm(1)
  c.save()
  c.translate(sx, sy)
  c.rotate(flat ? 1.5 : down ? 0.54 : Math.atan2(sx, hipY - sy))
  poly(ink, -w - 1, 0, -3, -3, w, -1, w + 1, 14, 1, 18, -w, 16)
  poly(fold, -w, 1, 2, -2, w - 0.5, 1, w, 13, 1, 16, -w + 1, 14)
  poly(cloth, -w, 1, -2, -2, w - 1, 1, w - 3, 10, -w + 1, 13)
  stroke(lit, 1.5, -w, 1, -2, -1, 2, 0)
  stroke(ink, 2.2, -w + 1, 14, w - 1, 14)
  rect(1, 13, 3, 2, '#beab86')
  if (hero || id === 3) {
    stroke('#282d31', 2.6, -4, 0, 4, 12)
    stroke('#c4ac80', 0.8, -3, 0, 5, 12)
    rect(-w - 4, 0, 8, 14, ink)
    rect(-w - 3, 1, 6, 11, '#54583d')
    rect(-w - 3, 2, 6, 3, '#958658')
    stroke('#b88c56', 3, -w - 4, -1, -w + 2, -1)
    rect(-w - 3, 6, 4, 5, '#766347')
    rect(-w - 1, 7, 1, 2, cream)
    rect(1, 4, 4, 4, '#393c38')
    rect(1, 4, 3, 1, cream)
  } else {
    if (id === 2 || id === 5) poly(cloth, -w, 9, w, 11, w + 3, 23, 1, 20, -1, 23, -w - 2, 19)
    if (id === 4) {
      rect(-w, 5, w * 2, 3, '#eab645')
      rect(-w, 6, w * 2, 1, cream)
    }
    stroke('#64232b', 2, 1, 2, 3, 6, 1, 6, 4, 11)
    stroke('#b74a39', 1, 1, 3, 5, 6)
    if (id === 2) {
      rect(-5, 3, 4, 1, '#88271d')
      rect(-3.5, 1.5, 1, 4, '#88271d')
    }
  }
  c.translate(hero ? 1 : 3, hero ? -8 : -6 + (idx % 3))
  oval(0, 0, 6.4, 7.8, ink)
  oval(1, -0.1, 5.4, 6.4, skin)
  poly(face, -1, -5, 5, -4, 6, 1, 7, 2, 4, 2, 3, 5, -1, 4)
  if (hero) {
    poly(fold, -8, 4, -7, -5, -3, -9, 3, -9, 7, -5, 1, -3, -2, 5, -7, 7)
    poly(cloth, -8, 1, -6, -6, -2, -9, 4, -8, 7, -5, 1, -4, -2, 1, -3, 5)
    stroke(lit, 1.5, -7, -3, -4, -7, 1, -8, 5, -6)
    stroke(ink, 4, -2, -1, 6, -2)
    stroke('#69afaf', 1.6, 1, -1, 5, -1.6)
    rect(2, -2, 1.4, 1.5, cream)
    poly('#24232a', -3, 2, 6, 2, 6, 6, 1, 8, -4, 6)
    stroke('#c44522', 2.5, -5, 5, 2, 8, 6, 7)
  } else {
    if (id === 5 || id === 2) oval(-5, 0, 4, id === 5 ? 10 : 6, hair)
    if (id !== 0) poly(hair, -6, 2, -6, -5, -2, -8, 4, -7, 7, -4, 0, -4, -2, 2)
    if (id === 4 || id === 3 || id === 2) {
      oval(0, -5, 6.5, 3.4, id === 4 ? '#dd9a32' : id === 3 ? fold : lit)
      rect(-5, -5, 13, 2, id === 4 ? '#ffcf67' : id === 3 ? ink : '#f8e8cf')
    }
    stroke('#3c242b', 2.1, 0, 0, 6, -1)
    rect(2, -1.2, 1.6, 1.2, '#ffe4a3')
    oval(3.5, 4, 2.3, reach ? 2.8 : 1.5, '#49202a')
    rect(3, 3, 2, 0.7, cream)
    stroke('#881f23', 1.2, 5, 5, 4, 8)
  }
  c.restore()
  arm(-1)
}
function spatter() {
  const r = 4 + rand() * 4
  for (let i = 0; i < 32; i++) {
    const a = rand() * Math.PI * 2,
      d = i < 14 ? rand() * r : rand() * 15,
      w = i < 14 ? 1 + rand() * r * 0.65 : 0.4 + rand() * 1.6
    oval(Math.cos(a) * d, Math.sin(a) * d * 0.48, w, w * 0.59, i % 3 ? '#551421c9' : '#8e2926ac')
  }
  oval(-1, -1, r * 0.6, r * 0.27, '#b43a2b78')
}
function flame(n: number, window: boolean) {
  for (let j = 0; j < 13; j++) {
    const a = (n * Math.PI) / 6 + j * 1.72,
      x = (j - 6) * (window ? 1.55 : 2.6),
      h = (window ? 20 : 32) * (1 + 0.42 * Math.sin(a)) * (1 - Math.abs(j - 6) * 0.08)
    const y = window ? 0 : Math.sin(j * 3) * 2
    for (let k = 0; k < 3; k++) {
      const w = (5.4 - k * 1.5) * (1 + 0.3 * Math.cos(a)),
        v = h * (1 - 0.28 * k)
      c.fillStyle = ['#fd3d0b99', '#ff971bb7', '#fff484db'][k]
      c.beginPath()
      c.moveTo(x - w, y)
      c.bezierCurveTo(
        x - 1.8 * w,
        y - v * 0.42,
        x + Math.cos(a) * 9,
        y - v * 0.62,
        x + 4 + Math.sin(a) * 5,
        y - v,
      )
      c.quadraticCurveTo(x + w + Math.sin(a) * 4, y - v * 0.44, x + w, y)
      c.closePath()
      c.fill()
    }
    if (j % 3 === 1) oval(x + 6, y - 16 - ((n * 3 + j * 11) % 37), 0.63, 1.42, '#ffba4a')
  }
}
function weapon(id: number) {
  if (id < 3) {
    const reach = [30, 24, 29][id]
    rect(-4, -2, reach + 5, 5, dark)
    rect(-3, -1, reach + 3, 3, id === 1 ? '#b6422c' : '#b87339')
    if (!id) {
      rect(11, -3, 19, 7, '#523329')
      rect(12, -2, 18, 5, '#c48042')
      rect(13, -2, 16, 2, '#f6c17a')
      rect(16, -2, 2, 5, '#cec5a5')
    }
    if (id === 1) {
      rect(21, -6, 4, 7, '#adb3a9')
      rect(18, -7, 6, 3, '#e2d6c1')
    }
    if (id === 2) {
      poly('#373844', 21, -6, 29, -6, 33, 8, 19, 9)
      poly('#c03926', 22, -5, 28, -5, 31, 6, 21, 7)
      rect(20, 6, 12, 2, '#dee4d8')
    }
  } else {
    const len = id === 3 ? 12 : id === 4 ? 30 : 26
    rect(-3, -5, len + 3, 6, '#111923')
    rect(-2, -5, len, 2, '#7a8889')
    rect(0, 0, 4, 6, dark)
    if (id > 3) {
      rect(-10, -4, 11, 6, '#78452b')
      rect(9, -1, 11, 3, '#b47846')
      rect(len - 4, -5, 6, 3, '#252e33')
    }
    if (id === 5) {
      rect(4, -8, 8, 3, '#171924')
      rect(7, 0, 5, 8, '#20252b')
    }
  }
  rect(-3, -2, 6, 6, '#272332')
  rect(-2, -2, 4, 2, '#a88759')
}
function leafTree(k: string) {
  const dry = k === 'deadTree',
    pine = k === 'pine'
  oval(-4, 2, 24, 9, shadow)
  const branch = (x: number, y: number, dx: number, dy: number, w: number) => {
    poly('#211e24', x - w, y, x + dx - 1, y + dy, x + dx + 1, y + dy, x + w, y)
    poly(dry ? '#68534a' : '#8d6341', x - w + 1, y, x + dx, y + dy, x - w / 2, y)
  }
  branch(0, 2, -4, -94, 7)
  branch(0, -16, 10, -65, 4)
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? 1 : -1,
      x = s * (9 + rand() * 22),
      y = -28 - i * 4
    branch(-2, y, x, -22, 3)
    branch(x * 0.62, y - 12, s * 11, -4, 1.5)
    if (dry) continue
    const u = pine ? x * (1 - i / 19) : x,
      v = y - 19
    for (let j = 0; j < 120; j++) {
      const r = Math.sqrt(rand()),
        a = rand() * 6.28
      const dx = Math.cos(a) * r * (pine ? 14 : 18),
        dy = Math.sin(a) * r * 14
      const t = Math.floor(Math.max(0, Math.min(4, 2 - (dx + dy) / 10 + rand() * 1.5 - 1)))
      rect(
        Math.round(u + dx),
        Math.round(v + dy),
        3 + rand() * 5,
        pine ? 7 : 4,
        (pine
          ? ['#10282d', '#163a3e', '#23524d', '#446752', '#7b8b5b']
          : ['#222d2c', '#394332', '#646135', '#8c7e3b', '#c79f4c'])[t],
      )
    }
  }
}
function vehicle(k: string) {
  const bus = k === 'bus',
    van = k === 'ambulance',
    flip = k === 'flipped',
    burn = k === 'wreck',
    cop = k === 'patrol',
    truck = k === 'truck'
  const l = bus ? 88 : van || truck ? 59 : 48,
    h = bus ? 46 : van || truck ? 38 : 21
  const top = burn ? '#775446' : cop || van ? '#ddd9c5' : truck ? '#7a8064' : bus ? '#be934b' : '#7b9996'
  const side = burn ? '#452e2b' : cop || van ? '#7c8789' : truck ? '#424f41' : bus ? '#91602e' : '#344e57'
  flat(() => rect(-26, -l - 3, 50, 2 * l + 5, '#090e19bd'))
  if (flip) {
    c.save()
    c.translate(0, -22)
    c.scale(1, -1)
  }
  box(0, -6, l, 23, h, top, side, burn ? '#29252a' : side)
  if (h < 30) {
    poly('#253238', -50, -24, -14, -49, 29, -27, -6, -2)
    poly('#131f28', -6, -2, 29, -27, 57, -40, 61, -34)
    box(5, -25, 25, 20, 14, top, '#21313b', '#16252f')
    plane(1, -40, -27, () => {
      rect(0, -12, 40, 12, '#24383e')
      rect(2, -11, 32, 3, '#9fbabe')
      rect(16, -12, 2, 12, side)
    })
    plane(-1, 50, -28, () => {
      rect(0, -10, 49, 10, '#152532')
      rect(22, -11, 4, 12, side)
      rect(2, -9, 14, 2, '#506565')
    })
  }
  plane(-1, l + 23, (23 - l) / 2, () => {
    if (h > 30)
      for (let x = 3; x < 2 * l - 7; x += 20) {
        rect(x, -h - 3, 18, 19, '#172530')
        rect(x + 2, -h, 14, 7, '#355160')
        rect(x + 2, -h, 3, 6, '#79918a')
        rect(x, -21, 18, 2, dark)
      }
    rect(0, -12, l * 2, 5, '#1f2429')
    if (van || cop || bus) rect(0, -18, 2 * l, 6, van ? '#a22823' : cop ? '#294779' : '#e1c67c')
    if (van) {
      rect(27, -39, 21, 19, '#e2d9c0')
      rect(35, -37, 5, 15, '#bf372e')
      rect(30, -32, 15, 5, '#bf372e')
    }
    for (let i = 0; i < 2; i++) {
      rect(l - 19 + i * 20, -24, 1, 14, dark)
      rect(l - 15 + i * 20, -23, 6, 2, '#cbbba4')
    }
    for (const x of [16, 2 * l - 16]) {
      oval(x, -7, 11, 12, '#11151e')
      oval(x, -7, 6, 7, '#59575a')
      oval(x, -7, 4, 5, '#24232c')
      rect(x - 2, -9, 4, 4, '#988d79')
    }
    for (let j = 0; j < 92; j++) rect(rand() * l * 2, -8 - rand() * 18, rand() * 4, 1, '#19131761')
  })
  plane(1, -l - 23, (l - 23) / 2, () => {
    if (h > 30) {
      rect(2, -h - 4, 42, 21, '#152734')
      rect(5, -h - 1, 36, 10, '#446470')
      rect(22, -h - 4, 2, 21, side)
    }
    rect(0, -12, 46, 6, '#171d25')
    for (let i = 0; i < 4; i++) rect(12, -23 + i * 3, 22, 2, dark)
    rect(16, -12, 14, 4, '#b0a595')
    for (const j of [2, 35]) {
      rect(j, -22, 9, 6, burn ? '#291f22' : cream)
      rect(j, -16, 6, 2, '#d06925')
    }
  })
  if (cop || van) {
    rect(-12, -h - 12, 26, 7, dark)
    rect(-11, -h - 12, 10, 4, '#ff4638')
    rect(3, -h - 12, 10, 4, '#4799ff')
  }
  if (h < 30) {
    poly('#23303a', -44, -19, -17, -43, 15, -27, -7, -4)
    poly('#55808a', -39, -20, -17, -40, 9, -27, -8, -8)
    poly('#9cbcb892', -39, -20, -20, -37, -11, -36, -29, -16)
    stroke(top, 2, -45, -19, -18, -43, 17, -27, -5, -4)
    stroke('#171a1e', 1.5, -37, -19, -18, -14, -10, -9)
    if (burn) {
      poly('#271f23', -34, -20, -20, -34, -8, -30, -6, -15, -16, -11)
      oval(-34, -12, 16, 6, '#f35d1b')
    }
    if (cop) {
      rect(-7, -42, 19, 4, dark)
      rect(-6, -42, 8, 3, '#d8422f')
      rect(4, -42, 7, 3, '#4178c4')
    }
  }
  if (bus || van || truck) {
    for (let i = 0; i < (bus ? 3 : 1); i++) {
      box(
        (i - 1) * (bus ? 42 : 0),
        -h - 6 - (i - 1) * (bus ? 21 : 0),
        10,
        14,
        3,
        '#928b7b',
        '#524642',
        '#283239',
      )
    }
  }
  if (flip) {
    box(0, -1, l, 22, 4, '#353337', dark, dark)
    rect(-32, -1, 65, 3, '#7e7062')
    c.restore()
  }
  if (burn || flip)
    for (let i = 0; i < 370; i++)
      rect((rand() - 0.5) * 70, -12 - rand() * 28, 5 * rand(), 3, rand() > 0.3 ? '#1f1b2399' : '#bc512c7a')
}
function debris(k: string) {
  if (k === 'trail') return spatter()
  if (k === 'puddle' || k === 'crater' || k === 'trail') {
    const wet = k === 'puddle',
      blood = k === 'trail'
    for (let i = 0; i < 85; i++) {
      const u = (rand() - 0.5) * 76,
        v = (rand() - 0.5) * (blood ? 8 : 30) + (blood ? u * 0.32 : 0)
      oval(
        u,
        v,
        1 + rand() * (blood ? 4 : 13),
        1 + rand() * (blood ? 2 : 5),
        wet ? '#27404b77' : blood ? '#641b21ad' : '#17171f55',
      )
    }
    for (let j = 0; j < 60; j++)
      rect(
        rand() * 74 - 37,
        rand() * 24 - 12,
        rand() * (wet ? 25 : 5),
        1,
        wet ? '#f3cf9752' : blood ? '#bb362a8a' : '#99816978',
      )
  } else
    for (let j = 0; j < 65; j++) {
      const x = (rand() - 0.5) * 78,
        y = (rand() - 0.5) * 29
      if (k === 'dry')
        poly(j % 2 ? '#917541' : '#4b422b', x, y, x + rand() * 13 - 6, y - rand() * 15, x + 2, y)
      else {
        const a = 2 + rand() * 7
        rect(x, y, a + 2, a * 0.7, shadow)
        rect(
          x,
          y - 2,
          a,
          a * 0.7,
          k === 'trash'
            ? ['#232431', '#83715b', '#baa989', '#26313a'][j % 4]
            : ['#84513a', '#726962', '#44393a'][j % 3],
        )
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
        rect(i, -19, 39, 19, '#48494c')
        rect(i, -20, 39, 3, '#a59a84')
        rect(i, -39, 3, 27, dark)
        rect(i, -31, 40, 1, dark)
        rect(i, -37, 40, 1, dark)
        for (let j = 0; j < 5; j++) rect(i + 4 + j * 7, -16, 4, 6, j % 2 ? dark : '#d4913a')
      }
    })
    return
  }
  if (k === 'ruin' || k === 'tent' || k === 'petrol') {
    flat(() => rect(-64, -64, 128, 128, '#413c3bd9'))
    if (k === 'ruin') {
      for (const d of [-1, 1]) {
        c.save()
        c.transform(d, -0.5, 0, 1, -128 * d, 0)
        for (let i = 0; i < 16; i++) {
          const h = Math.round((Math.sin(i * 0.51) + 1) * 3 + rand() * 5)
          for (let j = 1; j <= h; j++) {
            rect(i * 8, -j * 7, 8, 7, '#322c31')
            rect(i * 8, -j * 7, 7, 6, d > 0 ? '#996349' : '#5a4540')
          }
          rect(i * 8, -h * 7, 8, 2, '#c4a381')
          if (i % 5 === 0) rect(i * 8, -h * 7 - 14, 2, 16, dark)
        }
        c.restore()
      }
      for (let j = 0; j < 10; j++) {
        c.save()
        c.translate(rand() * 118 - 59, rand() * 48 - 23)
        debris('rubble')
        c.restore()
      }
      poly('#332932', -76, -47, 56, 20, 61, 17, -72, -52)
      poly('#8a6345', -76, -47, 56, 20, 59, 19, -74, -49)
      box(-48, -5, 14, 24, 15, '#69544a', '#49332d', '#322b2c')
    } else if (k === 'tent') {
      poly('#30352c', -122, 0, -58, -96, 57, -42, 121, 0, 0, 62)
      poly('#928651', -122, 0, -58, -96, 57, -42, 0, 62)
      poly('#56583a', 0, 62, 57, -42, 121, 0)
      poly('#141922', 25, 49, 55, -21, 86, 19)
      for (let i = 0; i < 5; i++)
        poly(
          '#423d2dd9',
          -120 + i * 30,
          i * 15,
          -58 + i * 29,
          -96 + i * 14,
          -54 + i * 29,
          -95 + i * 14,
          -116 + i * 30,
          i * 15,
        )
      rect(-51, -40, 27, 8, '#c5b989')
      rect(-42, -49, 8, 26, '#c5b989')
    } else {
      for (const x of [-75, 0, 75]) rect(x, -65, 7, 71, '#a9a096')
      box(0, -65, 64, 64, 14, '#82776b', '#b63b25', '#7e291c')
      plane(1, -128, -65, () => {
        c.fillStyle = cream
        c.font = 'bold 13px sans-serif'
        c.fillText('PETROL', 26, -2)
      })
    }
    return
  }
  oval(-3, 0, 23, 8, shadow)
  if (k === 'bed') {
    box(0, -4, 11, 25, 7, '#b4ae97', '#898881', '#4d5658')
    box(-13, -17, 9, 8, 3, '#d0c5b1', '#968f87', '#7f7063')
    rect(6, -11, 13, 5, '#83312a')
    for (const x of [-28, 8]) rect(x, -3, 3, 9, dark)
  }
  if (k === 'cabinet' || k === 'pump') {
    box(0, 0, 10, 12, 39, '#958d77', k === 'pump' ? '#b23920' : '#846147', '#443b36')
    for (let i = 0; i < 3; i++) rect(-13, -31 + 9 * i, 12, 2, dark)
    if (k === 'pump') {
      rect(-16, -34, 16, 12, dark)
      rect(-14, -31, 10, 3, '#9fbb8b')
      rect(21, -29, 2, 28, dark)
    }
  }
  if (k === 'sand')
    for (let j = 0; j < 3; j++)
      for (let i = -2; i <= 2; i++)
        box(13 * i + (j % 2) * 4, 6.5 * i - j * 7, 10, 7, 6, '#a89773', '#746347', '#484437')
  if (k === 'pallet') for (let j = 0; j < 4; j++) box(0, -j * 6, 7, 24, 4, '#b38958', '#7f4b32', '#473537')
  if (k === 'sign' || k === 'wire' || k === 'signal') {
    if (k === 'wire') c.rotate(0.62)
    rect(-3, -67, 6, 68, dark)
    rect(-3, -67, 2, 65, '#82685d')
    if (k === 'sign') {
      rect(-32, -58, 64, 32, dark)
      rect(-31, -57, 62, 30, '#e39535')
      rect(-30, -56, 60, 28, '#302827')
      c.fillStyle = cream
      c.font = '900 10px sans-serif'
      c.fillText('KARANTİNA', -29, -36)
      for (let i = 0; i < 7; i++) rect(i * 8 - 27, -52, 5, 4, '#d57426')
    } else if (k === 'signal') {
      rect(-8, -78, 16, 36, dark)
      for (let i = 0; i < 3; i++) oval(0, -71 + i * 11, 4, 4, i ? '#4c3932' : '#ff4c27')
    } else {
      rect(-18, -64, 36, 4, '#483a34')
      for (const i of [-15, 15]) {
        c.strokeStyle = dark
        c.lineWidth = 1.5
        c.beginPath()
        c.moveTo(i, -63)
        c.quadraticCurveTo(i - 18, -44, i + 17, -14)
        c.stroke()
      }
    }
  }
}
function pavement(k: string) {
  flat(() => {
    const grass = k === 'lawn',
      square = k === 'plaza',
      edge = k === 'outer'
    rect(-161, -161, 322, 322, grass ? '#5e6347' : edge ? '#4c5c5d' : square ? '#776f66' : '#675b52')
    if (square)
      for (let i = -8; i < 8; i++)
        for (let j = -8; j < 8; j++) rect(i * 20, j * 20, 19, 19, (i + j) % 2 ? '#8b8378' : '#958879')
    if (grass) {
      rect(-161, -31, 322, 62, '#897757')
      rect(-27, -161, 54, 322, '#897757')
    }
    if (k === 'yard')
      for (let i = -3; i <= 3; i++) {
        rect(-160, i * 48, 320, 1, dark)
        rect(i * 48, -160, 1, 320, dark)
        rect(-91, i * 48, 4, 27, '#c89949')
      }
    if (square) {
      oval(0, 0, 93, 93, '#38394777')
      oval(0, 0, 88, 88, '#aaa49266')
      oval(0, 0, 82, 82, '#62606188')
    }
    for (let j = 0; j < 1600; j++)
      rect(
        rand() * 318 - 159,
        rand() * 318 - 159,
        rand() * 6 + 1,
        rand() * 4,
        rand() > 0.45 ? '#0c1c274d' : '#ffd98431',
      )
    if (edge)
      for (let i = 0; i < 190; i++)
        rect(rand() * 290 - 145, rand() * 290 - 145, rand() * 16, rand() * 8, '#34414ab0')
  })
}
function structure(k: string) {
  const hut = k === 'cottage' || k === 'home' || k === 'villa',
    tower = k === 'aparts',
    army = k === 'base' || k === 'depot',
    h = tower ? 148 : hut ? 59 : 85
  const accent = army ? '#666a50' : hut ? '#b07853' : k === 'lab' ? '#458283' : '#926345'
  box(0, 0, 64, 64, h, '#6d716a', hut ? '#c4af8c' : '#797973', '#424852')
  for (const d of [-1, 1])
    plane(d, -128 * d, 0, () => {
      for (let i = 0; i < 128; i += 8) rect(i, -h, army ? 2 : 1, h, army ? '#282f35aa' : '#44352c27')
      for (let j = 0; j < 95; j++) rect(rand() * 119, -rand() * h, rand() * 10, rand() * 6, '#281d293d')
      rect(0, -8, 128, 8, '#292a32')
      if (!hut && !tower && d === 1) {
        rect(8, -58, 110, 58, dark)
        for (let j = 0; j < 9; j++) rect(11, -55 + j * 5, 104, 4, '#55585b')
        for (let a = 0; a < 7; a++)
          poly('#eca647', 10 + a * 15, -7, 16 + a * 15, -7, 21 + a * 15, -15, 15 + a * 15, -15)
        rect(34, -79, 61, 19, accent)
        c.fillStyle = cream
        c.font = 'bold 12px sans-serif'
        c.fillText(k === 'lab' ? 'DEPO +' : army ? 'K-07' : 'SERVİS', 40, -65)
      } else {
        for (let j = 0; j < (tower ? 3 : 1); j++)
          for (const x of [12, 52, 92]) {
            const y = -h + 10 + j * 44
            rect(x - 2, y - 2, 26, 30, '#483f3d')
            rect(x, y, 22, 26, '#192a35')
            rect(x + 1, y + 1, 8, 22, rand() < 0.25 ? '#e7914b' : '#385567')
            if (rand() < 0.65) poly('#7898a0', x + 11, y + 1, x + 21, y + 1, x + 16, y + 17, x + 11, y + 8)
            rect(x - 4, y + 24, 30, 3, '#b8b0a0')
            if (tower) {
              rect(x - 6, y + 18, 34, 2, dark)
              for (let i = 0; i < 6; i++) rect(x - 5 + i * 6, y + 18, 1.5, 11, dark)
            }
          }
        if (hut && d === 1) {
          rect(50, -44, 27, 44, '#3d3735')
          rect(53, -41, 21, 40, '#754836')
          rect(56, -38, 15, 13, '#1a3038')
          rect(69, -21, 4, 2, cream)
        }
      }
    })
  if (hut) {
    const ht = k === 'villa' ? 52 : 35
    poly('#553d42', -135, -h, -65, -h - 32 - ht, 68, -h + 32 - ht, 135, -h, 0, -h + 67)
    poly('#a0583e', -135, -h, -65, -h - 32 - ht, 68, -h + 32 - ht, 0, -h + 67)
    for (let j = 0; j < 15; j++)
      stroke(
        j % 2 ? '#c47750' : '#814535',
        2,
        -133 + j * 4.7,
        -h - (j * (32 + ht)) / 15,
        j * 4.7,
        -h + 67 - (j * (32 + ht)) / 15,
      )
    for (let j = 0; j < 22; j++)
      stroke('#4027328c', 1, -134 + j * 6, -h + j * 3, -65 + j * 6, -h - 32 - ht + j * 3)
    box(-42, -h - 29, 8, 9, 40, '#403736', '#9e644c', '#643831')
  } else {
    box(0, -h, 67, 67, 6, '#59585a', '#b8a789', '#34323c')
    for (let i = 0; i < (tower ? 2 : 4); i++)
      box(-65 + i * 38, -h - 10 + i * 3, 20, 9, 12, '#7b98a1', '#4d6372', '#37404c')
    if (tower) {
      stroke(dark, 3, 19, -h, 19, -h - 68)
      stroke(dark, 2, 1, -h - 55, 39, -h - 55)
      oval(19, -h - 69, 3, 3, '#ff6743')
    }
  }
}
function landmark(k: string) {
  oval(-5, 4, 73, 26, '#090e1a86')
  if (k === 'tank') {
    for (const off of [-35, 35])
      plane(-1, off + 55, -26 + off / 2, () => {
        rect(0, -17, 110, 21, '#181c24')
        for (let i = 0; i < 7; i++) {
          oval(i * 15 + 9, -7, 8, 9, '#565845')
          oval(i * 15 + 9, -7, 5, 6, '#282c2b')
          rect(i * 15 + 6, -10, 4, 4, '#8f8255')
        }
      })
    box(0, -11, 62, 38, 19, '#777657', '#52503e', '#373b34')
    for (let i = 0; i < 5; i++) box(28 + i * 11, -31 - i * 5, 5, 23, 4, '#56583c', '#383835', '#292d2c')
    box(0, -30, 29, 27, 17, '#888262', '#56553e', '#3a4036')
    oval(4, -49, 14, 7, '#2c312e')
    oval(6, -50, 11, 5, '#787054')
    stroke('#222b28', 11, -9, -45, -100, -11)
    stroke('#83815e', 6, -9, -47, -100, -13)
    stroke('#343630', 12, -96, -13, -111, -8)
    stroke(dark, 2, 18, -52, 32, -85)
  } else {
    c.save()
    c.rotate(-0.19)
    poly('#393e3d', -8, -54, 106, -8, 119, -32, 124, -26, 116, 14, -12, -32)
    stroke('#8a874e', 4, 13, -44, 112, 0)
    stroke(dark, 3, 100, -15, 131, 12)
    stroke(dark, 3, 103, 13, 126, -18)
    for (const j of [-14, 6]) stroke('#151e25', 4, -86, j + 7, -59, j + 12, 26, j + 4)
    poly('#5a604c', -89, -22, -70, -54, -38, -63, 15, -52, 37, -19, 12, 4, -59, 4, -86, -7)
    poly('#303634', -89, -22, -23, -14, 22, -34, 35, -12, 7, 5, -67, 4)
    poly('#182431', -85, -24, -67, -51, -43, -56, -52, -23)
    poly('#668589', -79, -27, -67, -48, -49, -51, -62, -43, -57, -38)
    rect(-42, -49, 21, 23, dark)
    rect(-17, -45, 26, 41, '#141820')
    rect(-15, -40, 22, 4, '#7c684c')
    rect(-57, -12, 19, 5, '#c9b694')
    rect(-50, -19, 5, 19, '#c9b694')
    stroke('#292d2c', 8, -31, -56, -29, -74)
    stroke('#161d24', 5, -129, -104, -29, -74, 79, -54)
    stroke('#3a4242', 4, -67, -19, -29, -74, 26, -96)
    oval(-29, -74, 8, 5, '#85806a')
    c.restore()
  }
  for (let i = 0; i < 150; i++)
    rect(rand() * 109 - 60, -rand() * 36, rand() * 6, rand() * 4, i % 3 ? '#19131c80' : '#9f4b3377')
}
function furniture(k: string) {
  if (k === 'soldier' || k === 'civil') {
    c.scale(0.94, 0.94)
    body(k === 'soldier' ? 3 : 1, 17)
    return
  }
  if (k === 'fountain') {
    oval(0, 0, 54, 26, '#55565a')
    oval(0, -6, 53, 25, '#ada697')
    oval(0, -6, 46, 21, '#31525d')
    oval(0, -8, 41, 16, '#557175')
    box(0, -4, 9, 9, 28, '#c6baa6', '#90867a', '#484e52')
    oval(0, -32, 22, 10, '#b1a897')
    oval(0, -34, 19, 8, '#374754')
    return
  }
  if (k === 'statue') {
    box(0, 0, 17, 17, 31, '#aaa390', '#686768', '#333943')
    box(0, -31, 19, 19, 4, '#c8b391', '#736b60', '#363b40')
    poly('#415551', -14, -36, 0, -91, 10, -83, 16, -39)
    oval(5, -92, 7, 10, '#799083')
    stroke('#70887d', 7, 0, -78, -18, -61, -26, -67)
    rect(-17, -24, 13, 8, '#b89957')
    return
  }
  if (k === 'casebag') {
    box(0, 0, 6, 11, 15, '#ae7446', '#744338', '#442a26')
    stroke(dark, 2, -5, -16, -5, -20, 1, -17, 1, -14)
    rect(-10, -15, 3, 13, '#d29047')
    return
  }
  if (k === 'container') {
    box(0, 0, 21, 57, 51, '#a96644', '#8c4434', '#462c32')
    plane(1, -78, -18, () => {
      for (let j = 4; j < 112; j += 6) rect(j, -50, 3, 48, '#60302c')
      rect(8, -38, 20, 12, '#d9bd89')
    })
    return
  }
  const tall = ['fridge', 'drugs', 'screen', 'armsrack', 'aisle'].includes(k)
  const h = tall ? (k === 'aisle' ? 24 : 42) : k === 'bench' ? 12 : 19
  const w = ['sofa', 'aisle', 'armsrack', 'drugs'].includes(k) ? 22 : k === 'fridge' ? 12 : 8,
    d = w === 22 ? 8 : k === 'bench' ? 28 : 16
  const metal = ['counter', 'kitchen', 'drugs', 'fridge', 'screen'].includes(k)
  box(
    0,
    0,
    w,
    d,
    h,
    metal ? '#aec2b7' : '#ac8257',
    metal ? '#638480' : '#81482e',
    metal ? '#41575b' : '#463539',
  )
  if (k === 'bench' || k === 'sofa') {
    box(w - 5, -h, 4, d, 14, '#835c3e', '#6a4a3a', '#3c3430')
    if (k === 'sofa') box(-4, -h, 12, d, 6, '#905354', '#67333b', '#562432')
  } else if (tall) {
    plane(w === 22 ? -1 : 1, w === 22 ? w + d : -w - d, -Math.abs(w - d) / 2, () => {
      const span = Math.max(w, d) * 2
      rect(2, -h + 2, span - 4, h - 4, '#162935')
      if (k === 'armsrack')
        for (let i = 4; i < 38; i += 8) stroke('#875838', 4, i, -5, i + 1, -19, i + 5, -35)
      else if (k === 'screen') {
        rect(6, -h + 7, span - 12, 15, '#4db9ab')
        stroke(cream, 1, 9, -25, 15, -26, 16, -34, 19, -24, 23, -25)
      } else
        for (let i = 0; i < Math.floor(h / 9); i++) {
          rect(1, -9 * i - 2, span - 2, 2, '#857967')
          for (let j = 4; j < span - 5; j += 5)
            if (rand() > 0.21) rect(j, -9 * i - 8, 4, 6, rand() < 0.5 ? cream : metal ? '#63b598' : '#c4653d')
        }
    })
  } else if (k === 'till') {
    box(0, -19, 7, 9, 7, '#bfb9aa', '#655752', dark)
    rect(-8, -27, 13, 5, '#8ed489')
  } else {
    oval(0, -20, 8, 4, '#3b4846')
    rect(-11, -24, 3, 6, cream)
  }
}
export function icon(c: CanvasRenderingContext2D, k: string) {
  const R = (x: number, y: number, w: number, h: number, a: string) => {
    c.fillStyle = a
    c.fillRect(x, y, w, h)
  }
  const D = '#101a24',
    W = '#fff1c7',
    O = '#ed9240'
  c.save()
  c.lineWidth = 1.3
  c.strokeStyle = D
  if (['bat', 'bar', 'axe', 'pistol', 'pumpgun', 'rifle'].includes(k)) {
    c.rotate(-0.53)
    const gun = ['pistol', 'pumpgun', 'rifle'].includes(k)
    R(-13, -3, 26, 6, D)
    R(-12, -2, 24, 2, gun ? '#b9c6c8' : k === 'bar' ? '#ec5939' : O)
    if (gun) {
      R(-9, 1, 5, 7, D)
      R(-9, 2, 3, 4, '#785243')
      R(7, -4, 5, 2, '#768a95')
      if (k === 'rifle') R(0, 0, 4, 7, '#627881')
      if (k === 'pumpgun') R(-2, 1, 11, 3, O)
    }
    if (k === 'axe') {
      R(6, -6, 6, 14, '#ce4837')
      R(5, 6, 9, 3, W)
    }
    if (k === 'bar') R(9, -6, 4, 6, W)
    if (k === 'bat') R(0, -3, 12, 6, '#daac66')
  } else if (k === 'serum' || k === 'water') {
    R(-5, -8, 10, 17, D)
    R(-4, -7, 8, 15, '#bfe6e0')
    R(-3, -4, 6, 11, k === 'water' ? '#3380c4' : '#22b096')
    R(-3, -11, 6, 4, k === 'water' ? '#5087b7' : '#ec6650')
    R(-3, -5, 1, 9, W)
    if (k === 'serum') {
      R(-3, 0, 6, 2, W)
      R(-1, -2, 2, 6, W)
    }
  } else if (k === 'rounds') {
    for (let i = -8; i <= 6; i += 6) {
      R(i, -5, 5, 13, D)
      R(i + 1, -7, 3, 13, O)
      R(i + 1, -4, 1, 10, W)
      R(i, 6, 5, 2, '#ffd26a')
    }
  } else if (k === 'food') {
    R(-7, -8, 14, 17, D)
    R(-6, -7, 12, 14, '#cf4232')
    R(-6, -7, 12, 3, W)
    R(-6, 5, 12, 2, W)
    R(-3, -2, 6, 5, O)
    R(-1, -3, 2, 2, '#6e9d52')
  } else if (k === 'letter') {
    R(-7, -9, 14, 18, W)
    for (let i = -5; i < 7; i += 3) R(-5, i, 9, 1, '#704a34')
  } else {
    R(-10, -7, 20, 15, D)
    R(-9, -6, 18, 12, k === 'kit' ? '#b73b2d' : k === 'chip' ? '#268263' : k === 'blackbox' ? O : '#485a5b')
    if (k === 'kit') {
      R(-2, -5, 4, 10, W)
      R(-5, -2, 10, 4, W)
    } else {
      R(-7, -10, 4, 4, '#ec5741')
      R(3, -10, 4, 4, '#93b4ba')
      R(-7, -3, 7, 2, W)
      R(-5, -5, 2, 6, W)
      R(3, -3, 5, 2, W)
    }
  }
  c.restore()
}

function roomFloor(k: string) {
  const accent = k === 'market' ? '#e07d43' : k === 'eczane' ? '#46c8ad' : '#eab749'
  flat(() => {
    rect(-65, -65, 130, 130, dark)
    for (let i = -4; i < 4; i++)
      for (let j = -4; j < 4; j++) rect(i * 16, j * 16, 15.5, 15.5, (i + j) % 2 ? '#817464' : '#aa9275')
    if (k === 'home' || k === 'bufe') {
      for (let j = -64; j < 64; j += 8) rect(-63, j, 126, 7, j % 3 ? '#775740' : '#956242')
    }
    if (['lab', 'clinic', 'eczane'].includes(k)) {
      rect(-64, -64, 128, 128, '#79adbda8')
      rect(-6, -60, 12, 120, '#ccf2d446')
    }
    rect(-19, 37, 38, 27, accent)
    for (let j = 0; j < 95; j++)
      rect(rand() * 117 - 59, rand() * 110 - 59, rand() * 6, rand() * 3, j % 3 ? '#20263172' : '#e4cc974a')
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
    if (s === 1) {
      c.font = 'bold 9px sans-serif'
      c.fillStyle = dark
      c.fillText(
        (
          {
            market: 'KASA',
            bufe: 'RADYO',
            clinic: 'ACİL',
            eczane: 'İLAÇ',
            home: '19',
            base: '07',
            lab: 'SOĞUK',
            police: '155',
          } as Record<string, string>
        )[k],
        71,
        -22,
      )
    }
    for (let i = 0; i < 45; i++) rect(rand() * 122, -rand() * 45, 4, 2, '#10152455')
    c.restore()
  }
}

export function artwork() {
  const art: Record<string, Texture> = {}
  let density = 0,
    x = 2,
    y = 2,
    row = 0,
    sheet: HTMLCanvasElement,
    source: CanvasSource
  function paint(k: string, w: number, h: number, foot: number, fn: () => void) {
    const d = k.includes('@') || /^arm[0-5]$/.test(k) ? 2 : 1
    if (d !== density) {
      density = d
      y = 3000
    }
    const cap = 2048 / d
    if (x + w >= cap) {
      y += row + 4
      x = 2
      row = 0
    }
    if (!sheet || y + h >= cap) {
      sheet = document.createElement('canvas')
      sheet.width = sheet.height = 2048
      c = sheet.getContext('2d')!
      c.scale(d, d)
      source = new CanvasSource({ resource: sheet, resolution: d })
      source.scaleMode = d > 1 ? 'linear' : 'nearest'
      x = y = 2
      row = 0
    }
    c.save()
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    c.translate(x + w / 2, y + foot)
    fn()
    c.restore()
    art[k] = new Texture({ source, frame: new Rectangle(x, y, w, h), defaultAnchor: { x: 0.5, y: foot / h } })
    x += w + 4
    row = Math.max(row, h)
  }
  for (let i = 0; i < 3; i++) paint('floor' + i, 644, 324, 162, floor)
  for (const k of ['market', 'bufe', 'eczane', 'apart', 'clinic', 'police', 'burnt'])
    paint(k, 320, 352, 270, () => building(k))
  for (const k of ['ruin', 'tent', 'petrol', 'border', 'border2']) paint(k, 340, 290, 190, () => special(k))
  for (const k of ['car', 'truck', 'ambulance', 'patrol', 'wreck', 'bus', 'flipped'])
    paint(k, 240, 198, 127, () => special(k))
  for (const k of [
    'tree',
    'pine',
    'deadTree',
    'sign',
    'signal',
    'wire',
    'cabinet',
    'bed',
    'sand',
    'pump',
    'pallet',
    'crater',
    'trail',
    'rubble',
    'puddle',
    'trash',
    'dry',
  ])
    paint(k, 148, 184, 140, () => special(k))
  paint('light', 192, 192, 96, () => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 96)
    g.addColorStop(0, '#ffffffe3')
    g.addColorStop(0.24, '#ffffff7a')
    g.addColorStop(0.63, '#ffffff2c')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(-96, -96, 192, 192)
  })
  paint('shade', 160, 58, 29, () => oval(0, 0, 78, 28, '#060d19'))
  paint('dot', 6, 6, 3, () => rect(-2, -2, 4, 4, '#ffffff'))
  paint('blast', 66, 66, 33, () => {
    poly('#ffac39', -6, 0, 2, -11, 4, -4, 19, -9, 14, -3, 32, 0, 10, 4, 14, 10, 3, 6, 1, 14)
    poly('#ffffdc', -6, 0, 5, -5, 4, -1, 22, 0, 6, 2, 4, 6)
  })
  for (let j = 0; j < 12; j++)
    for (const win of [true, false]) paint((win ? 'wisp' : 'flame') + j, 62, 70, 64, () => flame(j, win))
  for (let j = 0; j < 6; j++) paint('stain' + j, 40, 24, 12, spatter)
  paint('smoke', 96, 96, 48, () => {
    for (let j = 0; j < 24; j++) {
      const x = rand() * 46 - 23,
        y = rand() * 38 - 19
      const g = c.createRadialGradient(x, y, 0, x, y, 22)
      g.addColorStop(0, '#b3ada955')
      g.addColorStop(1, '#614f5100')
      c.fillStyle = g
      c.fillRect(x - 22, y - 22, 44, 44)
    }
  })
  paint('shadow', 160, 64, 32, () => {
    c.scale(1, 0.4)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 80)
    g.addColorStop(0, '#020613dd')
    g.addColorStop(0.62, '#09122199')
    g.addColorStop(1, '#0c192800')
    c.fillStyle = g
    c.fillRect(-80, -80, 160, 160)
  })
  for (const k of ['market', 'eczane', 'bufe', 'clinic', 'police', 'home', 'lab', 'base'])
    paint(k + 'Inside', 272, 200, 124, () => roomFloor(k))
  for (const k of ['outer', 'lawn', 'yard', 'plaza']) paint(k, 644, 324, 162, () => pavement(k))
  for (const k of ['cottage', 'villa', 'home', 'lab', 'base', 'depot', 'aparts', 'garage'])
    paint(k, 280, 310, 239, () => structure(k))
  for (const k of ['tank', 'heli']) paint(k, 312, 194, 135, () => landmark(k))
  for (const k of [
    'till',
    'aisle',
    'drugs',
    'screen',
    'armsrack',
    'counter',
    'fridge',
    'bench',
    'casebag',
    'sofa',
    'kitchen',
    'civil',
    'soldier',
    'statue',
    'container',
    'fountain',
  ])
    paint(k, k === 'container' ? 170 : 116, 150, 110, () => furniture(k))
  for (const k of [
    'battery',
    'serum',
    'food',
    'water',
    'kit',
    'chip',
    'letter',
    'blackbox',
    'rounds',
    'rifle',
    'pumpgun',
  ])
    paint('pick' + k, 54, 48, 36, () => {
      oval(0, -1, 14, 6, shadow)
      c.translate(0, -11)
      icon(c, k)
      stroke(cream, 1, 10, -11, 16, -11)
      stroke(cream, 1, 13, -14, 13, -8)
    })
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
    for (const x of [-23, -12, 14, 23]) rect(x, -20 - x * 0.28, 4, 19, '#432f29')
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
        for (let x = 2; x < 42; x += 5)
          if (rand() > 0.38) rect(x, -26 + j * 9, 4, 6, ['#ac6039', '#c6c4a7', '#609385'][j])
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
  for (let i = -1; i < 6; i++) for (let j = 0; j < 18; j++) paint(i + '@' + j, 76, 74, 60, () => body(i, j))
  for (let i = 0; i < 6; i++) paint('arm' + i, 84, 30, 15, () => weapon(i))
  paint('glint', 96, 40, 20, () => {
    for (let i = 0; i < 47; i++) {
      const x = Math.sin(33 * i) * 23 + ((i % 8) - 4),
        y = ((i * 13) % 26) - 13
      rect(x, y, 2 + (i % 13), 0.5 + (i % 2), i % 3 ? '#b4edff9a' : '#fff0aca1')
    }
  })
  return art
}
