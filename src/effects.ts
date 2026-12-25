import { Sprite, Container, Texture } from 'pixi.js'
import { iso, marks, props, Point, rooms, inside } from './world'
import { Game } from './game'
import { opt } from './options'

type Particle = { s: Sprite, life: number, dx: number, dy: number, gravity: number, kind: string }
export class Effects {
  private pool: Particle[] = []
  private stains: Sprite[] = []
  private cursor = 0
  private stain = 0
  private lights: Sprite[] = []
  private flames: Sprite[] = []
  private mist: Sprite[] = []
  private lamps = props.filter(p => p.kind === 'lamp' || p.kind === 'signal').map(p => ({ ...iso(p), red: p.kind === 'signal' }))
  private flashes: Sprite[] = []
  private ashes: Sprite[] = []
  private lastSmoke = 0
  private decals: Sprite[] = []
  private make(k: string, z = 0) {
    const s = new Sprite(this.art[k]); s.visible = false; s.zIndex = z; this.stage.addChild(s); return s
  }
  constructor(private stage: Container, private art: Record<string, Texture>, private game: Game) {
    for (const m of marks) {
      const p = iso(m), s = this.make(m.kind, -850)
      s.position.set(p.x, p.y); this.decals.push(s)
    }
    for (let j = 0; j < 88; j++)this.pool.push({ s: this.make('dot'), life: 0, dx: 0, dy: 0, gravity: 0, kind: '' })
    for (let j = 0; j < 32; j++) { this.stains.push(this.make('trail', -360)); this.ashes.push(this.make('crater', -860)) }
    for (let j = 0; j < 28; j++) {
      const s = this.make('light', 2200)
      s.blendMode = 'add'; this.lights.push(s)
      if (j < 12) this.flames.push(this.make('flame0'))
      if (j < 5) this.mist.push(this.make('light', 2400))
    }
    for (const k of ['blast', 'light']) this.flashes.push(this.make(k, 2500))
    this.flashes[1].blendMode = 'add'
    game.fx = (kind, p, a) => this.emit(kind, p, a)
  }
  private emit(kind: string, p: Point, a: number) {
    const blood = kind === 'blood', trace = kind === 'trace', shell = kind === 'shell', smoke = kind === 'smoke'
    if (blood && !opt.blood) return
    const q = iso(p), from = iso(this.game.p), angle = Math.atan2(Math.sin(a) + Math.cos(a), 2 * (Math.cos(a) - Math.sin(a)))
    if (blood) {
      const s = this.stains[this.stain++ % this.stains.length]
      s.position.set(q.x + Math.cos(angle) * 9, q.y + Math.sin(angle) * 6)
      s.scale.set(.5 + Math.random() * .34); s.rotation = angle - .31; s.visible = true
    }
    const count = trace || shell || smoke ? 1 : [3, 9, 14][opt.particles]
    for (let i = 0; i < count; i++) {
      const b = this.pool[this.cursor++ % this.pool.length], s = b.s
      b.kind = kind; b.life = trace ? .076 : smoke ? 1.6 : shell ? .42 : .2 + Math.random() * .22
      const theta = angle + (Math.random() - .5) * 1.5
      b.dx = trace ? (q.x - from.x) * 7 : shell ? -65 : smoke ? 18 : Math.cos(theta) * (55 + Math.random() * 76)
      b.dy = trace ? (q.y - from.y) * 7 : smoke ? -42 : -54 + Math.sin(theta) * 60
      b.gravity = trace || smoke ? 0 : 640
      s.texture = this.art[trace ? 'line' : smoke ? 'light' : 'dot']
      s.position.set(trace ? from.x + (q.x - from.x) * .41 : q.x, trace ? from.y - 31 + (q.y - from.y) * .41 : q.y - (smoke ? 50 : 26))
      s.zIndex = smoke ? q.y + 10 : 1800
      s.tint = blood ? (i % 2 ? 0xaa1d17 : 0x681226) : smoke ? 0x171820 : kind === 'glass' ? 0xc2faff : kind === 'wood' ? 0xcf8b52 : 0xffcc57
      s.rotation = trace ? Math.atan2(b.dy, b.dx) : theta; s.scale.set(trace ? 1.25 : smoke ? .47 : 1, trace ? .55 : smoke ? .56 : .5)
      s.visible = true; s.alpha = 1
    }
  }
  step(dt: number, q: Point, half: number, top: number, bottom: number, angle: number) {
    const game = this.game, t = game.clock
    const visible = (x: number, y: number, pad = 96) => Math.abs(q.x - x) < half + pad && y > q.y - top - pad && y < q.y + bottom + pad
    for (const s of this.decals) s.visible = visible(s.x, s.y, 60) && (opt.blood > 0 || s.texture !== this.art.trail)
    for (let i = 0; i < this.ashes.length; i++) {
      const s = this.ashes[i], a = game.ash[i]
      if (a) { const p = iso(a); s.position.set(p.x, p.y) }
      s.visible = !!a && visible(s.x, s.y)
    }
    for (const s of this.stains) s.renderable = !!opt.blood && visible(s.x, s.y, 52)
    for (const b of this.pool) if (b.s.visible) {
      const s = b.s
      b.life -= dt
      if (b.life <= 0) { s.visible = false; continue }
      s.x += b.dx * dt; s.y += b.dy * dt; b.dy += dt * b.gravity
      if (b.kind === 'smoke') { s.scale.x += dt * .39; s.scale.y += dt * .42; s.alpha = b.life * .41 }
      else if (b.kind !== 'trace') { s.rotation += dt * 9; s.alpha = Math.min(1, b.life * 8) }
    }
    let used = 0, lit = 0
    const glow = (x: number, y: number, w: number, h: number, c: number, alpha: number) => {
      if (!opt.lights || lit >= (opt.lights === 1 ? 15 : 28)) return
      const s = this.lights[lit++]; s.visible = true; s.position.set(x, y); s.scale.set(w, h); s.tint = c; s.alpha = alpha
    }
    const smoke = t - this.lastSmoke > [.48, .25, .16][opt.particles]
    if (smoke) this.lastSmoke = t
    for (const f of game.flames) {
      const x = (f.x - f.y) * 32, y = (f.x + f.y) * 16
      if (!visible(x, y, 165) || used >= 12) continue
      const s = this.flames[used++], scale = f.level ? .55 : 1
      s.visible = true; s.position.set(x, y); s.zIndex = y + 35
      s.texture = this.art['flame' + (Math.floor(t * 13 + used * 1.4) % 8)]
      s.scale.set(scale, scale * (1 + Math.sin(t * 17 + x) * .13))
      glow(x, y - 16, 1.7 * scale, 1.2 * scale, 0xff7021, .78 + .1 * Math.sin(t * 23 + y))
      if (opt.lights === 2) glow(x, y, 2.2, .68, 0xf75019, .24)
      if (smoke) this.emit('smoke', f, 0)
    }
    for (let j = used; j < this.flames.length; j++)this.flames[j].visible = false
    if (opt.lights) {
      for (const p of this.lamps) {
        if (!visible(p.x, p.y)) continue
        const u = Math.sin(t * 13 + p.x * .45) < -.89 && Math.sin(t * 2.5 + p.y) > .22 ? .08 : 1
        if (!p.red) glow(p.x + 23, p.y, 1.45, .85, 0xffbd69, .37 * u)
        glow(p.x + (p.red ? 0 : 20), p.y - (p.red ? 71 : 82), .65, .66, p.red ? 0xff3214 : 0xffc877, .54 * u)
      }
      if (rooms.some(r => inside(game.p, r))) glow(q.x, q.y - 20, .96, .85, 0xffd799, .28)
    }
    for (let i = lit; i < this.lights.length; i++)this.lights[i].visible = false
    for (let i = 0; i < this.mist.length; i++) {
      const s = this.mist[i]; s.visible = !!opt.fog
      s.position.set(q.x - half - 200 + ((i * 327 + t * 10) % (half * 2 + 400)), q.y + Math.cos(i * 6.9 + t * .22) * top)
      s.scale.set(3.7, .85); s.alpha = .105; s.tint = 0xb6caca
    }
    for (let i = 0; i < 2; i++) {
      const s = this.flashes[i], len = game.held === 3 ? 28 : 45
      s.visible = game.flash > 0 && (!i || !!opt.lights)
      s.position.set(q.x + Math.cos(angle) * len, q.y - 31 + Math.sin(angle) * len)
      s.rotation = angle; s.tint = i ? 0xffad47 : 0xffffff; s.alpha = Math.min(1, game.flash * 16)
    }
  }
}
