export type Point = { x: number; y: number }
export type Prop = Point & { kind: string; w: number; h: number }
export const edge = 24
export const props: Prop[] = []
function add(kind: string, x: number, y: number, w = 0.4, h = w) {
  props.push({ kind, x, y, w, h })
}
// Streets run along the two projected world axes.
for (let i = -2; i <= 2; i++)
  for (let j = -2; j <= 2; j++) {
    const x = i * 10,
      y = j * 10
    const theme = (i + 3 * j + 20) % 4
    add(['market', 'eczane', 'bufe', 'apart'][theme], x - 1, y - 1, 4, 4)
    add('tree', x + 2.15, y - 2)
    add('tree', x - 2.25, y + 2.1)
    add('lamp', x + 2.9, y + 2.9, 0.28)
    add('crate', x + 1.75, y + 0.45, 0.86)
    add('bin', x - 0.55, y + 2.2, 1.5, 0.85)
    if ((i + j) % 2 === 0) add('car', x + 4, y - 1.6, 1.5, 3.1)
    else add('barrier', x - 1, y + 3.75, 2.25, 0.58)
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
