import { Point, free, doors, broken } from './world'

// One shared 0.5 m flood per target cell, independent of horde size.
const side = 179,
  size = side * side
const cell = (p: Point) => Math.round(p.x * 2) + 89 + (Math.round(p.y * 2) + 89) * side
const px = (i: number) => ((i % side) - 89) / 2
const py = (i: number) => (Math.floor(i / side) - 89) / 2
export class Streets {
  private next = new Int16Array(size)
  private queue = new Int16Array(size)
  private open = new Uint8Array(size)
  private last = -1
  private mask = -1
  rebuild(goal: Point) {
    const start = cell(goal)
    if (this.mask === doors.mask + broken.size * 65536 && start === this.last) return
    if (this.mask !== doors.mask + broken.size * 65536) {
      for (let i = 0; i < size; i++) this.open[i] = +free(px(i), py(i))
      this.mask = doors.mask + broken.size * 65536
    }
    this.last = start
    this.next.fill(-1)
    this.queue[0] = start
    this.next[start] = start
    let count = 1
    const dirs = [1, -1, side, -side]
    for (let i = 0; i < count; i++) {
      const a = this.queue[i]
      for (const d of dirs) {
        const b = a + d
        if (this.open[b] && this.next[b] < 0) {
          this.next[b] = a
          this.queue[count++] = b
        }
      }
    }
  }
  steer(p: Point, goal: Point) {
    const i = cell(p),
      n = this.next[i]
    return n === i || n < 0 ? goal : { x: px(n), y: py(n) }
  }
}
