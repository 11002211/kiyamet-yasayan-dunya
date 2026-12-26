import { Sprite, Container, Texture } from 'pixi.js'
import { iso, marks, props, Point, rooms, inside, free } from './world'
import { Game } from './game'
import { opt } from './options'

type Particle = { s: Sprite; life: number; dx: number; dy: number; gravity: number; kind: string }
export class Effects {
  private pool: Particle[] = []
  private stains: Sprite[] = []
  private cursor = 0
  private stain = 0
  private ages = new Float32Array(32)
  private lights: Sprite[] = []
  private flames: Sprite[] = []
  private mist: Sprite[] = []
  private lamps = props
    .filter((p) => p.kind === 'lamp' || p.kind === 'signal')
    .map((p) => ({ ...iso(p), red: p.kind === 'signal' }))
  private flashes: Sprite[] = []
  private ashes: Sprite[] = []
  private lastSmoke = 0
  private ripples: Sprite[] = []
  private decals: Sprite[] = []
  private make(k: string, z = 0) {
    const s = new Sprite(this.art[k])
    s.visible = false
    s.zIndex = z
    this.stage.addChild(s)
    return s
  }
  constructor(
    private stage: Container,
    private art: Record<string, Texture>,
    private game: Game,
  ) {
    for (const m of marks) {
      const p = iso(m),
        s = this.make(m.kind, -1850)
      s.position.set(p.x, p.y)
      this.decals.push(s)
      if (m.kind === 'puddle') {
        const r = this.make('glint', -1849)
        r.position.copyFrom(s.position)
        r.blendMode = 'add'
        this.ripples.push(r)
      }
    }
    for (let j = 0; j < 88; j++)
      this.pool.push({ s: this.make('dot'), life: 0, dx: 0, dy: 0, gravity: 0, kind: '' })
    for (let j = 0; j < 32; j++) {
      this.stains.push(this.make('trail', -1480))
      this.ashes.push(this.make('crater', -1860))
    }
    for (let j = 0; j < 28; j++) {
      const s = this.make('light', 2200)
      s.blendMode = 'add'
      this.lights.push(s)
      if (j < 12) this.flames.push(this.make('flame0'))
      if (j < 5) this.mist.push(this.make('light', 2400))
    }
    for (const k of ['blast', 'light']) this.flashes.push(this.make(k, 2500))
    this.flashes[1].blendMode = 'add'
    game.fx = (kind, p, a) => this.emit(kind, p, a)
  }
  private emit(kind: string, p: Point, a: number) {
    const blood = kind === 'blood',
      trace = kind === 'trace',
      shell = kind === 'shell',
      smoke = kind === 'smoke'
    if (blood && !opt.blood) return
    const q = iso(p),
      from = iso(this.game.p),
      angle = Math.atan2(Math.sin(a) + Math.cos(a), 2 * (Math.cos(a) - Math.sin(a)))
    if (blood) {
      const idx = this.stain++ % this.stains.length,
        s = this.stains[idx]
      this.ages[idx] = this.game.clock
      s.texture = this.art['stain' + (idx % 6)]
      const clean =
        free(p.x + 0.35 * Math.cos(a), p.y + 0.35 * Math.sin(a)) &&
        free(p.x - 0.28 * Math.cos(a), p.y - 0.28 * Math.sin(a))
      const r = clean ? 6 : 0
      s.position.set(q.x + Math.cos(angle) * r, q.y + Math.sin(angle) * r * 0.52)
      s.scale.set((clean ? 0.74 : 0.38) * (opt.blood === 2 ? 1.2 : 0.78))
      s.rotation = (Math.random() - 0.5) * 0.44
      s.visible = true
    }
    const count =
      trace || shell || smoke
        ? 1
        : blood
          ? Math.min(opt.blood * 4, [3, 6, 10][opt.particles])
          : [3, 9, 14][opt.particles]
    for (let i = 0; i < count; i++) {
      const b = this.pool[this.cursor++ % this.pool.length],
        s = b.s
      b.kind = kind
      b.life = trace ? 0.076 : smoke ? 1.6 : shell ? 0.42 : 0.2 + Math.random() * 0.22
      const theta = angle + (Math.random() - 0.5) * 1.5
      b.dx = trace
        ? (q.x - from.x) * 7
        : shell
          ? -65
          : smoke
            ? 18
            : Math.cos(theta) * (55 + Math.random() * 76)
      b.dy = trace ? (q.y - from.y) * 7 : smoke ? -42 : -54 + Math.sin(theta) * 60
      if (blood) {
        b.dx *= 0.61
        b.dy *= 0.6
        b.life = 0.21 + Math.random() * 0.13
      }
      b.gravity = trace || smoke ? 0 : 640
      s.texture = this.art[trace ? 'line' : smoke ? 'smoke' : 'dot']
      s.position.set(
        trace ? from.x + (q.x - from.x) * 0.41 : q.x,
        trace ? from.y - 31 + (q.y - from.y) * 0.41 : q.y - (smoke ? 24 : 26),
      )
      s.zIndex = smoke ? q.y + 10 : 1800
      s.tint = blood
        ? i % 2
          ? 0xaa1d17
          : 0x681226
        : smoke
          ? 0x54525f
          : kind === 'glass'
            ? 0xc2faff
            : kind === 'wood'
              ? 0xcf8b52
              : 0xffcc57
      s.rotation = trace ? Math.atan2(b.dy, b.dx) : theta
      s.scale.set(
        trace ? 1.25 : smoke ? 0.44 : blood ? 0.55 : 1,
        trace ? 0.55 : smoke ? 0.46 : blood ? 0.38 : 0.5,
      )
      s.visible = true
      s.alpha = 1
    }
  }
  step(dt: number, q: Point, half: number, top: number, bottom: number, angle: number) {
    const game = this.game,
      t = game.clock
    const visible = (x: number, y: number, pad = 96) =>
      Math.abs(q.x - x) < half + pad && y > q.y - top - pad && y < q.y + bottom + pad
    for (const s of this.decals)
      s.visible = visible(s.x, s.y, 60) && (opt.blood > 0 || s.texture !== this.art.trail)
    for (let i = 0; i < this.ashes.length; i++) {
      const s = this.ashes[i],
        a = game.ash[i]
      if (a) {
        const p = iso(a)
        s.position.set(p.x, p.y)
      }
      s.visible = !!a && visible(s.x, s.y)
    }
    for (let i = 0; i < this.stains.length; i++) {
      const s = this.stains[i]
      if (!s.visible) continue
      const age = t - this.ages[i]
      s.renderable = !!opt.blood && visible(s.x, s.y, 32)
      s.alpha = Math.max(0, Math.min(1, (55 - age) / 14)) * (opt.blood === 1 ? 0.72 : 1)
      if (age > 55) s.visible = false
    }
    for (const b of this.pool)
      if (b.s.visible) {
        const s = b.s
        b.life -= dt
        if (b.life <= 0) {
          s.visible = false
          continue
        }
        s.x += b.dx * dt
        s.y += b.dy * dt
        b.dy += dt * b.gravity
        if (b.kind === 'smoke') {
          s.scale.x += dt * 0.48
          s.scale.y += dt * 0.42
          s.alpha = b.life * 0.37
          s.x += Math.sin(t * 1.4 + s.y * 0.05) * dt * 6
        } else if (b.kind !== 'trace') {
          s.rotation += dt * 9
          s.alpha = Math.min(1, b.life * 8)
        }
      }
    let used = 0,
      lit = 0
    const room = rooms.find((r) => inside(game.p, r))
    const quality = opt.lights
    for (const r of this.ripples) {
      r.visible = quality > 0 && !room && visible(r.x, r.y, 56)
      if (!r.visible) continue
      const d = Math.abs(r.x - q.x)
      r.alpha =
        (quality === 2 ? 0.46 : 0.29) * (0.65 + 0.26 * Math.sin(t * 2.7 + r.x) + 0.09 * Math.cos(t * 11))
      r.scale.x = 0.91 + 0.13 * Math.sin(d * 0.019 + t * 0.94)
      r.tint = game.flash && d < 147 ? 0xffb77a : 0x95d0ff
    }
    const placeFire = (x: number, y: number, depth: number, window: boolean, size: number, phase: number) => {
      if (used >= 12) return
      const s = this.flames[used++]
      s.visible = true
      s.position.set(x, y)
      s.zIndex = depth + 2
      s.texture = this.art[(window ? 'wisp' : 'flame') + (Math.floor(t * 16 + phase) % 12)]
      s.scale.set(size, size * (0.9 + 0.16 * Math.sin(t * 8 + phase)))
      if (smoke && (!room || Math.abs(y - q.y) > 115)) {
        this.emit('smoke', game.p, 0)
        const b = this.pool[(this.cursor - 1) % this.pool.length]
        b.s.position.set(x + Math.sin(phase) * 4, y - 20 * size)
        b.s.zIndex = depth + 3
        b.dx = 11 + Math.sin(t * 3) * 6
      }
    }
    const glow = (x: number, y: number, w: number, h: number, c: number, alpha: number) => {
      if (!opt.lights || lit >= (opt.lights === 1 ? 15 : 28)) return
      const s = this.lights[lit++]
      s.zIndex = 2200
      s.visible = true
      s.position.set(x, y)
      s.scale.set(w, h)
      s.tint = c
      s.alpha = alpha
    }
    const smoke = t - this.lastSmoke > [0.48, 0.25, 0.16][opt.particles]
    if (smoke) this.lastSmoke = t
    for (const f of game.flames) {
      const x = (f.x - f.y) * 32,
        y = (f.x + f.y) * 16
      if (!visible(x, y, 165) || used >= 12) continue
      const wall = f.source === 'window',
        flip = f.source === 'flip',
        floor = !!f.level
      const u = x + (wall ? -64 : floor ? 0 : flip ? 0 : -34),
        v = y + (wall ? -78 : floor ? 0 : flip ? -10 : -10)
      const size = floor ? 0.52 * Math.min(1, (23 - f.age) / 4) : wall ? 1.06 : flip ? 0.86 : 1.08
      placeFire(u, v, y, wall, size, Math.abs(x) % 12)
      if (!floor && quality && used < 11)
        placeFire(u + (wall ? 40 : 15), v + (wall ? 20 : -6), y, wall, size * 0.67, 4)
      if (!room) {
        glow(u, v - 12, 1.28 * size, 1.04 * size, 0xff671c, 0.86 + 0.1 * Math.sin(t * 17 + y))
        if (quality === 2) glow(u, v - 11, 2.2, 1.4, 0xff3515, 0.21)
        if (quality) {
          glow(u - 17, y + 15, 1.52, 0.56, 0xff6924, 0.58)
          this.lights[lit - 1].zIndex = -1700
        }
      }
    }
    for (let j = used; j < this.flames.length; j++) this.flames[j].visible = false
    if (opt.lights) {
      for (const p of this.lamps) {
        if (room || !visible(p.x, p.y)) continue
        const u = Math.sin(t * 13 + p.x * 0.45) < -0.89 && Math.sin(t * 2.5 + p.y) > 0.22 ? 0.08 : 1
        if (!p.red) glow(p.x + 23, p.y, 1.45, 0.85, 0xffca84, 0.39 * u)
        if (!p.red && lit) this.lights[lit - 1].zIndex = -1690
        glow(
          p.x + (p.red ? 0 : 20),
          p.y - (p.red ? 71 : 82),
          0.65,
          0.66,
          p.red ? 0xff3214 : 0xffc877,
          0.54 * u,
        )
      }
      if (room) {
        const a = iso(room)
        glow(a.x - 28, a.y - 46, 1.2, 0.84, room.kind === 'eczane' ? 0x7cf3ff : 0xffb679, 0.39)
        glow(q.x, q.y - 23, 0.68, 0.54, 0xffdfb7, 0.23)
      }
    }
    for (let i = lit; i < this.lights.length; i++) this.lights[i].visible = false
    for (let i = 0; i < this.mist.length; i++) {
      const s = this.mist[i]
      s.visible = !!opt.fog && !room && i < opt.quality * 2
      s.position.set(
        q.x - half - 200 + ((i * 327 + t * 10) % (half * 2 + 400)),
        q.y + Math.cos(i * 6.9 + t * 0.22) * top,
      )
      s.scale.set(3.7, 0.85)
      s.alpha = 0.105
      s.tint = 0xb6caca
    }
    for (let i = 0; i < 2; i++) {
      const s = this.flashes[i],
        len = game.held === 3 ? 28 : 45
      s.visible = game.flash > 0 && (!i || !!opt.lights)
      s.position.set(q.x + Math.cos(angle) * len, q.y - 31 + Math.sin(angle) * len)
      s.rotation = angle
      s.tint = i ? 0xffad47 : 0xffffff
      s.alpha = Math.min(1, game.flash * 16)
    }
  }
}
