import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Input } from '../src/input'
test('İki parmak bağımsız çalışır, iptal ve odak kaybı takılı giriş bırakmaz', () => {
  const node = () =>
    ({
      style: {},
      classList: { add() {}, remove() {} },
      setPointerCapture() {},
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    }) as any
  const elements: Record<string, any> = { run: node(), pad: node(), knob: node() }
  Object.assign(globalThis, { document: { getElementById: (id: string) => elements[id] }, window: {} })
  const input = new Input()
  const { pad, run } = elements
  pad.onpointerdown({ pointerId: 1, clientX: 100, clientY: 50 })
  run.onpointerdown({ pointerId: 2 })
  assert.equal(input.x, 1)
  assert.equal(input.run, true)
  pad.onpointermove({ pointerId: 2, clientX: 0, clientY: 0 })
  assert.equal(input.x, 1)
  run.onpointercancel({ pointerId: 2 })
  assert.equal(input.run, false)
  assert.equal(input.x, 1)
  pad.onlostpointercapture({ pointerId: 1 })
  assert.equal(input.x, 0)
  run.onpointerdown({ pointerId: 3 })
  input.clear()
  assert.equal(input.run, false)
})
