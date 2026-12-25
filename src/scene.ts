import { Container, Sprite } from 'pixi.js'
import { artwork } from './art'
import { iso, props, spawn, free, move } from './world'

export class Scene {
  root = new Container()
  private actors = new Container()
  private art = artwork()
  private hero = new Sprite(this.art.hero0)
  private ring = new Sprite(this.art.ring)
  private player = spawn()
  private time = 0
  private facing = 1
  private people: Sprite[] = []
  private weeds: Sprite[] = []
  private solids: Sprite[] = []
  private ground: Sprite[] = []
  zoom = 1
  constructor() {
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        const s = new Sprite(this.art.floor)
        s.position.set((i - j) * 320, (i + j) * 160)
        this.ground.push(s)
        this.root.addChild(s)
      }
    this.root.addChild(this.actors)
    this.actors.sortableChildren = true
    for (const p of props) {
      const s = new Sprite(this.art[p.kind])
      const pos = iso(p)
      s.position.set(pos.x, pos.y)
      s.zIndex = s.y
      this.solids.push(s)
      this.actors.addChild(s)
    }
    this.actors.addChild(this.hero, this.ring)
  }
  load(count: number, objects: number) {
    const resize = (arr: Sprite[], n: number, k: string) => {
      while (arr.length > n) arr.pop()!.destroy()
      while (arr.length < n) {
        const s = new Sprite(this.art[k])
        arr.push(s)
        this.actors.addChild(s)
      }
    }
    resize(this.people, count, 'npc0')
    resize(this.weeds, objects, 'scrub')
    let seed = 84
    function r() {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    for (const s of this.weeds) {
      let x, y
      do {
        x = Math.floor(r() * 3 - 1) * 10 + (r() - 0.5) * 6
        y = Math.floor(r() * 3 - 1) * 10 + (r() > 0.5 ? 1 : -1) * (2.9 + r() * 0.37)
        if (r() > 0.5) [x, y] = [y, x]
      } while (!free(x, y))
      const pos = iso({ x, y })
      s.position.set(pos.x, pos.y)
      s.zIndex = s.y
    }
  }
  step(dt: number, x: number, y: number, run: boolean, w: number, h: number) {
    this.time += dt
    const p = this.player
    const prevX = p.x,
      prevY = p.y
    move(p, x, y, dt, run)
    const walking = p.x !== prevX || p.y !== prevY
    if (x) this.facing = Math.sign(x)
    const q = iso(p)
    const frame = walking ? (Math.sin(this.time * (run ? 23 : 15)) > 0 ? 1 : -1) : 0
    this.hero.texture = this.art['hero' + frame]
    this.hero.scale.x = this.facing * 1.18
    this.hero.scale.y = 1.18
    this.hero.position.set(q.x, q.y - Math.abs(frame) * 2)
    this.hero.zIndex = q.y + 0.2
    this.ring.position.set(q.x, q.y)
    this.ring.zIndex = q.y
    const scale = Math.min(1.68, Math.max(0.79, Math.min(w, h) / 478)) * this.zoom
    this.root.scale.set(scale)
    this.root.position.set(Math.round(w / 2 - q.x * scale), Math.round(h * 0.53 - q.y * scale))
    const half = w / scale / 2,
      top = (h / scale) * 0.53,
      bottom = (h / scale) * 0.47
    for (const s of this.ground)
      s.visible = Math.abs(s.x - q.x) < half + 324 && s.y > q.y - top - 164 && s.y < q.y + bottom + 164
    for (const s of this.solids) {
      s.visible = Math.abs(s.x - q.x) < half + 160 && s.y > q.y - top - 84 && s.y < q.y + bottom + 270
      if (s.visible) {
        const extent = s.width > 200 ? 134 : 44
        s.alpha =
          s.y > q.y && s.y - q.y < (s.height > 300 ? 185 : 88) && Math.abs(s.x - q.x) < extent ? 0.36 : 1
      }
    }
    for (const s of this.weeds)
      s.visible = Math.abs(s.x - q.x) < half + 16 && s.y > q.y - top - 8 && s.y < q.y + bottom + 22
    // Deterministic walkers on the two crossing roads, no AI or physics cost.
    let i = 0
    for (const s of this.people) {
      const horizontal = i % 2 === 0
      const lane = 5 + (((i * 13) % 7) - 3) * 0.22
      const t = ((this.time * (1 + ((i * 5) % 9) * 0.12) + i * 11.21) % 30) - 10
      const a = i % 4 < 2 ? t : 10 - t
      const b = i % 4 < 2 ? 1 : -1
      s.x = (horizontal ? a - lane : lane - a) * 32
      s.y = (a + lane) * 16
      s.zIndex = s.y
      s.visible = Math.abs(s.x - q.x) < half + 16 && s.y > q.y - top - 8 && s.y < q.y + bottom + 46
      if (s.visible) {
        s.scale.x = (horizontal ? 1 : -1) * b
        s.texture = Math.sin(this.time * 10 + i) > 0 ? this.art.npc1 : this.art['npc-1']
        s.alpha = Math.abs(s.x - q.x) < 26 && Math.abs(s.y - q.y) < 32 ? 0.32 : 1
      }
      i++
    }
  }
}
