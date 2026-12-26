import { opt } from './options'
import { Effects } from './effects'
import { weapons } from './game'
import { district, Prop, damage, broken } from './world'
import { Container, Sprite } from 'pixi.js'
import { artwork } from './art'
import { Game, boxes, lootType } from './game'
import { iso, props, free, rooms, inside, distance, portals, exit, doors, Point } from './world'

export class Scene {
  root = new Container()
  private actors = new Container()
  // Retain nearby static sprites in the sortable display list. A padded
  // rectangle lets the camera pan without rebuilding the list each frame.
  private vicinity: number[] = []
  private boundary = [Infinity, Infinity, 0, 0, 0]
  readonly art = artwork()
  private hero = new Sprite(this.art['-1@8'])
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
      this.rooms.push(this.place(r.kind + 'Inside', r, -1600))
      this.sills.push(this.place('sill', r, 55))
      this.roofs.push(this.place(r.kind, r, 5))
    }
    for (const [i, p] of portals.entries()) this.gates.push(this.place(i % 2 ? 'window' : 'door', p))
    for (const [i, p] of boxes.entries()) {
      const s = this.place('pick' + lootType[i], p, 1)
      if (i >= rooms.length) s.y -= 24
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
      const open =
        inside(g.p, r) ||
        distance(g.p, r) < 3.52 ||
        (this.roofs[i].y > q.y && this.roofs[i].y - q.y < 143 && Math.abs(this.roofs[i].x - q.x) < 117)
      const s = this.roofs[i]
      this.sills[i].visible = open
      s.visible =
        !open && Math.abs(s.x - q.x) < half + 160 && Math.abs(s.y - q.y) < Math.max(top, bottom) + 270
      this.rooms[i].visible = open
      s.alpha = 1
      s.tint = 0xb7c3d0
      for (let j = 2 * i; j < 2 * i + 2; j++) {
        const gate = this.gates[j]
        gate.visible = open && !(doors.mask & (1 << j))
        gate.alpha = 1
        gate.zIndex = inside(g.p, r) ? q.y - 3 : gate.y
      }
      this.cases[i].visible = open && !g.claimed.includes(i)
    }
    for (let i = rooms.length; i < this.cases.length; i++)
      this.cases[i].visible =
        Math.abs(this.cases[i].x - q.x) < half + 30 &&
        Math.abs(this.cases[i].y - q.y) < Math.max(top, bottom) + 35 &&
        !g.claimed.includes(i)
    const point = iso(g.target)
    this.beacon.visible =
      Math.abs(point.x - q.x) < half + 20 && Math.abs(point.y - q.y) < Math.max(top, bottom) + 70
    this.beacon.position.set(point.x, point.y - 53 + Math.sin(g.clock * 4) * 4)
    for (let i = 0; i < g.z.length; i++) {
      const e = g.z[i]
      if (!this.moving[i]) {
        this.moving[i] = this.place('0@8', e)
        this.alerts[i] = this.place('alert', e, 800)
      }
      const s = this.moving[i],
        a = this.alerts[i]
      const ex = (e.x - e.y) * 32,
        ey = (e.x + e.y) * 16
      a.visible = false
      s.visible =
        e.dead < 55 && Math.abs(ex - q.x) < half + 55 && ey > q.y - top - 30 && ey < q.y + bottom + 72
      if (!s.visible) continue
      const falling = e.hp <= 0
      const fall = falling
        ? Math.min(1, e.dead * (2.4 + (i % 3) * 0.38))
        : e.prone
          ? Math.min(1, (1.08 - e.prone) * 4, e.prone * 3)
          : 0
      const pose = falling
        ? i % 2
          ? 12
          : 13
        : e.prone
          ? 13
          : e.stun > 0
            ? 12
            : e.wind > 0.23
              ? 9
              : e.wind > 0
                ? 10
                : e.dx || e.dy
                  ? Math.floor(e.stride * 5.4) % 8
                  : 8
      s.texture = this.art[(i % 6) + '@' + (fall > 0.18 ? (fall > 0.77 ? 17 : fall > 0.45 ? 16 : 15) : pose)]
      const side = Math.cos(e.angle) > Math.sin(e.angle) ? 1 : -1
      const dir = Math.cos(e.push) > Math.sin(e.push) ? 1 : -1
      const size = 0.92 + (i % 5) * 0.043
      const close =
        fall > 0.6 && (!free(e.x + dir * 0.45, e.y - dir * 0.45) || !free(e.x - dir * 0.45, e.y + dir * 0.45))
      const shift = fall > 0.8 && i % 2 ? 3 : 0
      s.scale.set((fall > 0.4 ? dir : side) * size * (close ? 0.62 : 1), size)
      s.rotation =
        fall > 0.8
          ? ((i % 5) - 2) * 0.16
          : fall > 0.1
            ? dir * 0.13
            : e.stun > 0
              ? dir * 0.27 * Math.min(1, e.stun * 3)
              : e.wind > 0
                ? side * (0.3 - e.wind) * 0.82
                : side * 0.04 * Math.sin(e.stride * 4)
      s.position.set(ex + shift, ey + (fall ? shift : Math.sin(g.clock * 3 + i) * 0.6))
      s.zIndex = falling && fall > 0.8 ? ey - 4 : ey
      s.tint = e.stun > 0.61 && !falling ? 0xff9972 : falling ? 0xa5807b : e.wind > 0 ? 0xff8466 : 0xffffff
      s.alpha = falling ? Math.min(0.87, (55 - e.dead) / 5) : 1
      if (e.hp > 0 && e.alert > 0) {
        a.visible = true
        a.position.set(ex, ey - 54)
        a.alpha = e.wind > 0 ? 1 : 0.48
        a.scale.set(e.wind > 0 ? 1.45 : 0.8)
      }
    }
    const swing = g.action === 'swing',
      shot = g.action === 'shot',
      reload = g.action === 'reload'
    const a = weapons[g.held],
      elapsed = g.duration - g.cooldown
    const phase = swing ? elapsed - a.delay : 0
    const theta = Math.atan2(
      Math.cos(g.heading) + Math.sin(g.heading),
      2 * (Math.cos(g.heading) - Math.sin(g.heading)),
    )
    const side = g.facing
    const pose =
      g.status === 'dead'
        ? g.down > 0.44
          ? 17
          : g.down > 0.24
            ? 16
            : 15
        : g.hit > 0.62
          ? 12
          : swing
            ? phase < -0.04
              ? 9
              : phase < 0.15
                ? 10
                : 11
            : reload
              ? 11
              : shot
                ? 10
                : g.sprint || this.walking
                  ? Math.floor(g.foot * (g.sprint ? 3.25 : 4.25)) % 8
                  : Math.sin(g.clock * 3) > 0
                    ? 14
                    : 8
    this.hero.texture = this.art['-1@' + pose]
    this.hero.tint = g.hit > 0.53 ? 0xff785a : 0xffffff
    this.hero.rotation =
      g.status === 'dead'
        ? 0.13
        : g.hit > 0.55
          ? -side * 0.22
          : g.hp < 30
            ? side * (0.15 + 0.08 * Math.cos(g.foot * 3))
            : this.walking
              ? side * (g.sprint ? 0.13 : 0.04)
              : 0
    this.hero.scale.set(side * 1.06, 1.06)
    this.hero.position.set(q.x, q.y)
    const arm = this.arm
    arm.texture = this.art['arm' + g.held]
    const arc = swing ? Math.max(-1.9, Math.min(1.05, phase * (g.held === 1 ? 17 : 11))) : 0
    const recoil = shot ? Math.max(0, 1 - elapsed * 8) : 0
    const aim = swing
      ? theta + arc * side
      : reload
        ? side * (0.6 + Math.sin(elapsed * 9) * 0.21) + (side < 0 ? Math.PI : 0)
        : g.held < 3
          ? side > 0
            ? -1.02
            : 4.16
          : theta - side * recoil * 0.19
    const reach = swing ? 16 : g.held < 3 ? 10 : 14 - recoil * 4
    arm.visible = g.status !== 'dead'
    arm.rotation = aim
    arm.scale.set(1, side)
    arm.position.set(
      q.x + (swing || shot || (g.held > 2 && !reload) ? Math.cos(aim) * reach : side * 10),
      q.y -
        (reload ? 22 : g.held < 3 && !swing ? 25 : 31) +
        (shot || swing || (g.held > 2 && !reload) ? Math.sin(aim) * reach : 0),
    )
    arm.zIndex = q.y + 0.35
    this.strike.visible = swing && phase > -0.048 && phase < 0.155
    if (this.strike.visible) {
      const s = this.strike
      s.position.set(q.x + Math.cos(theta) * 13, q.y - 24 + Math.sin(theta) * 13)
      s.rotation = theta - Math.PI / 2 + phase * side * 4
      s.scale.set(0.81, 0.92)
      s.alpha = Math.min(1, (0.155 - phase) * 6)
    }
    this.effects.step(this.delta, q, half, top, bottom, theta)
  }
  private walking = false
  private delta = 0
  private arm = new Sprite(this.art.arm0)
  private effects: Effects
  private shadows: Sprite[] = []
  private objects: Prop[] = []
  private heroShadow = new Sprite(this.art.shadow)
  private time = 0
  private facing = 1
  private people: Sprite[] = []
  private weeds: Sprite[] = []
  private solids: Sprite[] = []
  private ground: Sprite[] = []
  zoom = 1
  constructor() {
    for (let i = -8; i <= 8; i++)
      for (let j = -8; j <= 8; j++) {
        const s = new Sprite(this.art[district(i, j)])
        s.position.set((i - j) * 320, (i + j) * 160)
        s.tint = Math.max(Math.abs(i), Math.abs(j)) > 4 ? 0x535862 : 0x8996ac
        this.ground.push(s)
        this.root.addChild(s)
      }
    this.root.addChild(this.actors)
    this.actors.sortableChildren = true
    this.effects = new Effects(this.actors, this.art, this.game)
    this.initLevel()
    for (const p of props) {
      if (p.kind === 'wall' || p.gate !== undefined) continue
      const s = new Sprite(this.art[p.kind])
      const pos = iso(p)
      s.position.set(pos.x, pos.y)
      s.zIndex = s.y
      this.objects.push(p)
      const shadow = this.place('shadow', p, -3100)
      const wide = p.w > 3,
        tree = /tree|pine|wire|lamp|signal/i.test(p.kind)
      shadow.scale.set(
        wide ? 1.95 : tree ? 0.62 : (p.w + p.h) * 0.23,
        wide ? 2.5 : tree ? 0.36 : (p.w + p.h) * 0.115,
      )
      shadow.x -= wide ? 31 : tree ? 30 : 10
      shadow.y += wide ? 22 : tree ? 11 : 6
      shadow.rotation = p.h > 2 ? -0.42 : 0.32
      shadow.alpha = 0.45
      this.shadows.push(shadow)
      this.solids.push(s)
      this.actors.removeChild(shadow)
    }
    this.actors.addChild(this.hero, this.ring, this.arm, this.heroShadow)
    this.heroShadow.zIndex = -1440
    this.heroShadow.scale.set(0.34, 0.24)
    this.heroShadow.alpha = 0.75
    this.heroShadow.rotation = -0.32
    this.ring.alpha = 0.44
    this.ring.scale.set(0.8)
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
    const g = this.game
    this.walking = walking
    this.delta = dt
    this.heroShadow.position.set(q.x - 10, q.y + 2)
    this.heroShadow.visible = !!opt.shadow
    this.hero.zIndex = q.y + 0.2
    this.ring.position.set(q.x, q.y)
    this.ring.zIndex = q.y - 0.1
    const scale = Math.min(1.13, Math.max(0.79, Math.min(w, h) / 478)) * this.zoom
    this.root.scale.set(scale)
    this.root.position.set(Math.round(w / 2 - q.x * scale), Math.round(h * 0.53 - q.y * scale))
    if (opt.shake && g.kick) {
      this.root.x += Math.sin(this.time * 116) * g.kick
      this.root.y += Math.cos(this.time * 160) * g.kick * 0.6
    }
    const half = w / scale / 2,
      top = (h / scale) * 0.53,
      bottom = (h / scale) * 0.47
    this.renderGame(q, half, top, bottom)
    for (const s of this.ground)
      s.visible = Math.abs(s.x - q.x) < half + 324 && s.y > q.y - top - 164 && s.y < q.y + bottom + 164
    const b = this.boundary
    if (
      Math.abs(b[0] - q.x) > 90 ||
      Math.abs(b[1] - q.y) > 90 ||
      b[2] !== half ||
      b[3] !== top ||
      b[4] !== bottom
    ) {
      this.boundary = [q.x, q.y, half, top, bottom]
      this.vicinity.length = 0
      for (let i = 0; i < this.solids.length; i++) {
        const s = this.solids[i],
          sh = this.shadows[i]
        if (Math.abs(s.x - q.x) < half + 258 && s.y > q.y - top - 180 && s.y < q.y + bottom + 366) {
          this.vicinity.push(i)
          if (!s.parent) this.actors.addChild(sh, s)
        } else if (s.parent) {
          this.actors.removeChild(s, sh)
        }
      }
    }
    for (const idx of this.vicinity) {
      const s = this.solids[idx],
        o = this.objects[idx],
        sh = this.shadows[idx]
      s.visible = Math.abs(s.x - q.x) < half + 160 && s.y > q.y - top - 84 && s.y < q.y + bottom + 270
      sh.visible =
        s.visible &&
        !!opt.shadow &&
        (opt.shadow === 2 || o.w + o.h > 2 || o.kind.includes('Tree')) &&
        !broken.has(o)
      if (
        s.visible &&
        /^(desk|shelf|cabinet|till|drugs|aisle|bed|screen|counter|fridge|casebag|sofa|kitchen|armsrack)$/.test(
          o.kind,
        ) &&
        rooms.some((r, idx) => this.roofs[idx].visible && inside(o, r))
      )
        s.visible = false
      if (s.visible) {
        if (o.kind === 'crate' && g.claimed.includes(boxes.indexOf(o))) {
          s.texture = this.art.crate
          s.tint = 0x816854
          continue
        }
        if (damage.has(o)) {
          s.texture = this.art[broken.has(o) ? 'rubble' : o.kind]
          s.rotation = broken.has(o) ? 0 : damage.get(o)! * 0.09
          s.tint = broken.has(o) ? 0xffffff : 0xba8769
        } else s.tint = o.w >= 3 ? 0xa1a2b0 : 0xbdc7ce
        const extent = s.width > 260 ? 134 : s.width > 200 ? 83 : 34
        const blocks =
          s.y > q.y &&
          s.y - q.y < (s.height > 300 ? 188 : s.height > 160 ? 116 : 45) &&
          Math.abs(s.x - q.x) < extent
        // Keep facades opaque. Pull the silhouette in front only at an overlap.
        s.zIndex = blocks ? q.y - 2 : s.y
        s.alpha = 1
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
