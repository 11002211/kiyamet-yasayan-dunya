import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game, boxes } from '../src/game'
import { distance, doors, exit, free, portals, rooms, sight } from '../src/world'
import { Streets } from '../src/path'
test('Kapı görüşü ve hasarı engeller, kırık cam geçit olur', () => {
  const g = new Game()
  g.z.length = 1
  const e = g.z[0]
  g.p = { x: -1, y: 1.8 }
  e.x = -1
  e.y = 0.2
  assert.equal(sight(e, g.p), false)
  g.attack(true)
  assert.equal(e.hp, 3)
  assert.ok(e.alert > 0)
  g.interact()
  assert.ok(free(-1, 1))
  assert.ok(sight(e, g.p))
  g.cooldown = 0
  g.attack(true)
  assert.equal(g.kills, 1)
  assert.equal(g.ammo, 4)
  g.p = { x: 1.8, y: -1 }
  assert.equal(free(1, -1), false)
  g.interact()
  assert.ok(free(1, -1))
  assert.equal(doors.mask, 3)
})
test('Görüş, ses, saldırı hazırlığı, hasar ve ölüm', () => {
  const g = new Game()
  g.z.length = 1
  const e = g.z[0]
  e.x = 5
  e.y = 1
  e.angle = -Math.PI / 2
  g.step(0.05, 0, 0, false)
  assert.equal(e.alert, 0)
  e.angle = Math.PI / 2
  e.think = 0
  g.step(0.05, 0, 0, false)
  assert.ok(e.alert)
  e.angle = -Math.PI / 2
  e.alert = 0
  g.sound(6)
  assert.ok(e.alert > 0)
  for (let i = 0; i < 220 && e.wind === 0; i++) g.step(0.05, 0, 0, false)
  assert.ok(e.wind > 0)
  assert.equal(g.hp, 100)
  for (let i = 0; i < 300; i++) g.step(0.05, 0, 0, false)
  assert.equal(g.status, 'dead')
})
test('Yakın vuruş, bekleme süresi, sargı ve kayıt', () => {
  const g = new Game(),
    e = g.z[0]
  e.x = 5
  e.y = 4
  g.attack(false)
  g.attack(false)
  assert.equal(e.hp, 3)
  g.step(0.1, 0, 0, false)
  g.step(0.1, 0, 0, false)
  assert.equal(e.hp, 1)
  g.hurt(16)
  g.use(2)
  assert.equal(g.hp, 100)
  assert.equal(g.bag[2], 0)
  g.cooldown = 0
  g.attack(false)
  g.step(0.1, 0, 0, false)
  g.step(0.1, 0, 0, false)
  assert.equal(g.kills, 1)
  g.p = { x: -1, y: 1.6 }
  g.interact()
  const data = g.save(),
    r = new Game()
  r.restore(data)
  assert.equal(r.kills, 1)
  assert.equal(doors.mask, 1)
  assert.ok(free(r.p.x, r.p.y))
})
test('Yürüyerek üç dükkân, tek seferlik yağma, çağrı ve tahliye', () => {
  const g = new Game(),
    path = new Streets()
  assert.ok(g.z.every((e) => free(e.x, e.y)))
  const walk = (x: number, y: number) => {
    const target = { x, y }
    path.rebuild(target)
    for (let i = 0; i < 1200 && distance(g.p, target) > 0.24; i++) {
      const n = path.steer(g.p, target),
        dx = n.x - g.p.x,
        dy = n.y - g.p.y
      const sx = dx - dy,
        sy = (dx + dy) / 2,
        r = Math.hypot(sx, sy) || 1
      if (g.z.some((e) => e.hp > 0 && distance(e, g.p) < 1.5)) g.attack(false)
      g.step(0.035, sx / r, sy / r, true)
    }
    assert.ok(distance(g.p, target) < 0.25, JSON.stringify({ p: g.p, target }))
  }
  for (const [i, r] of rooms.slice(0, 3).entries()) {
    const door = portals[2 * i]
    walk(door.x, door.y + 1)
    assert.equal(g.near?.idx, 2 * i)
    g.interact()
    walk(r.x, r.y)
    assert.ok(distance(g.p, boxes[i]) < 1.6)
    g.interact()
    assert.notEqual(g.near?.idx, 32 + i)
    assert.equal(g.claimed.length, i + 1)
    walk(door.x, door.y + 1)
  }
  walk(exit.x, exit.y)
  g.interact()
  assert.equal(g.alarm, 15)
  assert.equal(g.z.length, 64)
  for (let i = 0; i < 155; i++) {
    if (g.z.some((e) => e.hp > 0 && distance(e, g.p) < 5)) g.attack(true)
    if (g.hp < 60) g.use(2)
    g.step(0.1, 0, 0, false)
  }
  g.interact()
  assert.equal(g.status, 'won')
})
