import { CanvasSource, Texture } from 'pixi.js'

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
    rect(-161, -161, 322, 322, '#47525c')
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
    for (let i = 0; i < 42; i++) {
      const x = rand() * 290 - 145,
        y = rand() * 290 - 145
      rect(x, y, 2 + rand() * 3, 2, rand() > 0.5 ? '#bda580' : '#273542')
    }
  })
}
function building(kind: string) {
  const high = kind === 'apart',
    h = high ? 147 : 95
  const shop = kind === 'market',
    med = kind === 'eczane'
  const accent = med ? '#26837b' : shop ? '#ba4b31' : high ? '#416272' : '#b37c36'
  const name = med ? 'ECZANE' : shop ? 'MARKET' : high ? 'NO. 17' : 'BÜFE'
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
  if (k === 'tree') {
    rect(-5, -46, 10, 49, '#392f2c')
    rect(-5, -46, 4, 47, '#8d6345')
    for (let j = 0; j < 3; j++) {
      const r = 38 - j * 7,
        y = -28 - j * 25
      poly('#142f34', -r, y, 0, y - 53, r, y, 6, y + 13)
      poly('#285049', -r, y, 0, y - 53, 5, y + 9)
      poly('#49705a', -r, y, 0, y - 53, -12, y - 5, -17, y - 12)
      for (let i = 0; i < 24; i++) rect(-r * 0.7 + rand() * r, y - 18 + rand() * 23, 4, 3, '#9d9c553d')
    }
  } else if (k === 'lamp') {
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
  } else if (car) {
    for (const x of [-11, 52]) {
      oval(x, 24 - x / 2, 10, 11, dark)
      oval(x, 24 - x / 2, 5, 6, '#625c52')
    }
    box(0, 0, 50, 24, 20, '#bd654a', '#974230', '#6c372e')
    box(4, -19, 27, 21, 15, '#c66b4c', '#233b49', '#182c37')
    plane(1, -44, -16, () => {
      rect(0, -15, 42, 2, '#b36b4c')
      rect(3, -12, 34, 2, '#507175')
    })
    plane(-1, 52, -22, () => {
      rect(0, -17, 40, 2, '#748488')
      rect(17, -16, 4, 12, '#894032')
    })
    plane(1, -74, 13, () => {
      rect(1, -9, 46, 5, '#483938')
      rect(3, -14, 10, 5, cream)
      rect(35, -14, 10, 5, cream)
      rect(0, -3, 48, 4, '#9c9b88')
    })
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
function person(hero: boolean, frame: number) {
  oval(0, 0, 14, 5, '#08101ca8')
  const a = hero ? '#ff9433' : '#77908b',
    b = hero ? '#ae441e' : '#3b5359'
  for (const side of [-1, 1]) {
    const x = side * 5 - 3,
      d = side * frame
    rect(x, -16 + d, 6, 14, dark)
    rect(x, -6 + d, 7, 6, '#141c27')
    rect(x + 1, -4 + d, 5, 2, '#687075')
    rect(x - 2, -27 - d, 9, 13, b)
    rect(x - 2, -27 - d, 8, 9, a)
    rect(x - 2, -16 - d, 7, 5, dark)
  }
  rect(-8, -31, 16, 19, dark)
  rect(-7, -29, 14, 13, b)
  rect(-6, -28, 12, 10, a)
  rect(-4, -23, 10, 9, '#41433b')
  rect(-3, -22, 8, 4, '#766346')
  rect(-8, -40, 16, 14, dark)
  rect(-6, -42, 12, 3, dark)
  rect(-7, -39, 14, 9, b)
  rect(-5, -41, 10, 4, a)
  rect(-6, -38, 12, 5, a)
  rect(-4, -35, 11, 7, '#202733')
  rect(1, -34, 6, 3, '#d5a577')
  rect(-5, -29, 11, 3, dark)
}
function infected(f: number) {
  oval(0, 0, 15, 5, shadow)
  for (const s of [-1, 1]) {
    rect(-4 + s * 5, -17, 7, 14 + f * s, '#373941')
    rect(-4 + s * 5, -5 + f * s, 9, 5, '#251f28')
  }
  poly(dark, -10, -17, -7, -34, 5, -34, 11, -16)
  poly('#734447', -9, -17, -7, -32, 4, -32, 9, -14, 2, -17, -3, -14)
  rect(-5, -32, 7, 13, '#49343a')
  rect(-8, -29, 6, 4, '#a05543')
  rect(0, -41, 16, 14, dark)
  rect(1, -39, 13, 11, '#8f9e70')
  rect(4, -37, 10, 7, '#b2b885')
  rect(9, -31, 7, 5, '#582c2c')
  rect(6, -35, 10, 3, '#412526')
  rect(8, -35, 3, 2, '#ffdd68')
  rect(14, -35, 2, 2, '#ffb436')
  for (const s of [-1, 1]) {
    const y = -26 + s * 4 + f
    rect(-6, y, 15, 5, '#87433c')
    rect(7, y, 13, 4, '#809265')
    rect(18, y - 2, 6, 5, '#acb780')
  }
}
function roomFloor(k: string) {
  const accent = k === 'market' ? '#e07d43' : k === 'eczane' ? '#46c8ad' : '#eab749'
  flat(() => {
    rect(-65, -65, 130, 130, dark)
    for (let i = -4; i < 4; i++)
      for (let j = -4; j < 4; j++) rect(i * 16, j * 16, 15.5, 15.5, (i + j) % 2 ? '#817464' : '#aa9275')
    rect(-19, 37, 38, 27, accent)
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
  function paint(k: string, w: number, h: number, foot: number, fn: () => void) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    c = canvas.getContext('2d')!
    c.translate(w / 2, foot)
    fn()
    const t = new Texture({
      source: new CanvasSource({ resource: canvas }),
      defaultAnchor: { x: 0.5, y: foot / h },
    })
    t.source.scaleMode = 'nearest'
    art[k] = t
  }
  for (const f of [-1, 0, 1]) {
    paint('z' + f, 58, 60, 49, () => infected(3 * f))
    for (const action of ['club', 'gun', 'bat'])
      paint(action + f, 92, 74, 62, () => {
        person(true, 3 * f)
        rect(-10, -31, 5, 17, '#383a32')
        rect(-10, -30, 4, 5, '#b59a60')
        rect(-5, -40, 9, 2, '#ffcf79')
        rect(-3, -27, 3, 7, '#fcbe53')
        rect(-7, -19, 14, 3, '#3b312b')
        rect(1, -19, 4, 3, '#c0ac81')
        c.save()
        c.translate(7, -21 + f)
        if (action === 'gun') {
          rect(0, -5, 13, 6, '#ec832d')
          rect(10, -5, 6, 6, '#322d29')
          rect(13, -9, 14, 6, dark)
          rect(13, -9, 13, 2, '#acb2ad')
          poly('#ffb434', 27, -9, 39, -15, 35, -8, 44, -6, 34, -4, 39, 2, 27, -4)
        } else {
          c.rotate(action === 'bat' ? 1.4 : 0.32)
          rect(0, -26, 6, 30, '#473026')
          rect(1, -25, 4, 21, '#bd8750')
          rect(1, -24, 2, 19, '#ffcf8d')
          rect(0, -16, 6, 3, '#978076')
          rect(-2, -3, 9, 6, dark)
        }
        c.restore()
      })
  }
  for (const k of ['market', 'eczane', 'bufe']) paint(k + 'Inside', 272, 200, 124, () => roomFloor(k))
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
  paint('desk', 150, 100, 62, () => box(0, 0, 21, 8, 19, '#c09663', '#945941', '#6e4232'))
  paint('shelf', 150, 100, 62, () => box(0, 0, 7, 23, 24, '#b3a483', '#826550', '#554536'))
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
  paint('forest', 648, 328, 164, () => {
    flat(() => {
      rect(-161, -161, 322, 322, '#253b39')
      for (let i = 0; i < 260; i++)
        rect(rand() * 320 - 160, rand() * 320 - 160, 4 + rand() * 9, 7, '#47604866')
    })
    for (let j = -6; j < 7; j++)
      for (let i = -6; i < 7; i++) {
        if (Math.abs(i) + Math.abs(j) > 6) continue
        c.save()
        c.translate(i * 44 + rand() * 16, j * 19 + rand() * 7)
        c.scale(0.5, 0.5)
        prop('tree')
        c.restore()
      }
  })
  paint('floor', 644, 324, 162, floor)
  for (const k of ['market', 'bufe', 'eczane', 'apart']) paint(k, 320, 352, 270, () => building(k))
  for (const k of ['crate', 'car', 'lamp', 'tree', 'bin', 'barrier'])
    paint(k, 164, 186, 126, () => prop(k))
  for (const hero of [true, false])
    for (const f of [-1, 0, 1]) paint((hero ? 'hero' : 'npc') + f, 36, 54, 46, () => person(hero, 3 * f))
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
