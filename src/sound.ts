import type { Effect, Game } from './game'
import { rooms, inside, Point, distance, marks } from './world'
import { opt } from './options'
let ac: AudioContext, noise: AudioBuffer, listener: Game, master: GainNode
let live = false,
  paused = false,
  voices = 0,
  peak = 0,
  last = -1,
  desired = '',
  until = 0,
  fireVolume = 0
const clips: Record<string, AudioBuffer> = {}
const pending = new Set<string>(),
  loops = new Map<string, { src: AudioBufferSourceNode; gain: GainNode; until: number }>()
const recent = new Map<string, number>()
export const audioInfo = { decoded: 0, errors: 0, maxDecode: 0, theme: '', state: 'kapalı' }
function indoor() {
  return live && rooms.some((r) => inside(listener.p, r))
}
async function load(k: string) {
  if (clips[k] || pending.has(k)) return
  pending.add(k)
  const now = performance.now()
  try {
    const raw = atob(document.getElementById('snd-' + k)!.textContent!.trim())
    const bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    clips[k] = await ac.decodeAudioData(bytes.buffer)
    audioInfo.decoded++
    audioInfo.maxDecode = Math.max(audioInfo.maxDecode, performance.now() - now)
  } catch {
    audioInfo.errors++
  } finally {
    pending.delete(k)
  }
}
function mix() {
  if (!ac || ac.state === 'closed') return
  audioInfo.state = ac.state
  if (paused || document.hidden) {
    if (ac.state === 'running') void ac.suspend().catch(() => {})
    return
  }
  if (ac.state === 'suspended') void ac.resume().catch(() => {})
  const t = ac.currentTime
  master.gain.setTargetAtTime(opt.master * 0.009, t, 0.04)
  let mood = 'music'
  if (live) {
    let foes = 0,
      closest = 50
    for (const z of listener.z)
      if (z.hp > 0) {
        const d = distance(z, listener.p)
        closest = Math.min(d, closest)
        if (z.alert && d < 7) foes++
      }
    mood =
      listener.status === 'won' || listener.alarm >= 0
        ? 'rescue'
        : foes >= 3 || listener.hit > 0
          ? 'battle'
          : foes || closest < 3
            ? 'hunt'
            : closest < 7 || indoor()
              ? 'unease'
              : 'quiet'
  }
  if (!opt.score) mood = ''
  else if (opt.score === 1 && live) mood = 'quiet'
  if (mood !== desired && (!mood || mood === 'rescue' || mood === 'battle' || t > until || !live)) {
    desired = mood
    until = t + 2.4
  }
  const targets = new Map<string, number>()
  const music = opt.music * 0.01
  if (desired) {
    if (!clips[desired]) {
      void load(desired)
      if (audioInfo.theme) targets.set(audioInfo.theme, music * 0.32)
    } else {
      targets.set(desired, music * (live ? (desired === 'battle' ? 0.31 : 0.43) : 1))
      audioInfo.theme = desired
    }
  } else audioInfo.theme = ''
  const amb = opt.ambient * 0.01 * (indoor() ? 0.25 : 1)
  targets.set('wind', amb * (opt.weather === 0 ? 0.84 : opt.weather === 1 ? 0.16 : 0.42))
  if (opt.weather === 1) targets.set('storm', amb * 0.82)
  if (live && fireVolume > 0.05) targets.set('blaze', amb * fireVolume * 1.8)
  for (const [k, v] of targets) {
    if (!v) continue
    if (!clips[k]) {
      void load(k)
      continue
    }
    if (!loops.has(k)) {
      const src = ac.createBufferSource(),
        gain = ac.createGain()
      src.buffer = clips[k]
      src.loop = true
      gain.gain.value = 0
      src.connect(gain).connect(master)
      src.start()
      loops.set(k, { src, gain, until: 0 })
    }
  }
  for (const [k, item] of loops) {
    const v = targets.get(k) || 0
    item.gain.gain.setTargetAtTime(v, t, v ? 0.34 : 0.27)
    if (v) item.until = t + 1.6
    if (!v && t >= item.until) {
      item.src.stop()
      item.gain.disconnect()
      loops.delete(k)
      if (!['music', 'wind', 'blaze'].includes(k)) delete clips[k]
    }
  }
}
export function audioState(g: Game, on: boolean, stop = false) {
  listener = g
  live = on
  paused = stop
  mix()
}
export function ambience() {
  if (Math.abs(listener.clock - last) < 0.24) return
  last = listener.clock
  let near = 12
  for (const f of listener.flames) near = Math.min(near, distance(listener.p, f))
  fireVolume = Math.max(0, 1 - near / 10)
  mix()
}
export function unlock() {
  try {
    if (!ac) {
      ac = new AudioContext({ sampleRate: 24000 })
      master = ac.createGain()
      const comp = ac.createDynamicsCompressor()
      comp.threshold.value = -13
      comp.knee.value = 8
      comp.ratio.value = 7
      comp.attack.value = 0.004
      comp.release.value = 0.21
      master.connect(comp).connect(ac.destination)
      noise = ac.createBuffer(1, ac.sampleRate * 0.8, ac.sampleRate)
      const a = noise.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      const order = [
        'bat',
        'pistol',
        'steps',
        'infected',
        'radio',
        'groan',
        'blaze',
        'glass',
        'rack',
        'shotgun',
        'rifle',
      ]
      order.forEach((k, i) => setTimeout(() => void load(k), i * 125))
      setInterval(() => {
        if (!live || listener.status !== 'live') mix()
      }, 350)
      ac.onstatechange = () => {
        audioInfo.state = ac.state
      }
    }
    mix()
  } catch {}
}
const params: Record<Effect, number[]> = {
  shot: [3900, 0.38, 0.54, 147],
  swing: [1360, 0.22, 0.26, 0],
  hit: [630, 0.18, 0.49, 105],
  hurt: [470, 0.33, 0.42, 155],
  loot: [2400, 0.1, 0.1, 610],
  door: [250, 0.25, 0.48, 105],
  glass: [7400, 0.31, 0.26, 0],
  siren: [570, 0.57, 0.12, 780],
  down: [450, 0.36, 0.55, 90],
  dry: [2500, 0.06, 0.12, 0],
  step: [1200, 0.12, 0.13, 103],
  growl: [0, 1, 0.72, 0],
  bite: [0, 0.65, 0.63, 0],
  reload: [1800, 0.18, 0.23, 0],
  click: [3700, 0.12, 0.17, 0],
  wood: [830, 0.27, 0.45, 155],
  metal: [4300, 0.2, 0.16, 740],
}
export function sound(key: Effect, p?: Point, w = 0) {
  if (
    !ac ||
    !noise ||
    ac.state !== 'running' ||
    paused ||
    voices >= 12 ||
    (voices >= 8 && ['step', 'growl'].includes(key)) ||
    !(key === 'siren' ? opt.radio : opt.effects) ||
    !opt.master
  )
    return
  const [hz, len, vol, thud] = params[key],
    t = ac.currentTime
  if (t - (recent.get(key) ?? -5) < (key === 'growl' ? 0.72 : key === 'bite' ? 0.29 : 0.045)) return
  recent.set(key, t)
  const loc = live && listener && p ? listener.p : null
  const dist = loc && p ? distance(loc, p) : 0,
    pan = loc && p ? Math.max(-1, Math.min(1, (p.x - p.y - loc.x + loc.y) * 0.18)) : 0
  const room = indoor(),
    variation = 0.91 + Math.random() * 0.18
  const bus = ac.createGain()
  bus.gain.value = ((key === 'siren' ? opt.radio : opt.effects) * 0.01 * vol) / (1 + dist * 0.26)
  if (ac.createStereoPanner) {
    const stereo = ac.createStereoPanner()
    stereo.pan.value = pan
    bus.connect(stereo).connect(master)
  } else bus.connect(master)
  function source(b: AudioBuffer, rate: number, delay: number, duration: number, start = 0) {
    const src = ac.createBufferSource()
    src.buffer = b
    src.playbackRate.value = rate
    voices++
    src.onended = () => voices--
    src.start(t + delay, start)
    src.stop(t + delay + duration)
    return src
  }
  function burst(freq: number, span: number, gain: number, delay = 0, low = 0) {
    const env = ac.createGain(),
      filter = ac.createBiquadFilter(),
      at = t + delay
    const f = freq * variation * (room ? 0.76 : 1)
    filter.frequency.setValueAtTime(f, at)
    filter.frequency.exponentialRampToValueAtTime(f * 0.19, at + span)
    env.gain.setValueAtTime(gain, at)
    env.gain.exponentialRampToValueAtTime(0.0001, at + span)
    source(noise, 1, delay, span, Math.random() * 0.09)
      .connect(filter)
      .connect(env)
      .connect(bus)
    if (low) {
      const o = ac.createOscillator()
      o.frequency.setValueAtTime(low * variation, at)
      o.frequency.exponentialRampToValueAtTime(low * 0.34, at + span)
      o.connect(env)
      o.start(at)
      o.stop(at + span)
    }
  }
  function sample(k: string, offset: number, duration: number, level = 1, rate = 1, delay = 0) {
    if (!clips[k] || voices >= 12) return false
    const fade = ac.createGain(),
      at = t + delay
    fade.gain.setValueAtTime(level, at)
    fade.gain.setTargetAtTime(0, at + duration * 0.82, 0.019)
    source(clips[k], variation * rate, delay, duration, offset)
      .connect(fade)
      .connect(bus)
    return true
  }
  if (key === 'growl' || key === 'bite') {
    const bite = key === 'bite'
    if (
      !sample(
        'infected',
        bite ? 7.16 : [0.29, 1.22, 3.7, 5.8][Math.floor(Math.random() * 4)],
        bite ? 0.69 : 0.92,
        1.28,
        bite ? 1.07 : 0.86,
      )
    )
      sample('groan', 0.23, 0.9)
    if (Math.random() < 0.4) sample('groan', bite ? 3.41 : 5.38, 0.65, 0.6, 0.93, 0.14)
  } else if (key === 'shot') {
    const k = w === 4 ? 'shotgun' : w === 5 ? 'rifle' : 'pistol'
    if (!sample(k, 0, w === 4 ? 1.9 : 0.65, w === 4 ? 1.05 : 1.65)) burst(hz, 0.19, 0.7, 0, thud)
    sample(k, 0, 0.33, room ? 0.32 : 0.13, 0.87, room ? 0.036 : 0.143)
    burst(630, w === 4 ? 0.43 : 0.23, 0.33, 0, w === 4 ? 97 : 135)
    burst(4200, 0.086, 0.16, 0.25, 3300)
  } else if (key === 'step') {
    const m = p && marks.find((m) => distance(p, m) < 0.95)
    const rubble = m && ['rubble', 'trash'].includes(m.kind),
      wet = m?.kind === 'puddle',
      soil = p && Math.max(Math.abs(p.x), Math.abs(p.y)) > 34
    sample('steps', Math.random() < 0.5 ? 2.93 : 2.45, 0.26, w ? 2.8 : 1.9, room ? 1.23 : soil ? 0.76 : 1)
    burst(wet ? 3500 : room ? 780 : soil ? 520 : hz, len, w ? 1.3 : 0.7, 0, room ? 145 : 78)
    if (rubble) sample('glass', 0.44, 0.24, 0.85)
    if (wet) burst(4300, 0.21, 0.75, 0.05)
  } else if (key === 'swing') burst([980, 1750, 650][w], [0.2, 0.14, 0.3][w], 1)
  else if (key === 'hit' || key === 'down') {
    if (w < 3) sample('bat', Math.random() < 0.62 ? 3.885 : 2.338, 0.29, 1.65, [1, 1.24, 0.79][w])
    burst(hz, len, 0.55, 0, thud)
    if (w === 1) burst(3100, 0.22, 0.32, 0, 660)
    if (w === 2) burst(1200, 0.14, 0.67, 0.015)
    sample('infected', Math.random() < 0.5 ? 0.94 : 7.24, 0.48, 0.58, 0.85)
    if (key === 'down') {
      sample('groan', 3.38, 0.62, 0.63, 0.71, 0.11)
      burst(328, 0.28, 0.66, 0.39, 79)
    }
  } else if (key === 'glass') {
    if (!sample('glass', 0, 1.54, 3.1)) burst(hz, len, 1)
  } else if (key === 'siren') {
    sample('radio', 0.074, 1.3, 2.9)
    burst(500, 0.64, 0.94, 0.11, 715)
  } else if (key === 'reload' || key === 'click') {
    sample('rack', key === 'click' ? 1.91 : 0.07, 0.29, 2.8, w === 4 ? 0.75 : 1)
    burst(hz, len, 0.78)
  } else {
    burst(hz, len, 1, 0, thud)
    if (key === 'wood' || key === 'door') sample('bat', 0.65, 0.21, 1.23, key === 'door' ? 0.54 : 1.1)
  }
}
