import assert from 'node:assert/strict'
import test from 'node:test'
import { Game, boxes, weapons } from '../src/game'
import { opt } from '../src/options'
import { free, doors, woods, broken, damage, rooms, distance, props } from '../src/world'
const ticks = (g: Game, n: number) => {
  for (let i = 0; i < n; i++) g.step(0.05, 0, 0, false)
}
test('Zamanında darbe ısırığı keser, geri iter, zombi kalkana kadar hasar veremez', () => {
  const g = new Game(),
    e = g.z[0]
  g.z.length = 1
  Object.assign(e, { x: 5, y: 4.2, wind: 0.31 })
  g.attack(false)
  ticks(g, 3)
  assert.ok(e.wind > 0)
  ticks(g, 1)
  assert.equal(e.wind, 0)
  assert.ok(e.prone > 0 && e.stun > 1)
  ticks(g, 18)
  assert.ok(distance(g.p, e) > 1.5)
  assert.equal(g.hp, 100)
  ticks(g, 10)
  assert.equal(e.prone, 0)
})
test('Koni ve menzil, kapalı otomatik nişan, balta ve levye', () => {
  const g = new Game(),
    e = g.z[0]
  g.z.length = 1
  Object.assign(e, { x: 5, y: 4, stun: 5 })
  opt.auto = 0
  g.heading = Math.PI / 2
  g.attack(false)
  ticks(g, 14)
  assert.equal(e.hp, 3)
  opt.auto = 1
  g.owned.fill(true)
  g.select(1)
  g.attack(false)
  ticks(g, 9)
  assert.equal(e.hp, 1)
  g.select(2)
  g.attack(false)
  ticks(g, 6)
  assert.equal(g.kills, 1)
  assert.ok(g.stamina < 100)
})
test('Şarjör sadece animasyon sonunda dolar ve fişek sayısı korunur', () => {
  const g = new Game()
  g.z.length = 0
  g.attack(true)
  ticks(g, 9)
  g.reload()
  ticks(g, 16)
  assert.equal(g.ammo, 5)
  g.attack(true)
  ticks(g, 12)
  assert.equal(g.ammo, 6)
  assert.equal(g.reserve[3], 5)
  g.owned.fill(true)
  for (const i of [4, 5]) {
    g.select(i)
    g.reserve[i] = 20
    g.reload()
    ticks(g, 46)
    assert.equal(g.ammo, weapons[i].cap)
    assert.equal(g.ammo + g.reserve[i], 20)
  }
})
test('Pompalı birden çok hedefi vurur, duvarın arkasına geçmez', () => {
  const g = new Game()
  g.p = { x: -1, y: 2.7 }
  g.owned[4] = true
  g.select(4)
  g.mag[4] = 2
  g.z.length = 3
  for (const [i, e] of g.z.entries()) Object.assign(e, { x: -1 + i * 0.09, y: i === 2 ? 0.3 : 1.6 })
  g.attack(true)
  assert.equal(g.kills, 2)
  assert.equal(g.z[2].hp, 3)
})
test('Kırık palet ve cam, açık silahlar ve görev işareti kayıttan döner', () => {
  const g = new Game(),
    p = woods.find((p) => p.kind === 'pallet')!
  g.p = { x: p.x, y: p.y - 1 }
  assert.ok(free(g.p.x, g.p.y))
  for (let i = 0; i < 3; i++) g.breakAt(p, 0)
  assert.ok(broken.has(p) && free(p.x, p.y))
  g.breakAt(
    props.find((p) => p.gate === 1)!,
    0,
  )
  g.owned[1] = true
  g.select(1)
  g.route = 3
  const data = g.save(),
    r = new Game()
  r.restore(data)
  assert.equal(damage.get(p), 3)
  assert.equal(doors.mask, 2)
  assert.equal(r.route, 3)
  assert.equal(r.melee, 1)
})
test('İki ek binanın ve kampın ödülleri alınabilir', () => {
  const g = new Game()
  for (const i of [3, 4]) {
    g.p = { x: rooms[i].x, y: rooms[i].y }
    g.interact()
    assert.ok(g.claimed.includes(i))
  }
  const b = boxes.find((b) => b.x > 11 && b.x < 13 && b.y > 20 && b.y < 21)!
  g.p = { x: b.x, y: b.y + 1 }
  assert.ok(free(g.p.x, g.p.y))
  g.interact()
  assert.ok(g.owned[2] && g.owned[4] && g.owned[5])
  assert.equal(g.missing, 0)
})
test('Yangın yayılımı sınırlı ve uzak yangınlar uyur', () => {
  const g = new Game()
  g.z.length = 0
  const initial = g.flames.length
  ticks(g, 250)
  assert.ok(g.flames.some((f) => f.level > 0))
  assert.ok(g.flames.some((f) => f.age === 0))
  ticks(g, 800)
  assert.ok(g.ash.length && g.flames.length <= initial + 8)
})
test('Sekiz iç mekân ve tüm dış ganimetler erişilebilir, kayıt tekrar ödül vermez', () => {
  const g = new Game()
  doors.mask = 65535
  const reachable = new Set([5000 + 20 * 400 + 20]),
    queue = [g.p]
  const index = (x: number, y: number) => 5000 + Math.round(x * 4) * 400 + Math.round(y * 4)
  for (let n = 0; n < queue.length; n++) {
    const p = queue[n]
    for (const [dx, dy] of [
      [0.25, 0],
      [-0.25, 0],
      [0, 0.25],
      [0, -0.25],
    ]) {
      const x = p.x + dx,
        y = p.y + dy,
        k = index(x, y)
      if (!reachable.has(k) && free(x, y)) {
        reachable.add(k)
        queue.push({ x, y })
      }
    }
  }
  assert.ok(queue.length / 16 > 5900)
  for (const [i, b] of boxes.entries()) {
    const point = queue.find((p) => {
      if (distance(p, b) > 1.3) return false
      g.p = p
      return g.near?.idx === 32 + i
    })
    assert.ok(point, 'ganimet ' + i)
    g.interact()
    assert.ok(g.claimed.includes(i))
  }
  const data = g.save(),
    r = new Game()
  r.restore(data)
  assert.deepEqual(r.claimed, g.claimed)
  assert.equal(r.claimed.length, boxes.length)
  assert.ok(r.owned.every(Boolean))
  assert.equal(r.journal.length, 9)
})
test('Beş dakikalık hızlandırılmış çatışmada yangın ve kayıt sınırları korunur', () => {
  const g = new Game()
  const n = g.flames.length
  for (let i = 0; i < 9000; i++) {
    if (i % 120 === 0) {
      g.hp = g.food = g.water = 100
      g.reserve[3] = 45
      const e = g.z[(i / 120) % g.z.length]
      if (e.hp <= 0) {
        e.hp = 3
        e.dead = 0
      }
      Object.assign(e, { x: 5, y: 4, alert: 5 })
    }
    if (i % 6 === 0) g.attack(i % 4 === 0)
    g.step(1 / 30, 0, 0, false)
    assert.equal(g.status, 'live')
    assert.ok(g.flames.length <= n + 8 && g.ash.length <= 32)
  }
  assert.ok(g.clock >= 299.98 && g.kills > 0)
  assert.ok(g.z.every((e) => Number.isFinite(e.x + e.y)))
  const data = g.save(),
    copy = new Game()
  copy.restore(data)
  assert.deepEqual(copy.ash, g.ash)
  assert.equal(copy.kills, g.kills)
  assert.equal(copy.z.length, g.z.length)
})
