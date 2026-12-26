export type Point = { x: number; y: number }
export type Prop = Point & { kind: string; w: number; h: number; gate?: number }
export const edge = 44
export const props: Prop[] = []
function add(kind: string, x: number, y: number, w = 0.4, h = w) {
  props.push({ kind, x, y, w, h })
}
export const rooms = [
  { x: -1, y: -1, kind: 'market', name: 'Market', item: 'Erzak' },
  { x: 9, y: -1, kind: 'eczane', name: 'Eczane', item: 'Serum' },
  { x: -1, y: 9, kind: 'bufe', name: 'Büfe', item: 'Telsiz pili' },
  { x: 19, y: -11, kind: 'clinic', name: 'Acil servis', item: 'Travma kiti' },
  { x: -21, y: 9, kind: 'police', name: 'Polis noktası', item: 'Pompalı' },
  { x: 19, y: 19, kind: 'home', name: 'Dağ evi', item: 'Günlük' },
  { x: 29, y: -21, kind: 'lab', name: 'İlaç deposu', item: 'İlaç' },
  { x: -21, y: -31, kind: 'base', name: 'Komuta', item: 'Telsiz kartı' },
]
export const inside = (p: Point, r: Point) => Math.abs(p.x - r.x) < 2 && Math.abs(p.y - r.y) < 2
export const portals = rooms.flatMap((r) => [
  { x: r.x, y: r.y + 2 },
  { x: r.x + 2, y: r.y },
])
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const exit = { x: -15, y: -15 }
export const doors = { mask: 0 }
function room(n: number) {
  const { x, y } = rooms[n]
  add('wall', x - 2, y, 0.16, 4)
  add('wall', x, y - 2, 4, 0.16)
  for (const side of [-1, 1]) {
    add('wall', x + side * 1.35, y + 2, 1.3, 0.16)
    add('wall', x + 2, y + side * 1.35, 0.16, 1.3)
  }
  add('door', x, y + 2, 1.4, 0.16)
  props[props.length - 1].gate = n * 2
  add('window', x + 2, y, 0.16, 1.4)
  props[props.length - 1].gate = n * 2 + 1
  const layouts: [string, number, number, number, number][][] = [
    [
      ['shelf', -0.94, -1.5, 1.52, 0.42],
      ['aisle', -1.18, 0.02, 0.49, 1.63],
      ['aisle', 1.27, -1.1, 0.45, 0.97],
      ['till', 1.25, 1.28, 0.94, 0.6],
    ],
    [
      ['drugs', -1.53, -0.87, 0.53, 1.55],
      ['counter', -0.96, 0.68, 1.2, 0.49],
      ['cabinet', 1.44, -1.41, 0.61, 0.59],
      ['drugs', -0.3, -1.55, 1.12, 0.38],
    ],
    [
      ['fridge', -1.32, 1.1, 0.7, 0.75],
      ['till', -1.22, -0.1, 0.72, 1.38],
      ['shelf', 0.12, -1.55, 2.25, 0.44],
      ['casebag', 1.39, 1.4, 0.55, 0.55],
    ],
    [
      ['bed', -0.94, 0.92, 1.51, 0.62],
      ['drugs', -1.45, -0.9, 0.53, 1.42],
      ['screen', 0.9, -1.53, 1.54, 0.35],
    ],
    [
      ['cabinet', -1.4, -1.4, 0.64, 0.64],
      ['armsrack', -1.43, 0.25, 0.61, 1.7],
      ['desk', 1.4, 1, 0.55, 1.28],
    ],
    [
      ['bed', -0.94, -1.3, 1.45, 0.72],
      ['kitchen', 1.33, -1.31, 0.83, 0.77],
      ['sofa', -1.31, 0.58, 0.65, 1.5],
      ['cabinet', 1.3, 1.3, 0.6, 0.63],
    ],
    [
      ['drugs', -1.49, 0.44, 0.52, 1.78],
      ['fridge', -1.24, -1.2, 0.76, 0.81],
      ['counter', 1.11, 1.27, 1.08, 0.44],
    ],
    [
      ['armsrack', -1.4, -0.52, 0.51, 1.88],
      ['screen', -0.1, -1.5, 1.47, 0.42],
      ['till', 1.27, 1.05, 0.88, 0.67],
    ],
  ]
  for (const [k, a, b, w, h] of layouts[n]) add(k, x + a, y + b, w, h)
}
// The southern fuel convoy and eastern triage lane meet at the initial crossing.
export const sites = [
  { x: 5, y: 5, name: 'Son Mahalle' },
  { x: -11, y: 9, name: 'Akaryakıt istasyonu' },
  { x: 19, y: -11, name: 'Acil servis' },
  { x: -21, y: 9, name: 'Polis noktası' },
  { x: -15, y: -15, name: 'Tahliye hattı' },
  { x: 9, y: 19, name: 'Çadır kent' },
  { x: 29, y: 19, name: 'Kül sokak' },
  { x: -29, y: -22, name: 'Kışla' },
]
export const fires: (Point & { source?: string })[] = []
export const marks: { x: number; y: number; kind: string }[] = []
const mark = (kind: string, x: number, y: number) => marks.push({ kind, x, y })
// Outer districts use large continuous surfaces instead of duplicated intersections.
export function district(i: number, j: number) {
  if (Math.max(Math.abs(i), Math.abs(j)) > 4) return 'outer'
  if (j === -4 || i === -4 || (j < 0 && i === -3)) return 'yard'
  if (i === 4 || j === 4 || (i === -2 && j === 2)) return 'lawn'
  if ((i === 2 && j === 1) || (i === 1 && j === 1) || (i === -1 && j === -2)) return 'plaza'
  return 'floor' + Math.abs((i * 7 + j * 5) % 3)
}
for (let i = -4; i <= 4; i++)
  for (let j = -4; j <= 4; j++) {
    const x = i * 10,
      y = j * 10,
      t = (i * 13 + j * 7 + i * j + 100) % 8,
      n = rooms.findIndex((r) => r.x === x - 1 && r.y === y - 1)
    const zone = district(i, j)
    if (Math.max(Math.abs(i), Math.abs(j)) === 4) {
      if (zone === 'yard') {
        if (j === -4 && i === -2) {
          add('heli', x, y, 2.4, 5.4)
          mark('crater', x, y + 1.3)
          mark('soldier', x + 2, y + 1)
          add('casebag', x - 2, y + 1, 0.65)
          add('crate', x + 2.4, y + 2, 0.73)
          add('wire', x - 3, y - 2)
        } else if (i === -4 && j === 0) {
          add('tank', x, y, 2.8, 4.4)
          add('sand', x - 1, y + 3, 2.4, 0.6)
          mark('soldier', x - 2, y)
          add('crate', x + 2, y + 1, 0.75)
        } else if ((i + j) % 3 === 0) {
          add('depot', x, y, 4, 4)
          add('truck', x + 3, y, 1.6, 3.6)
          add('pallet', x - 2.9, y + 3.15, 1.5, 0.5)
        } else {
          add('container', x - 1, y + 1, 3.6, 1.35)
          if (t % 2) add('sand', x + 2, y - 2, 2.4, 0.6)
          mark('rubble', x + 2, y + 2)
        }
      } else {
        if (!(i === 4 && j === 2))
          for (let k = 0; k < 3; k++)
            add(k === 1 ? 'pine' : 'tree', x - 2 + k * 1.95, y + Math.cos(t + k) * 2)
        if ((i + j) % 2 === 0) {
          add('bench', x, y + 3, 1.85, 0.55)
          mark('dry', x, y + 2)
          mark('civil', x + 1.4, y + 3)
        }
        if (i === 4 && j === 2) {
          add('tent', x, y - 1, 3.6, 3.6)
          add('crate', x + 2.8, y + 1, 0.75)
        }
      }
      if (Math.abs(i) === 4) add('border', x + Math.sign(i) * 4.12, y, 0.3, 9.96)
      if (Math.abs(j) === 4) add('border2', x, y + Math.sign(j) * 4.12, 9.96, 0.3)
      continue
    }
    if (zone === 'plaza' || zone === 'lawn') {
      if (i === 1) {
        add('statue', x + 0.55, y + 0.57, 1.14)
        mark('rubble', x - 1, y - 2)
        add('bench', x + 1, y - 2.8, 1.85, 0.5)
      } else if (i === 2) {
        add('fountain', x, y, 2.35, 2.35)
        add('casebag', x - 2, y + 0.75, 0.6)
        mark('civil', x - 1, y - 1.8)
        add('lamp', x - 2, y - 3, 0.25)
      } else {
        add('tree', x - 2, y - 2)
        add('bench', x, y - 2, 1.85, 0.55)
        add('tree', x + 2, y - 1.5)
        mark('puddle', x + 2, y)
      }
      continue
    }
    const camp = (i === 1 && j === 2) || (i === -3 && j === -2),
      hospital = n === 3,
      fuel = i === -1 && j === 1
    const kind = camp
      ? 'tent'
      : fuel
        ? 'petrol'
        : zone === 'yard'
          ? 'depot'
          : i === -1 && j === 0
            ? 'burnt'
            : ['ruin', 'burnt', 'pine', 'apart', 'garage', 'cottage', 'aparts', 'villa'][t]
    if (n >= 0) room(n)
    else {
      if (kind === 'pine') {
        add('pine', x - 2, y - 1)
        add('bench', x + 0.5, y + 0.6, 1.85, 0.55)
        add('tree', x - 1, y + 1)
      } else add(kind, x - 1, y - 1, 4, 4)
      if (kind === 'burnt') fires.push({ x: x - 1, y: y - 1, source: 'window' })
      if (camp) {
        add('bed', x - 1, y + 2, 1.6, 0.72)
        add('sand', x + 1.8, y - 1.7, 0.68, 2)
        mark('soldier', x - 2, y + 2.8)
      }
      if (fuel) {
        add('pump', x - 2, y + 2, 0.7)
        add('pump', x, y + 2, 0.7)
      }
      if (camp || fuel || t === 0 || t === 2) add('crate', x + 1.85, y + 0.42, 0.86)
      if (!camp && !fuel && t === 7) add('bin', x - 0.55, y + 2.2, 1.5, 0.85)
    }
    if (!camp && t % 2 === 0) add(t === 4 ? 'deadTree' : 'tree', x + 2.35, y - 2.4)
    if ((t === 5 || n === 1) && !camp && !fuel) add('pine', x - 2.45, y + 2.42)
    if (t % 3 === 1 || n === 0) add(n === 0 ? 'lamp' : t === 4 ? 'wire' : 'signal', x + 2.9, y + 2.9, 0.28)
    if (n === 4 || camp || (i === -2 && j === -1)) {
      add('sand', x - 1, y + 3.75, 2.4, 0.6)
      add('sign', x + 0.65, y + 3.8, 0.3)
      add(n === 4 ? 'patrol' : 'truck', x + 4, y, 1.6, 3.6)
    } else if (hospital || n === 1) {
      add('ambulance', x + 3.98, y + 0.25, 1.6, 3.7)
      add('bed', x - 1.7, y + 3.1, 1.4, 0.65)
      mark('trail', x + 0.1, y + 3.4)
    } else if (n === 0 || fuel || t === 2) {
      add('wreck', x + 3.9, y - 1, 1.5, 3)
      fires.push({ x: x + 3.9, y: y - 1, source: 'engine' })
      mark('crater', x + 4, y)
    } else if (t === 3 && n !== 2) add('car', x + 3.75, y, 1.55, 3.1)
    else if (t === 7) add('flipped', x + 3.8, y, 1.55, 3.1)
    else if (t === 0 && i !== 0) add('barrier', x - 1, y + 3.75, 2.25, 0.58)
    if (t % 2) mark('puddle', x - 3.8, y - 2.4)
    mark(t % 3 ? 'rubble' : 'trash', x + 1.24, y + 2.12)
    if (t % 3 === 0) mark('civil', x - 2.9, y + 0.74)
    mark('dry', x + 0.8, y - 3.2)
  }
add('flipped', 1.2, 5.9, 1.6, 3.1)
add('wire', 2.6, 7.1, 0.36)
add('sign', 7, 3.28, 0.3)
add('bus', 4.35, 11.65, 1.55, 5.5)
add('pallet', 8.6, 6.4, 1.5, 0.52)
add('pallet', 3.35, 1.83, 1.45, 0.46)
add('pallet', -9, 13, 1.45, 0.46)
mark('crater', 2.7, 5.5)
mark('trail', 4.55, 5.85)
mark('rubble', 3, 6)
mark('puddle', 6, 4)
mark('trash', 6.45, 2.7)
fires.push({ x: 1.2, y: 5.9, source: 'flip' })
export const woods = props.filter((p) =>
  ['pallet', 'desk', 'shelf', 'cabinet', 'bed', 'aisle', 'till', 'bench', 'counter', 'sofa'].includes(p.kind),
)
export const broken = new Set<Prop>()
export const damage = new Map<Prop, number>()
export function solid(p: Prop) {
  return !broken.has(p) && !(p.gate !== undefined && doors.mask & (1 << p.gate))
}
export const spawn = () => ({ x: 5, y: 5 })
export const iso = ({ x, y }: Point) => ({ x: (x - y) * 32, y: (x + y) * 16 })
const radius = 0.29
const grid = new Map<number, Prop[]>()
const key = (x: number, y: number) => Math.floor(x) * 100 + Math.floor(y)
for (const p of props) {
  for (let i = Math.floor(p.x - p.w / 2 - radius); i <= p.x + p.w / 2 + radius; i++)
    for (let j = Math.floor(p.y - p.h / 2 - radius); j <= p.y + p.h / 2 + radius; j++) {
      const k = key(i, j)
      if (!grid.has(k)) grid.set(k, [])
      grid.get(k)!.push(p)
    }
}
export function free(x: number, y: number) {
  if (Math.max(Math.abs(x), Math.abs(y)) > edge - radius) return false
  const cells = grid.get(key(x, y))
  if (cells)
    for (const p of cells) {
      if (!solid(p)) continue
      const dx = Math.max(0, Math.abs(x - p.x) - p.w / 2),
        dy = Math.max(0, Math.abs(y - p.y) - p.h / 2)
      if (dx * dx + dy * dy < radius * radius) return false
    }
  return true
}
export function move(p: Point, sx: number, sy: number, seconds: number, run: boolean) {
  const ax = sy + sx * 0.5,
    ay = sy - sx * 0.5
  const len = Math.hypot(ax, ay)
  if (!len) return
  const dist = (run ? 5.9 : 3.35) * Math.min(seconds, 0.1) * Math.min(1, Math.hypot(sx, sy))
  const steps = Math.ceil(dist / 0.12) || 1
  const dx = (dist * ax) / len / steps,
    dy = (dist * ay) / len / steps
  for (let i = 0; i < steps; i++) {
    if (free(p.x + dx, p.y)) p.x += dx
    if (free(p.x, p.y + dy)) p.y += dy
  }
}

// Reuse the collision grid for line tests. Narrower rays than walking bodies.
export function sight(a: Point, b: Point, ignore?: Prop) {
  const steps = Math.ceil(distance(a, b) * 9)
  for (let i = 1; i < steps; i++) {
    const x = a.x + ((b.x - a.x) * i) / steps,
      y = a.y + ((b.y - a.y) * i) / steps
    const cells = grid.get(key(x, y))
    if (cells)
      for (const p of cells) {
        if (p === ignore || !solid(p)) continue
        if (Math.abs(p.x - x) <= p.w / 2 && Math.abs(p.y - y) <= p.h / 2) return false
      }
  }
  return true
}
export function slide(p: Point, dx: number, dy: number) {
  if (free(p.x + dx, p.y)) p.x += dx
  if (free(p.x, p.y + dy)) p.y += dy
}

export function ray(a: Point, angle: number, range: number) {
  const vx = Math.cos(angle),
    vy = Math.sin(angle)
  for (let d = 0.06; d <= range; d += 0.09) {
    const x = a.x + vx * d,
      y = a.y + vy * d,
      cells = grid.get(key(x, y))
    if (cells)
      for (const p of cells)
        if (solid(p) && Math.abs(x - p.x) <= p.w / 2 && Math.abs(y - p.y) <= p.h / 2) return { p, x, y }
  }
}
