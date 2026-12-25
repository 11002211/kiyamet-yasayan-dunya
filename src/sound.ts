import type { Effect, Game } from './game'
import { rooms, inside, Point, distance, marks } from './world'
import { opt } from './options'
let ac: AudioContext, noise: AudioBuffer, listener: Game
let live = false, paused = false, ready = false, voices = 0
const clips: Record<string, AudioBuffer> = {}
const media = (name: string) => document.getElementById('snd-' + name) as HTMLAudioElement
let last = 0, fireVolume = 0
function mix() {
  for (const k of ['wind', 'blaze', 'music']) {
    const s = media(k)
    s.volume = Math.min(1, opt.master * .0001 * (k === 'music' ? opt.music * (live ? .34 : 1) : opt.ambient * (k === 'wind' ? (indoor() ? .28 : .86) : fireVolume)))
    s.loop = true
    if (paused || document.hidden || !ready || !s.volume) s.pause()
    else if (s.paused) void s.play().catch(() => { })
  }
}
export function audioState(g: Game, on: boolean, stop = false) { listener = g; live = on; paused = stop; mix() }
function indoor() { return listener && live && rooms.some(r => inside(listener.p, r)) }
export function ambience() {
  if (Math.abs(listener.clock - last) < .28) return
  last = listener.clock
  let near = 12
  for (const f of listener.flames) near = Math.min(near, distance(listener.p, f))
  fireVolume = Math.max(0, 1 - near / 10) * (indoor() ? .44 : 1.35)
  mix()
}
export function unlock() {
  try {
    if (!ac) {
      ac = new AudioContext()
      noise = ac.createBuffer(1, ac.sampleRate * .8, ac.sampleRate)
      const a = noise.getChannelData(0)
      for (let i = 0; i < a.length; i++)a[i] = Math.random() * 2 - 1
      for (const k of ['groan', 'guns']) {
        const bytes = Uint8Array.from(atob(media(k).src.split(',')[1]), v => v.charCodeAt(0))
        void ac.decodeAudioData(bytes.buffer).then(b => clips[k] = b).catch(() => { })
      }
      ready = true; mix()
    }
    if (ac.state === 'suspended') void ac.resume().catch(() => { })
  } catch { }
}
const params: Record<Effect, number[]> = {
  shot: [3900, .38, .54, 147], swing: [1360, .22, .26, 0], hit: [630, .18, .49, 105], hurt: [470, .33, .42, 155],
  loot: [2400, .1, .1, 610], door: [250, .25, .48, 105], glass: [7400, .31, .26, 0], siren: [570, .57, .12, 780],
  down: [450, .36, .55, 90], dry: [2500, .06, .12, 0], step: [1200, .12, .13, 103], growl: [0, 1, .72, 0],
  bite: [0, .65, .63, 0], reload: [1800, .18, .23, 0], click: [3700, .12, .17, 0], wood: [830, .27, .45, 155], metal: [4300, .2, .16, 740]
}
export function sound(key: Effect, p?: Point, w = 0) {
  if (!ac || !noise || ac.state !== 'running' || voices > 18 || !opt.effects || !opt.master) return
  const [hz, len, vol, thud] = params[key], t = ac.currentTime
  const loc = live && listener && p ? listener.p : null
  const dist = loc && p ? distance(loc, p) : 0, pan = loc && p ? Math.max(-1, Math.min(1, (p.x - p.y - loc.x + loc.y) * .18)) : 0
  const room = indoor(), variation = .91 + Math.random() * .18
  const bus = ac.createGain()
  bus.gain.value = opt.master * opt.effects * .0001 * vol / (1 + dist * .26)
  if (ac.createStereoPanner) {
    const stereo = ac.createStereoPanner(); stereo.pan.value = pan; bus.connect(stereo).connect(ac.destination)
  } else bus.connect(ac.destination)
  function source(b: AudioBuffer, rate: number, delay: number, duration: number, start = 0) {
    const src = ac.createBufferSource()
    src.buffer = b; src.playbackRate.value = rate; voices++
    src.onended = () => voices--
    src.start(t + delay, start); src.stop(t + delay + duration)
    return src
  }
  function burst(freq: number, span: number, gain: number, delay = 0, low = 0) {
    const env = ac.createGain(), filter = ac.createBiquadFilter(), at = t + delay
    const f = freq * variation * (room ? .76 : 1)
    filter.frequency.setValueAtTime(f, at); filter.frequency.exponentialRampToValueAtTime(f * .19, at + span)
    env.gain.setValueAtTime(gain, at); env.gain.exponentialRampToValueAtTime(.0001, at + span)
    source(noise, 1, delay, span, Math.random() * .09).connect(filter).connect(env).connect(bus)
    if (low) {
      const o = ac.createOscillator()
      o.frequency.setValueAtTime(low * variation, at); o.frequency.exponentialRampToValueAtTime(low * .34, at + span)
      o.connect(env); o.start(at); o.stop(at + span)
    }
  }
  if (key === 'bite' || key === 'growl') {
    const start = key === 'bite' ? (Math.random() < .5 ? 3.38 : 7.42) : [.23, 1.53, 5.3][Math.floor(Math.random() * 3)]
    if (clips.groan) source(clips.groan, variation * (key === 'bite' ? 1 : .82), 0, len, start).connect(bus)
    else burst(240, .46, .45, 0, 114)
  } else if (key === 'shot') {
    const rate = w === 4 ? .7 : w === 5 ? 1.31 : 1
    if (clips.guns) source(clips.guns, rate * variation, 0, .79).connect(bus)
    burst(hz * rate, len / rate, .86, 0, thud * rate); burst(room ? 1100 : 680, .44, .41, room ? .045 : .136)
    if (w === 4) { burst(2300, .13, .41, .4); burst(1600, .12, .54, .57) }
  } else if (key === 'step') {
    const wet = p && marks.some(m => m.kind === 'puddle' && distance(p, m) < 1.04)
    burst(wet ? 3500 : room ? 780 : hz, len, w ? 1.4 : .85, 0, room ? 150 : 79)
    burst(wet ? 4800 : room ? 1650 : 2690, wet ? .21 : .1, .53, .045)
  } else if (key === 'swing') burst([980, 1750, 650][w], [.2, .14, .3][w], 1)
  else if (key === 'hit' || key === 'down') {
    burst(hz, len, 1, 0, thud); burst(w === 1 ? 4100 : w === 2 ? 900 : 1600, .16, .68, .012, w === 1 ? 610 : 0)
  } else {
    burst(hz, len, 1, 0, thud)
    if (key === 'glass' || key === 'wood') for (let i = 1; i < 6; i++)burst(hz * (.4 + Math.random()), .11, .45, .028 * i, key === 'glass' ? 1900 + Math.random() * 2100 : 0)
    if (key === 'reload') burst(3100, .12, 1, .15 + w * .025)
  }
}
