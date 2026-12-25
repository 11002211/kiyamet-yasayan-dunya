export type Point = { x: number; y: number }
export type Prop = Point & { kind: string; w: number; h: number; gate?: number }
export const edge = 24
export const props: Prop[] = []
function add(kind: string, x: number, y: number, w = 0.4, h = w) {
  props.push({ kind, x, y, w, h })
}
export const rooms = [
  { x: -1, y: -1, kind: 'market', name: 'Market', item: 'Erzak' },
  { x: 9, y: -1, kind: 'eczane', name: 'Eczane', item: 'Serum' },
  { x: -1, y: 9, kind: 'bufe', name: 'Büfe', item: 'Telsiz pili' },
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
  add('desk', x - 1.36, y + 0.35, 0.5, 1.35)
}
// Streets run along the two projected world axes.
for (let i = -2; i <= 2; i++)
  for (let j = -2; j <= 2; j++) {
    const x = i * 10,
      y = j * 10
    const n = rooms.findIndex((r) => r.x === x - 1 && r.y === y - 1)
    const theme = (i * 7 + j * 3 + i * j + 40) % 5
    if (n >= 0) room(n)
    else if (theme === 0 || (i === 1 && j === 1)) {
      add('tree', x - 2, y - 1)
      add('tree', x + 0.4, y + 0.8)
      add('tree', x - 1.6, y + 0.6)
      add('barrier', x + 0.45, y - 1.8, 2.25, 0.58)
    } else add(['market', 'apart', 'bufe', 'apart', 'eczane'][theme], x - 1, y - 1, 4, 4)
    if (n < 0) {
      add('crate', x + 1.75, y + 0.45, 0.86)
      if (theme !== 1) add('bin', x - 0.55, y + 2.2, 1.5, 0.85)
    }
    if (theme !== 2) add('tree', x + 2.35, y - 2.4)
    if (theme !== 3) add('tree', x - 2.45, y + 2.4)
    if (theme !== 1) add('lamp', x + 2.9, y + 2.9, 0.28)
    if ((i + j) % 3 === 0) add('car', x + 4, y - 1.6, 1.5, 3.1)
    else if (n < 0 && theme !== 0) add('barrier', x - 1, y + 3.75, 2.25, 0.58)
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
      if (p.gate !== undefined && doors.mask & (1 << p.gate)) continue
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
        if (p === ignore || (p.gate !== undefined && doors.mask & (1 << p.gate))) continue
        if (Math.abs(p.x - x) <= p.w / 2 && Math.abs(p.y - y) <= p.h / 2) return false
      }
  }
  return true
}
export function slide(p: Point, dx: number, dy: number) {
  if (free(p.x + dx, p.y)) p.x += dx
  if (free(p.x, p.y + dy)) p.y += dy
}
