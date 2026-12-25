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
const pickups = rooms.map((r) => ({ x: r.x + 0.45, y: r.y - 0.74 }))
export const boxes = [...pickups, ...props.filter((p) => p.kind === 'crate')]
const sites = [
  [5.6, -1],
  [-5, 3],
  [11, 5],
  [4, 11],
  [0, -5],
  [-4, 9],
  [5, -10],
  [13, 1],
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
]
function enemy(x: number, y: number, id: number) {
  return {
    x,
    y,
    hp: 3,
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
  ammo = 6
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
  effect: (s: Effect) => void = () => {}
  tell: (s: string) => void = () => {}
  private paths = new Streets()
  private nav = 0
  private noise = 0
  constructor() {
    doors.mask = 0
  }
  get missing() {
    return rooms.findIndex((_, i) => !this.claimed.includes(i))
  }
  get target() {
    const i = this.missing
    if (i < 0) return exit
    return inside(this.p, rooms[i]) ? boxes[i] : portals[i * 2]
  }
  get task() {
    const i = this.missing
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
        sight(p, a, i < 3 ? undefined : props.find((o) => o === a))
      ) {
        best = d
        idx = i
      }
    }
    if (idx >= 0) return { label: idx < 3 ? rooms[idx].item + ' al' : 'Sandığı aç', idx: idx + 10 }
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
    } else if (i < 10) {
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
      this.sound(i % 2 ? 12 : 3)
      this.effect(i % 2 ? 'glass' : 'door')
      this.tell(
        i % 2 ? 'Cam kırıldı! Ses duyuldu.' : doors.mask & (1 << i) ? 'Kapı açık' : 'Kapı kapalı',
      )
    } else {
      const n = i - 10
      this.claimed.push(n)
      const loot =
        n === 0
          ? [2, 2, 0, 2]
          : n === 1
            ? [0, 1, 2, 2]
            : n === 2
              ? [1, 0, 0, 6]
              : [+(n % 2 === 0), 1, +(n % 3 === 0), 3]
      for (let j = 0; j < 3; j++) this.bag[j] += loot[j]
      this.ammo += loot[3]
      this.tell((n < 3 ? rooms[n].item + ' alındı' : 'Sandık açıldı') + ' · +' + loot[3] + ' mermi')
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
  attack(gun: boolean) {
    if (this.status !== 'live' || this.cooldown > 0) return
    if (gun && !this.ammo) {
      this.effect('dry')
      this.tell('Mermi yok')
      this.cooldown = 0.35
      return
    }
    this.cooldown = gun ? 0.42 : 0.55
    this.action = gun ? 'shot' : 'swing'
    if (gun) this.ammo--
    this.effect(gun ? 'shot' : 'swing')
    this.sound(gun ? 15 : 3.5)
    let nearest = gun ? 8 : 1.68,
      enemy: Enemy | undefined
    for (const e of this.z) {
      const d = distance(this.p, e)
      if (e.hp > 0 && d < nearest && sight(this.p, e)) {
        nearest = d
        enemy = e
      }
    }
    this.aim = enemy ? { x: enemy.x, y: enemy.y } : null
    if (!enemy) return
    const dx = enemy.x - this.p.x,
      dy = enemy.y - this.p.y
    this.facing = dx > dy ? 1 : -1
    enemy.hp -= gun ? 3 : 2
    enemy.wind = 0
    enemy.stun = 0.32
    enemy.cool = 0.55
    for (let i = 0; i < 3; i++) slide(enemy, (0.11 * dx) / (nearest || 1), (0.11 * dy) / (nearest || 1))
    if (enemy.hp <= 0) {
      this.kills++
      this.effect('down')
    } else this.effect('hit')
  }
  hurt(n: number) {
    this.hp = Math.max(0, this.hp - n)
    this.hit = 0.55
    this.effect('hurt')
    if (!this.hp) this.status = 'dead'
  }
  step(dt: number, x: number, y: number, run: boolean) {
    if (this.status !== 'live') return
    this.clock += dt
    this.hit = Math.max(0, this.hit - dt)
    this.cooldown = Math.max(0, this.cooldown - dt)
    if (this.cooldown === 0) this.action = ''
    const sprint = run && !!(x || y) && this.water > 0
    move(this.p, x, y, dt, sprint)
    if (x && this.cooldown < 0.23) this.facing = Math.sign(x)
    this.food = Math.max(0, this.food - dt * (sprint ? 0.56 : 0.25))
    this.water = Math.max(0, this.water - dt * (sprint ? 1 : 0.4))
    if (this.water <= 20 && this.water + dt * (sprint ? 1 : 0.4) > 20)
      this.tell('Su azalıyor · Çantayı aç')
    if (this.food <= 20 && this.food + dt * (sprint ? 0.56 : 0.25) > 20)
      this.tell('Acıktın · Çantayı aç')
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
          (e.alert > 0 ||
            d2 < 7 ||
            dx * Math.cos(e.angle) + dy * Math.sin(e.angle) > 0.27 * Math.sqrt(d2)) &&
          sight(e, this.p)
        if (sees) {
          e.alert = 4.5
          e.goal = { ...this.p }
        }
        if (d2 < 0.98 && sees && e.cool <= 0) {
          e.wind = 0.4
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
      slide(e, e.dx * dt, e.dy * dt)
    }
  }
  save() {
    return JSON.stringify({
      p: this.p,
      hp: this.hp,
      food: this.food,
      water: this.water,
      ammo: this.ammo,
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
    if (!free(v.p.x, v.p.y)) throw Error()
    this.p = v.p
    this.hp = v.hp
    this.food = v.food
    this.water = v.water
    this.ammo = v.ammo
    this.bag = v.bag
    this.claimed = v.claimed
    this.z = v.z
    this.clock = v.clock
    this.alarm = v.alarm
    this.kills = v.kills
  }
}
