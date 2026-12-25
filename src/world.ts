export type Point = { x: number; y: number }
export type Prop = Point & { kind: string; w: number; h: number; gate?: number }
export const edge = 34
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
  add('shelf', x - 0.95, y - 1.38, 1.42, 0.46)
  if (n === 3) add('bed', x - .97, y + .93, 1.52, .65)
  else if (n === 1 || n === 4) add('cabinet', x + 1.45, y - 1.36, .57, .64)
  else add('desk', x - 1.36, y + .35, .5, 1.35)
}
// The southern fuel convoy and eastern triage lane meet at the initial crossing.
export const sites = [
  { x: 5, y: 5, name: 'Son Mahalle' }, { x: -11, y: 9, name: 'Akaryakıt istasyonu' },
  { x: 19, y: -11, name: 'Acil servis' }, { x: -21, y: 9, name: 'Polis noktası' },
  { x: -15, y: -15, name: 'Tahliye hattı' }, { x: 9, y: 19, name: 'Çadır kent' },
  { x: 29, y: 19, name: 'Kül sokak' }, { x: -29, y: -22, name: 'Kışla' },
]
export const fires: Point[] = []
export const marks: { x: number, y: number, kind: string }[] = []
const mark = (kind: string, x: number, y: number) => marks.push({ kind, x, y })
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
  const x = i * 10, y = j * 10, n = rooms.findIndex(r => r.x === x - 1 && r.y === y - 1)
  const t = (i * 13 + j * 7 + i * j + 100) % 8
  const camp = i === 1 && j === 2 || i === -3 && j === -2
  const hospital = i === 2 && j === -1
  const fuel = i === -1 && j === 1
  const kind = camp ? 'tent' : fuel ? 'petrol' : i === 1 && j === 1 ? 'ruin' : ['ruin', 'burnt', 'pine', 'apart', 'ruin', 'bufe', 'apart', 'burnt'][t]
  if (n >= 0) room(n)
  else {
    if (kind === 'pine') {
      add('pine', x - 2, y - 1); add('tree', x + .5, y + .6); add('deadTree', x - 2, y + 1)
    } else add(kind, x - 1, y - 1, 4, 4)
    if (kind === 'burnt' && t === 1) fires.push({ x: x - .7, y: y + .5 })
    if (camp) { add('bed', x - 1, y + 2, 1.6, .72); add('sand', x + 1.8, y - 1.7, .68, 2) }
    if (fuel) { add('pump', x - 2, y + 2, .7); add('pump', x, y + 2, .7) }
    add('crate', x + 1.85, y + .42, .86)
    if (!camp && !fuel && t % 2) add('bin', x - .55, y + 2.2, 1.5, .85)
  }
  if (!camp) add(['deadTree', 'pine', 'tree', 'tree'][t % 4], x + 2.35, y - 2.4)
  if (!camp && !fuel && !hospital && n !== 4) add(['tree', 'pine', 'deadTree'][t % 3], x - 2.45, y + 2.42)
  if (t !== 1) add(t === 4 ? 'wire' : t === 6 ? 'signal' : 'lamp', x + 2.9, y + 2.9, .28)
  if (n === 4 || camp || i === -2 && j === -1) {
    add('sand', x - 1, y + 3.75, 2.4, .6); add('sign', x + .65, y + 3.8, .3)
    add(n === 4 ? 'patrol' : 'truck', x + 4, y, 1.6, 3.6)
  } else if (hospital || n === 1) {
    add('ambulance', x + 3.98, y + .25, 1.6, 3.7)
    add('bed', x - .9, y + 3.1, 1.6, .72)
    mark('trail', x + .1, y + 3.4)
  } else if (n === 0 || fuel || t === 2) {
    add('wreck', x + 3.9, y - 1, 1.5, 3)
    fires.push({ x: x + 3.9, y: y - .1 })
    mark('crater', x + 4, y)
  } else if (i === 3) add('barrier', x - 1, y + 3.75, 2.25, .58)
  else if (t % 3 === 0) add(t ? 'flipped' : 'bus', x + 4, y - .8, 1.6, t ? 3 : 5.7)
  else if (t % 3 === 1) add('car', x + 4, y - .6, 1.5, 3.1)
  else add('barrier', x - .9, y + 3.75, 2.25, .58)
  mark(t % 2 ? 'puddle' : 'crater', x - 3.8, y - 2.4)
  mark(t % 3 ? 'rubble' : 'trash', x + 1.24, y + 2.12)
  mark(t % 2 ? 'trash' : 'trail', x - 2.9, y + .74)
  mark('dry', x + .8, y - 3.2)
  if (Math.abs(i) === 3 || Math.abs(j) === 3) {
    if (Math.abs(i) === 3) add('border', x + Math.sign(i) * 4.5, y, .3, 9.96)
    if (Math.abs(j) === 3) add('border2', x, y + Math.sign(j) * 4.5, 9.96, .3)
  }
}
add('flipped', 1.2, 5.9, 1.6, 3.1)
add('wire', 2.6, 7.1, .36)
add('sign', 6.32, 3.46, .3)
add('bus', 5.96, 10.6, 1.55, 5.5)
add('pallet', 8.6, 6.4, 1.5, .52)
add('pallet', 3.35, 1.83, 1.45, .46)
add('pallet', -9, 13, 1.45, .46)
mark('crater', 2.7, 5.5); mark('trail', 4.55, 5.85); mark('rubble', 3, 6)
mark('puddle', 6, 4); mark('trash', 6.45, 2.7)
fires.push({ x: 1.35, y: 5.45 })
export const woods = props.filter(p => ['pallet', 'desk', 'shelf', 'cabinet', 'bed'].includes(p.kind))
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
  const vx = Math.cos(angle), vy = Math.sin(angle)
  for (let d = .06; d <= range; d += .09) {
    const x = a.x + vx * d, y = a.y + vy * d, cells = grid.get(key(x, y))
    if (cells) for (const p of cells) if (solid(p) && Math.abs(x - p.x) <= p.w / 2 && Math.abs(y - p.y) <= p.h / 2) return { p, x, y }
  }
}
