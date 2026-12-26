import { opt } from './options'
import { fires, ray, damage, broken, woods } from './world'
import {
  Point,
  spawn,
  rooms,
  portals,
  doors,
  distance,
  inside,
  exit,
  props,
  sight,
  free,
  slide,
  move,
} from './world'
import { Streets } from './path'
export const supplies = ['Konserve', 'Su', 'Sargı'] as const
export type Effect =
  | 'shot'
  | 'swing'
  | 'hit'
  | 'hurt'
  | 'loot'
  | 'door'
  | 'glass'
  | 'siren'
  | 'down'
  | 'dry'
  | 'step'
  | 'growl'
  | 'bite'
  | 'reload'
  | 'click'
  | 'wood'
  | 'metal'
export const weapons = [
  {
    name: 'Beyzbol sopası',
    power: 2,
    range: 2.02,
    time: 0.64,
    delay: 0.18,
    cost: 14,
    arc: 0.99,
    targets: 2,
    noise: 3.6,
    cap: 0,
    reload: 0,
  },
  {
    name: 'Levye',
    power: 2,
    range: 1.58,
    time: 0.43,
    delay: 0.11,
    cost: 10,
    arc: 0.67,
    targets: 1,
    noise: 4.2,
    cap: 0,
    reload: 0,
  },
  {
    name: 'Balta',
    power: 4,
    range: 1.86,
    time: 0.89,
    delay: 0.29,
    cost: 24,
    arc: 0.72,
    targets: 1,
    noise: 5,
    cap: 0,
    reload: 0,
  },
  {
    name: 'Tabanca',
    power: 3,
    range: 8,
    time: 0.39,
    delay: 0,
    cost: 0,
    arc: 0.02,
    targets: 1,
    noise: 15,
    cap: 6,
    reload: 1.3,
  },
  {
    name: 'Pompalı',
    power: 5,
    range: 6.2,
    time: 0.95,
    delay: 0,
    cost: 0,
    arc: 0.31,
    targets: 4,
    noise: 22,
    cap: 4,
    reload: 2.15,
  },
  {
    name: 'Hafif tüfek',
    power: 2,
    range: 12,
    time: 0.16,
    delay: 0,
    cost: 0,
    arc: 0.015,
    targets: 1,
    noise: 18,
    cap: 15,
    reload: 1.73,
  },
]
export const notes = [
  'Market fişi · 6. gün — Son erzak kamyonu kliniğe gitti. Şoför ateşsizdi. O da değişti.',
  'Serum etiketi · 9. gün — Numune 19. Sevk tarihi ilk vakadan üç gün önce.',
  'Büfe telsizi · Kanal 7 — Kuzeybatıdaki vericiye pili tak. Serum ve erzak sende olsun. Sinyali 15 saniye açık tut.',
  'Nöbet defteri — İlk hastanın dosyasını askerler aldı. Kışla kuzeybatıda.',
  'Polis kaydı — Çadır kent boşaltıldı. Tüfeği güney kampında bıraktık.',
  'Günlük · Annem meydandaki çeşmede bekleyeceğini söylemişti. Valizi hâlâ orada.',
  'Soğuk zincir · Serumları gece kalkan son helikoptere verdik. Son sinyal kuzeydeki yük sahasından geldi.',
  'Komuta · Kanal 07 kayıtları silinsin. Pilotun son çağrısını hiç duymadınız.',
]

const pickups = rooms.map((r) => ({ x: r.x + 0.45, y: r.y - 0.74 }))
export const boxes = [...pickups, ...props.filter((p) => p.kind === 'crate')]
export const lootType = boxes.map((b, i) =>
  i < rooms.length
    ? ['food', 'serum', 'battery', 'kit', 'pumpgun', 'letter', 'kit', 'chip'][i]
    : b.y < -35
      ? 'blackbox'
      : b.x < -35
        ? 'rounds'
        : (b.y > 18 && Math.abs(b.x - 10) < 3) || (b.x < -25 && b.y < -18)
          ? 'rifle'
          : b.x > 35
            ? 'water'
            : ['food', 'rounds', 'kit', 'water'][i % 4],
)
export const names: Record<string, string> = {
  food: 'Konserve',
  serum: 'Serum',
  battery: 'Telsiz pili',
  kit: 'İlaç',
  pumpgun: 'Pompalı',
  letter: 'Günlük',
  chip: 'Telsiz kartı',
  blackbox: 'Kara kutu',
  water: 'Su',
  rounds: 'Mühimmat',
  rifle: 'Tüfek',
}
const sites = [
  [5.6, -1],
  [-5, 3],
  [11, 5],
  [4, 11],
  [0, -5],
  [-4, 9],
  [5, -10],
  [14.9, 1],
  [-8, 5],
  [-4, -7],
  [-13, -6],
  [-10, -15],
  [-14.5, -10],
  [-20, -14],
  [8, 15],
  [14, 12],
  [16, -9],
  [7, -17],
  [-15, 16],
  [-16, 2],
  [-2, -15],
  [17, -14],
  [16, 18],
  [-6, 15],
  [18, -6],
  [20, -7],
  [15, -11],
  [22, -5],
  [-19, 13],
  [-17, 10],
  [-21, 14],
  [6, 16],
  [13, 15],
  [9, 25],
  [15, 22],
  [-9, 14],
  [-6, 10],
  [-15, 11],
  [-24, -17],
  [-28, -15],
  [-25, 5],
  [25, 15],
  [24, -18],
  [27, -25],
  [5, -25],
  [-15, 25],
  [-25, 25],
  [25, 25],
  [-18, -38],
  [-24, -37],
  [-16, -41],
  [-36, 0],
  [-41, 4],
  [31, -17],
  [25, -21],
  [39, 18],
  [23, 18],
  [-25, -28],
  [-13, -31],
  [-33, -24],
]
function enemy(x: number, y: number, id: number) {
  if (!free(x, y)) {
    outer: for (let r = 0.25; r <= 4; r += 0.25)
      for (let j = 0; j < 16; j++) {
        const a = x + r * Math.cos(j * 0.393),
          b = y + r * Math.sin(j * 0.393)
        if (free(a, b)) {
          x = a
          y = b
          break outer
        }
      }
  }
  return {
    x,
    y,
    hp: id % 6 === 4 ? 4 : 3,
    force: 0,
    push: 0,
    prone: 0,
    stride: 0,
    voice: 1 + (id % 5),
    angle: id * 2.4,
    alert: 0,
    think: (id % 6) * 0.04,
    cool: 0,
    wind: 0,
    stun: 0,
    dead: 0,
    dx: 0,
    dy: 0,
    goal: { x, y },
    pace: 1.13 + (id % 4) * 0.17,
  }
}
export type Enemy = ReturnType<typeof enemy>
export class Game {
  p = spawn()
  hp = 100
  food = 82
  water = 75

  bag = [1, 1, 1]
  claimed: number[] = []
  z = sites.map(([x, y], i) => enemy(x, y, i))
  clock = 0
  alarm = -1
  status: 'live' | 'dead' | 'won' = 'live'
  hit = 0
  cooldown = 0
  action = ''
  facing = 1
  kills = 0
  aim: Point | null = null
  effect: (s: Effect, p?: Point, w?: number) => void = () => {}
  tell: (s: string) => void = () => {}
  private paths = new Streets()
  private nav = 0
  private noise = 0
  constructor() {
    doors.mask = 0
    broken.clear()
    damage.clear()
  }
  route = -1
  get missing() {
    return rooms.findIndex((_, i) => i < 3 && !this.claimed.includes(i))
  }
  get target() {
    const i = this.route >= 0 ? this.route : this.missing
    if (i >= rooms.length) return boxes[i]
    if (i < 0) return exit
    return inside(this.p, rooms[i]) ? boxes[i] : portals[i * 2]
  }
  get task() {
    const i = this.route >= 0 ? this.route : this.missing
    if (i >= rooms.length)
      return lootType[i] === 'blackbox'
        ? 'Helikopter · Kara kutu'
        : boxes[i].x < -35
          ? 'Tank · Mühimmat'
          : 'Çadır kent · Tüfek'
    if (i >= 0) return rooms[i].name + ' · ' + rooms[i].item
    if (this.alarm < 0) return 'Telsizi çalıştır'
    return this.alarm > 0 ? 'Dayan · ' + Math.ceil(this.alarm) + ' sn' : 'Tahliye noktasına dön'
  }
  get near() {
    const p = this.p
    if (this.missing < 0 && distance(p, exit) < 2 && this.alarm <= 0)
      return { label: this.alarm < 0 ? 'Çağrı yap' : 'Tahliye', idx: -1 }
    let best = 1.65,
      idx = -1
    for (let i = 0; i < boxes.length; i++) {
      const a = boxes[i],
        d = distance(p, a)
      if (
        d < best &&
        !this.claimed.includes(i) &&
        sight(p, a, i < rooms.length ? undefined : props.find((o) => o === a))
      ) {
        best = d
        idx = i
      }
    }
    if (idx >= 0)
      return {
        label: idx < rooms.length ? rooms[idx].item + ' al' : names[lootType[idx]] + ' al',
        idx: idx + 32,
      }
    best = 1.82
    for (let i = 0; i < portals.length; i++) {
      if (i % 2 && doors.mask & (1 << i)) continue
      const d = distance(p, portals[i])
      if (d < best) {
        best = d
        idx = i
      }
    }
    if (idx < 0) return null
    return { label: idx % 2 ? 'Camı kır' : doors.mask & (1 << idx) ? 'Kapıyı kapat' : 'Kapıyı aç', idx }
  }
  interact() {
    const near = this.near
    if (!near || this.status !== 'live') return
    const i = near.idx
    if (i === -1) {
      if (this.alarm === 0) {
        this.status = 'won'
        this.effect('loot')
        return
      }
      this.route = -1
      this.alarm = 15
      for (const [x, y] of [
        [-21, -15],
        [-15, -21],
        [-9, -15],
        [-15, -9],
      ])
        this.z.push(enemy(x, y, this.z.length))
      this.sound(25)
      this.effect('siren')
      this.tell('Sinyal gönderildi! 15 sn hayatta kal.')
    } else if (i < 32) {
      if (doors.mask & (1 << i)) {
        const a = portals[i]
        if (
          [this.p, ...this.z.filter((e) => e.hp > 0)].some(
            (p) => Math.abs(p.x - a.x) < 1 && Math.abs(p.y - a.y) < 0.38,
          )
        )
          return this.tell('Eşikten uzaklaş')
      }
      doors.mask ^= 1 << i
      if (i % 2) this.fx('glass', portals[i], this.heading)
      this.sound(i % 2 ? 12 : 3)
      this.effect(i % 2 ? 'glass' : 'door')
      this.tell(i % 2 ? 'Cam kırıldı! Ses duyuldu.' : doors.mask & (1 << i) ? 'Kapı açık' : 'Kapı kapalı')
    } else {
      const n = i - 32
      this.claimed.push(n)
      if (this.route === n) this.route = -1
      const loot =
        n === 0
          ? [2, 2, 0, 2]
          : n === 1
            ? [0, 1, 2, 2]
            : n === 2
              ? [1, 0, 0, 6]
              : n < rooms.length
                ? [0, 1, n === 6 ? 4 : 0, 3]
                : lootType[n] === 'food'
                  ? [2, 0, 0, 0]
                  : lootType[n] === 'kit'
                    ? [0, 0, 2, 0]
                    : lootType[n] === 'water'
                      ? [0, 2, 0, 0]
                      : [0, 0, 0, 6]
      for (let j = 0; j < 3; j++) this.bag[j] += loot[j]
      this.reserve[3] += loot[3]
      let reward = n === 0 ? 1 : n === 3 ? 2 : n === 4 ? 4 : 0
      const b = boxes[n]
      if (n >= rooms.length) {
        if (lootType[n] === 'rifle') reward = 5
        if (lootType[n] === 'blackbox')
          this.journal.push(
            'Uçuş verisi · Kanal 07 — İniş emri kalkıştan önce verilmiş. Kule bizi bekliyordu.',
          )
        if (b.x < -8 && b.y > 8) this.reserve[4] += 3
        if (b.y > 15 || b.x > 15) this.reserve[5] += 6
      }
      if (n === 3) this.bag[2] += 3
      if (reward) {
        this.owned[reward] = true
        if (reward > 2) {
          this.mag[reward] = weapons[reward].cap
          this.reserve[reward] += weapons[reward].cap
        }
      }
      if (n < notes.length) this.journal.push(notes[n])
      this.tell(
        (n < rooms.length ? rooms[n].item : names[lootType[n]]) +
          (loot[3] ? ' · +' + loot[3] + ' mermi' : ' alındı') +
          (reward ? ' · ' + weapons[reward].name : '') +
          (n < notes.length ? ' · Çantada yeni not' : ''),
      )
      this.effect('loot')
      this.sound(4)
    }
  }
  use(i: number) {
    if (!this.bag[i] || this.status !== 'live') return
    const attr = (['food', 'water', 'hp'] as const)[i]
    if (this[attr] >= 100) return
    this[attr] = Math.min(100, this[attr] + (i === 2 ? 42 : 50))
    this.bag[i]--
    this.effect('loot')
  }
  sound(radius: number) {
    for (const e of this.z)
      if (e.hp > 0 && distance(e, this.p) < radius) {
        e.goal = { ...this.p }
        e.alert = Math.max(e.alert, 4)
        e.think = 0
      }
  }
  melee = 0
  firearm = 3
  held = 0
  owned = [true, false, false, true, false, false]
  mag = [0, 0, 0, 6, 0, 0]
  reserve = [0, 0, 0, 6, 0, 0]
  get ammo() {
    return this.mag[this.firearm]
  }
  stamina = 100
  tired = false
  heading = -Math.PI / 2
  swingAt = 0
  duration = 0
  kick = 0
  flash = 0
  foot = 0
  nextFoot = 1
  down = 0
  sprint = false
  journal: string[] = []
  flames = fires.map((p) => ({ ...p, age: 0, level: 0 }))
  ash: Point[] = []
  fireTick = 0
  fx: (kind: string, p: Point, angle: number) => void = () => {}
  select(id: number) {
    if (!this.owned[id] || this.cooldown > 0) return false
    if (id < 3) this.melee = id
    else this.firearm = id
    this.held = id
    return true
  }
  reload() {
    const w = this.firearm,
      weapon = weapons[w]
    if (this.cooldown > 0 || this.status !== 'live' || this.ammo === weapon.cap) return
    if (!this.reserve[w]) {
      this.tell('Yedek mühimmat yok')
      this.effect('dry')
      return
    }
    this.held = w
    this.action = 'reload'
    this.cooldown = this.duration = weapon.reload
    this.effect('reload', this.p, w)
  }
  attack(gun: boolean) {
    if (this.status !== 'live' || this.cooldown > 0) return
    const w = gun ? this.firearm : this.melee,
      a = weapons[w]
    if (gun && !this.ammo) {
      this.reload()
      this.cooldown ||= 0.32
      return
    }
    if (!gun && this.stamina < a.cost) {
      this.tell('Soluklan')
      this.cooldown = 0.2
      return
    }
    this.held = w
    this.stamina -= a.cost
    this.action = gun ? 'shot' : 'swing'
    this.cooldown = this.duration = a.time
    const facing = this.heading
    let best = Infinity
    if (opt.auto)
      for (const e of this.z) {
        if (e.hp <= 0) continue
        const d = distance(e, this.p)
        const delta = Math.atan2(e.y - this.p.y, e.x - this.p.x) - facing
        const score = d + (1 - Math.cos(delta)) * (gun ? 0.82 : 0.32) - (e.wind > 0 ? 0.55 : 0)
        if (d <= a.range && score < best && sight(this.p, e)) {
          best = score
          this.heading = Math.atan2(e.y - this.p.y, e.x - this.p.x)
        }
      }
    this.facing = Math.cos(this.heading) > Math.sin(this.heading) ? 1 : -1
    if (!gun) {
      this.swingAt = a.delay
      this.effect('swing', this.p, w)
      return
    }
    this.mag[w]--
    this.effect('shot', this.p, w)
    this.kick = w === 4 ? 6 : 3
    this.flash = 0.092
    this.fx('shell', this.p, this.heading)
    this.strike()
  }
  breakAt(p: (typeof props)[number], angle: number) {
    if (p.kind === 'window' && p.gate !== undefined) {
      doors.mask |= 1 << p.gate
      this.fx('glass', p, angle)
      this.effect('glass', p)
      this.sound(12)
    } else if (woods.includes(p)) {
      const n = (damage.get(p) || 0) + (this.held === 1 || this.held === 2 || this.held === 4 ? 2 : 1)
      damage.set(p, n)
      if (n >= 3) broken.add(p)
      this.effect('wood', p)
      this.fx('wood', p, angle)
    } else {
      this.fx('spark', p, angle)
      this.effect('metal', p)
    }
  }
  private strike() {
    const w = this.held,
      a = weapons[w],
      gun = w >= 3
    this.sound(a.noise)
    const targets: Enemy[] = []
    for (const e of this.z) {
      if (e.hp <= 0) continue
      const dx = e.x - this.p.x,
        dy = e.y - this.p.y,
        d = Math.hypot(dx, dy)
      if (d > a.range) continue
      const cos = (dx * Math.cos(this.heading) + dy * Math.sin(this.heading)) / (d || 1)
      if ((d < 0.22 || cos >= Math.cos(a.arc + Math.atan(0.32 / d))) && sight(this.p, e)) targets.push(e)
    }
    targets.sort((x, y) => distance(x, this.p) - distance(y, this.p))
    let count = 0
    for (const e of targets) {
      const angle = Math.atan2(e.y - this.p.y, e.x - this.p.x),
        counter = e.wind > 0
      e.hp -= count > 0 && w === 0 ? 1 : w === 4 && distance(e, this.p) > 4 ? 2 : a.power
      e.wind = 0
      e.cool = 1.12
      e.stun = counter ? 1.1 : w === 1 ? 0.54 : 0.78
      e.push = angle
      e.force = counter ? 8 : w === 0 || w === 4 ? 6 : 3
      e.dx = e.dy = 0
      e.think = 0
      if (counter || w === 4) {
        e.prone = 1.08
        e.stun = 1.27
      }
      this.fx('blood', e, angle)
      if (e.hp <= 0) {
        this.kills++
        this.effect('down', e, w)
      } else this.effect('hit', e, w)
      if (!gun) this.kick = counter ? 5 : 3
      if (++count >= a.targets) break
    }
    let end: Point = targets[0]
    if (!count) {
      const wall = ray(this.p, this.heading, a.range)
      if (wall) {
        this.breakAt(wall.p, this.heading)
        end = wall
      } else
        end = {
          x: this.p.x + Math.cos(this.heading) * a.range,
          y: this.p.y + Math.sin(this.heading) * a.range,
        }
    }
    this.aim = { x: end.x, y: end.y }
    if (gun) this.fx('trace', this.aim, this.heading)
  }
  private fireStep(dt: number) {
    if ((this.fireTick -= dt) > 0) return
    this.fireTick = 0.42
    const n = this.flames.length
    for (let i = n - 1; i >= 0; i--) {
      const f = this.flames[i],
        d = distance(this.p, f)
      if (d > 13) continue
      f.age += 0.42
      if (
        (f.level
          ? d < 0.59 && sight(this.p, f)
          : f.source === 'window'
            ? Math.abs(this.p.x - f.x) < 0.66 && Math.abs(this.p.y - f.y - 2.5) < 0.31
            : Math.abs(this.p.x - f.x) < 1.3 && Math.abs(this.p.y - f.y - 0.88) < 1.03) &&
        !this.hit
      )
        this.hurt(7)
      for (const e of this.z)
        if (e.hp > 0 && distance(f, e) < 0.64 && sight(e, f)) {
          e.hp--
          e.wind = 0
          e.stun = 0.5
          if (e.hp <= 0) this.kills++
        }
      if (f.age >= 9 && f.age < 9.42 && f.level < 2 && this.flames.length < fires.length + 8) {
        const a = i * 2.3 + f.level
        const x = f.x + (f.level ? Math.cos(a) * 0.92 : f.source === 'window' ? 0 : 1.28),
          y = f.y + (f.level ? Math.sin(a) * 0.92 : f.source === 'window' ? 2.63 : 0.8)
        if (free(x, y) && !rooms.some((r) => inside({ x, y }, r)))
          this.flames.push({ x, y, age: 0, level: f.level + 1 })
      }
      if (f.level && f.age > 22) {
        this.ash.push({ x: f.x, y: f.y })
        this.flames.splice(i, 1)
        if (this.ash.length > 32) this.ash.shift()
      }
    }
  }
  hurt(n: number) {
    if (this.status !== 'live') return
    this.hp = Math.max(0, this.hp - n)
    this.hit = 0.79
    this.kick = 4
    this.fx('blood', this.p, this.heading + Math.PI)
    this.effect('hurt')
    if (!this.hp) this.status = 'dead'
  }
  step(dt: number, x: number, y: number, run: boolean) {
    if (this.status === 'dead') this.down += dt
    if (this.status !== 'live') return
    this.clock += dt
    this.hit = Math.max(0, this.hit - dt)
    this.cooldown = Math.max(0, this.cooldown - dt)
    this.flash = Math.max(0, this.flash - dt)
    this.kick = Math.max(0, this.kick - dt * 30)
    if (this.swingAt > 0 && (this.swingAt -= dt) <= 0) this.strike()
    if (this.action === 'reload') {
      if (this.cooldown <= 0.32 && this.cooldown + dt > 0.32) this.effect('click')
      if (!this.cooldown) {
        const w = this.firearm,
          n = Math.min(weapons[w].cap - this.ammo, this.reserve[w])
        this.mag[w] += n
        this.reserve[w] -= n
      }
    }
    if (!this.cooldown) this.action = ''
    this.fireStep(dt)
    if (this.stamina > 26) this.tired = false
    const sprint = run && !!(x || y) && this.water > 0 && !this.tired && this.action !== 'swing'
    this.sprint = sprint
    const ox = this.p.x,
      oy = this.p.y
    move(this.p, x, y, dt * (this.hp < 30 ? 0.78 : 1) * (this.action === 'swing' ? 0.55 : 1), sprint)
    const moved = Math.hypot(this.p.x - ox, this.p.y - oy)
    this.foot += moved
    if (this.foot >= this.nextFoot) {
      this.nextFoot = this.foot + (sprint ? 1.21 : 0.91)
      this.effect('step', this.p, sprint ? 1 : 0)
    }
    if ((x || y) && !this.action) this.heading = Math.atan2(y - x * 0.5, y + x * 0.5)
    this.stamina = Math.min(
      100,
      Math.max(0, this.stamina + (sprint ? -15 : this.action === 'swing' ? 0 : 19) * dt),
    )
    if (this.stamina < 1) this.tired = true
    if (x && !this.action) this.facing = Math.sign(x)
    this.food = Math.max(0, this.food - dt * (sprint ? 0.56 : 0.25))
    this.water = Math.max(0, this.water - dt * (sprint ? 1 : 0.4))
    if (this.water <= 20 && this.water + dt * (sprint ? 1 : 0.4) > 20) this.tell('Su azalıyor · Çantayı aç')
    if (this.food <= 20 && this.food + dt * (sprint ? 0.56 : 0.25) > 20) this.tell('Acıktın · Çantayı aç')
    if ((!this.food || !this.water) && this.hit === 0) this.hurt(1)
    if (this.alarm > 0) {
      this.alarm = Math.max(0, this.alarm - dt)
      if (!this.alarm) {
        this.tell('Tahliye hazır! Telsize dön.')
        this.effect('siren')
      }
    }
    this.noise -= dt
    if (this.noise <= 0 && (sprint || this.alarm > 0)) {
      this.sound(this.alarm > 0 ? 16 : 6)
      this.noise = 0.7
    }
    this.nav -= dt
    if (this.nav <= 0 && this.z.some((e) => e.hp > 0 && e.alert > 0)) {
      this.paths.rebuild(this.p)
      this.nav = 0.36
    }
    for (let i = 0; i < this.z.length; i++) {
      const e = this.z[i]
      if (e.force > 0.05) {
        for (let j = 0; j < 5; j++)
          slide(e, (Math.cos(e.push) * dt * e.force) / 5, (Math.sin(e.push) * dt * e.force) / 5)
        e.force *= Math.exp(-6 * dt)
      }
      e.prone = Math.max(0, e.prone - dt)
      if (e.hp <= 0) {
        e.dead += dt
        continue
      }
      e.cool -= dt
      e.stun -= dt
      e.alert = Math.max(0, e.alert - dt)
      if (e.stun > 0) continue
      const dx = this.p.x - e.x,
        dy = this.p.y - e.y,
        d2 = dx * dx + dy * dy
      if (d2 > 225 && !e.alert) continue
      if (d2 < 55 && e.alert && (e.voice -= dt) <= 0) {
        this.effect('growl', e)
        e.voice = 4 + (i % 6)
      }
      if (e.wind > 0) {
        e.wind = Math.max(0, e.wind - dt)
        if (!e.wind && d2 < 1.65 && !this.hit && sight(e, this.p)) this.hurt(16)
        continue
      }
      e.think -= dt
      if (e.think <= 0) {
        e.think = 0.16 + (i % 5) * 0.027
        const sees =
          d2 < 52 &&
          (e.alert > 0 || d2 < 7 || dx * Math.cos(e.angle) + dy * Math.sin(e.angle) > 0.27 * Math.sqrt(d2)) &&
          sight(e, this.p)
        if (sees) {
          e.alert = 4.5
          e.goal = { ...this.p }
        }
        if (d2 < 0.98 && sees && e.cool <= 0) {
          e.wind = 0.47 + (i % 5) * 0.055
          this.effect('bite', e)
          e.cool = 1.55
          continue
        }
        let vx = 0,
          vy = 0
        if (e.alert > 0) {
          const dest = !sees && distance(e.goal, this.p) < 1.8 ? this.paths.steer(e, e.goal) : e.goal
          vx = dest.x - e.x
          vy = dest.y - e.y
          if (d2 < 0.48 && sees) vx = vy = 0
          if (vx || vy) e.angle = Math.atan2(vy, vx)
        } else {
          e.angle += Math.sin(this.clock * 0.8 + i) * 0.16
          if (d2 < 100) {
            vx = Math.cos(e.angle)
            vy = Math.sin(e.angle)
          }
        }
        const speed = (e.alert ? e.pace : 0.28) / (Math.hypot(vx, vy) || 1)
        e.dx = vx * speed
        e.dy = vy * speed
        for (let j = 0; j < i; j++) {
          const b = this.z[j],
            a = e.x - b.x,
            c = e.y - b.y
          if (b.hp > 0 && a * a + c * c < 0.38) {
            e.dx += a * 2
            e.dy += c * 2
          }
        }
      }
      const beforeX = e.x,
        beforeY = e.y
      slide(e, e.dx * dt, e.dy * dt)
      e.stride += Math.hypot(e.x - beforeX, e.y - beforeY)
    }
  }
  save() {
    return JSON.stringify({
      p: this.p,
      hp: this.hp,
      food: this.food,
      water: this.water,
      route: this.route,
      mag: this.mag,
      reserve: this.reserve,
      owned: this.owned,
      melee: this.melee,
      firearm: this.firearm,
      stamina: this.stamina,
      journal: this.journal,
      flames: this.flames,
      ash: this.ash,
      wood: woods.map((p) => damage.get(p) || 0),
      bag: this.bag,
      claimed: this.claimed,
      z: this.z,
      clock: this.clock,
      alarm: this.alarm,
      kills: this.kills,
      mask: doors.mask,
    })
  }
  restore(data: string) {
    const v = JSON.parse(data)
    if (
      !Array.isArray(v.z) ||
      v.z.length < sites.length ||
      !v.hp ||
      !Array.isArray(v.claimed) ||
      !Array.isArray(v.bag)
    )
      throw Error()
    doors.mask = v.mask
    broken.clear()
    damage.clear()
    woods.forEach((p, i) => {
      if (v.wood[i]) damage.set(p, v.wood[i])
      if (v.wood[i] >= 3) broken.add(p)
    })
    if (!free(v.p.x, v.p.y)) {
      doors.mask = 0
      broken.clear()
      damage.clear()
      throw Error()
    }
    this.p = v.p
    this.hp = v.hp
    this.food = v.food
    this.water = v.water
    this.route = v.route ?? -1
    this.mag = v.mag
    this.reserve = v.reserve
    this.owned = v.owned
    this.melee = v.melee
    this.firearm = v.firearm
    this.held = this.melee
    this.stamina = v.stamina
    this.journal = v.journal
    this.flames = v.flames
    this.ash = v.ash
    this.bag = v.bag
    this.claimed = v.claimed
    this.z = v.z
    this.clock = v.clock
    this.alarm = v.alarm
    this.kills = v.kills
  }
}
