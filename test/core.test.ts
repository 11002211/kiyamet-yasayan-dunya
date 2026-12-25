import assert from 'node:assert/strict'
import test from 'node:test'
import { spawn, move, iso, free, props, edge } from '../src/world'
import { Meter } from '../src/perf'
test('Ekran yönleri ve koşu', () => {
  for (const [x, y] of [
    [1, 0],
    [0, -1],
    [-1, 1],
  ]) {
    const p = spawn(),
      q = spawn()
    move(p, x, y, 0.1, false)
    move(q, x, y, 0.1, true)
    assert.ok(Math.abs(iso(p).x * y - (iso(p).y - 160) * x) < 0.001)
    assert.ok(Math.hypot(q.x - 5, q.y - 5) > Math.hypot(p.x - 5, p.y - 5))
  }
})
test('Çarpışma hücreleri ve sınırlar', () => {
  for (const obj of props) assert.ok(!free(obj.x, obj.y))
  for (let i = 0; i < 4000; i++) {
    const x = Math.sin(i * 7) * 24,
      y = Math.cos(i * 13) * 24
    const ok =
      Math.max(Math.abs(x), Math.abs(y)) <= edge - 0.29 &&
      !props.some(
        (p) =>
          Math.hypot(
            Math.max(0, Math.abs(x - p.x) - p.w / 2),
            Math.max(0, Math.abs(y - p.y) - p.h / 2),
          ) < 0.29,
      )
    assert.equal(free(x, y), ok)
  }
})
test('Uzun karede duvarın içinden geçiş yok', () => {
  const p = { x: 0, y: 1.6 }
  for (let i = 0; i < 30; i++) move(p, 1, -0.5, 2, true)
  assert.ok(p.y >= 1.37 && p.y < 1.50)
  assert.equal(free(p.x, p.y), true)
})
test('Yüzdelikler, 100 ms sınırı ve sıfırlama', () => {
  const m = new Meter()
  for (let i = 1; i <= 100; i++) m.add(i)
  assert.equal(m.percentile(0.95), 95)
  assert.equal(m.percentile(0.99), 99)
  assert.equal(m.freezes, 1)
  assert.equal(m.fps, 100000 / 5050)
  m.add(12500)
  assert.equal(m.max, 12500)
  assert.equal(m.freezes, 2)
  m.clear()
  assert.equal(m.count + m.max + m.fps + m.freezes + m.percentile(0.99), 0)
})
