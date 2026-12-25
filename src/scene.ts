import { Container, Sprite } from 'pixi.js'
import { artwork } from './art'
import { Game, boxes } from './game'
import { iso, props, free, rooms, inside, distance, portals, exit, doors, Point } from './world'

export class Scene {
  root = new Container()
  private actors = new Container()
  private art = artwork()
  private hero = new Sprite(this.art.hero0)
  private ring = new Sprite(this.art.ring)
  readonly game = new Game()
  private moving: Sprite[] = []
  private alerts: Sprite[] = []
  private rooms: Sprite[] = []
  private roofs: Sprite[] = []
  private sills: Sprite[] = []
  private gates: Sprite[] = []
  private cases: Sprite[] = []
  private beacon = new Sprite(this.art.mark)
  private strike = new Sprite(this.art.slash)
  private place(k: string, p: Point, offset = 0) {
    const s = new Sprite(this.art[k]),
      q = iso(p)
    s.position.set(q.x, q.y)
    s.zIndex = q.y + offset
    this.actors.addChild(s)
    return s
  }
  private initLevel() {
    for (const r of rooms) {
      this.rooms.push(this.place(r.kind + 'Inside', r, -500))
      this.sills.push(this.place('sill', r, 55))
      this.roofs.push(this.place(r.kind, r, 5))
    }
    for (const [i, p] of portals.entries()) this.gates.push(this.place(i % 2 ? 'window' : 'door', p))
    for (const [i, p] of boxes.entries()) {
      const s = this.place('case', p, 1)
      if (i >= 3) s.y -= 24
      this.cases.push(s)
    }
    this.place('radio', exit)
    this.actors.addChild(this.beacon, this.strike)
    this.beacon.zIndex = 5000
    this.strike.zIndex = 4000
  }
  private renderGame(q: Point, half: number, top: number, bottom: number) {
    const g = this.game
    for (const [i, r] of rooms.entries()) {
      const open = inside(g.p, r) || distance(g.p, r) < 4.1
      const s = this.roofs[i]
      this.sills[i].visible = open
      s.visible = !open
      this.rooms[i].visible = open
      s.alpha = s.y > q.y && s.y - q.y < 180 && Math.abs(s.x - q.x) < 128 ? 0.28 : 1
      for (let j = 2 * i; j < 2 * i + 2; j++) {
        const gate = this.gates[j]
        gate.visible = open && !(doors.mask & (1 << j))
        gate.alpha = inside(g.p, r) ? 0.42 : 1
      }
      this.cases[i].visible = open && !g.claimed.includes(i)
    }
    for (let i = 3; i < this.cases.length; i++) this.cases[i].visible = !g.claimed.includes(i)
    const point = iso(g.target)
    this.beacon.position.set(point.x, point.y - 53 + Math.sin(g.clock * 4) * 4)
    for (let i = 0; i < g.z.length; i++) {
      const e = g.z[i]
      if (!this.moving[i]) {
        this.moving[i] = this.place('z0', e)
        this.alerts[i] = this.place('alert', e, 800)
      }
      const s = this.moving[i],
        a = this.alerts[i]
      const ex = (e.x - e.y) * 32,
        ey = (e.x + e.y) * 16
      a.visible = false
      s.visible =
        e.dead < 18 && Math.abs(ex - q.x) < half + 55 && ey > q.y - top - 30 && ey < q.y + bottom + 72
      if (!s.visible) continue
      const fall = Math.min(1, e.dead * 2.6)
      const frame = e.stun > 0 || e.dead ? 0 : Math.sin(g.clock * (e.alert ? 10 : 4) + i) > 0 ? 1 : -1
      s.texture = this.art['z' + frame]
      const side = e.dx > e.dy ? 1 : -1
      s.scale.x = side
      s.scale.y = 1 - 0.45 * fall
      s.rotation = side * (fall * 1.52 + (e.stun > 0 ? -0.36 : e.wind > 0 ? 0.29 : 0))
      s.position.set(ex, ey)
      s.zIndex = ey - (e.dead ? 35 : 0)
      s.tint = e.stun > 0 && e.hp > 0 ? 0xff7252 : e.dead ? 0x907977 : e.wind > 0 ? 0xff986f : 0xffffff
      s.alpha = e.dead ? Math.min(0.75, (18 - e.dead) / 3) : 1
      if (e.hp > 0 && e.alert > 0) {
        a.visible = true
        a.position.set(ex, ey - 46)
        a.alpha = e.wind > 0 ? 1 : 0.65
      }
    }
    const shot = g.action === 'shot'
    this.strike.visible = shot ? g.cooldown > 0.29 && !!g.aim : g.cooldown > 0.33 && g.action === 'swing'
    if (this.strike.visible) {
      const s = this.strike
      if (shot && g.aim) {
        const end = iso(g.aim)
        s.texture = this.art.line
        s.position.set((q.x + end.x) / 2, (q.y + end.y) / 2 - 26)
        s.rotation = Math.atan2(end.y - q.y, end.x - q.x)
        s.scale.set(Math.hypot(end.x - q.x, end.y - q.y) / 10, 1)
      } else {
        s.texture = this.art.slash
        s.position.set(q.x + g.facing * 17, q.y - 20)
        s.rotation = g.facing * (0.47 - g.cooldown) * 5
        s.scale.set(g.facing, 1)
      }
    }
  }

  private time = 0
  private facing = 1
  private people: Sprite[] = []
  private weeds: Sprite[] = []
  private solids: Sprite[] = []
  private ground: Sprite[] = []
  zoom = 1
  constructor() {
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++) {
        const s = new Sprite(Math.max(Math.abs(i), Math.abs(j)) > 2 ? this.art.forest : this.art.floor)
        s.position.set((i - j) * 320, (i + j) * 160)
        this.ground.push(s)
        this.root.addChild(s)
      }
    this.root.addChild(this.actors)
    this.actors.sortableChildren = true
    this.initLevel()
    for (const p of props) {
      if (p.kind === 'wall' || p.gate !== undefined) continue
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
    const p = this.game.p
    const prevX = p.x,
      prevY = p.y
    this.game.step(dt, x, y, run)
    const walking = p.x !== prevX || p.y !== prevY
    this.facing = this.game.facing
    const q = iso(p)
    const frame = walking ? (Math.sin(this.time * (run ? 23 : 15)) > 0 ? 1 : -1) : 0
    const g = this.game
    const pose =
      g.action === 'shot' && g.cooldown > 0.29
        ? 'gun'
        : g.action === 'swing' && g.cooldown > 0.31
          ? 'bat'
          : 'club'
    this.hero.texture = this.art[pose + frame]
    this.hero.tint = g.hit > 0.3 ? 0xff8565 : 0xffffff
    this.hero.rotation = g.status === 'dead' ? 1.25 : walking ? frame * 0.065 : 0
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
    this.renderGame(q, half, top, bottom)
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
