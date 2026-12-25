import type { Effect } from './game'

// Short non-musical effects. Allocate a single noise buffer after a gesture.
let ac: AudioContext | undefined, noise: AudioBuffer | undefined
export function unlock() {
  try {
    if (!ac) {
      ac = new AudioContext()
      noise = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate)
      const a = noise.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    }
    if (ac.state === 'suspended') void ac.resume().catch(() => {})
  } catch {}
}
const fx: Record<Effect, [number, number, number, number]> = {
  shot: [3300, 0.26, 0.52, 125],
  swing: [920, 0.14, 0.19, 0],
  hit: [510, 0.12, 0.45, 92],
  hurt: [390, 0.26, 0.4, 160],
  loot: [3200, 0.07, 0.08, 820],
  door: [230, 0.2, 0.5, 95],
  glass: [7600, 0.32, 0.19, 0],
  siren: [270, 0.46, 0.07, 670],
  down: [330, 0.36, 0.39, 72],
  dry: [2400, 0.04, 0.13, 0],
}
export function sound(key: Effect) {
  if (!ac || !noise || ac.state !== 'running') return
  const [freq, len, vol, thud] = fx[key],
    t = ac.currentTime
  const gain = ac.createGain(),
    filter = ac.createBiquadFilter(),
    src = ac.createBufferSource()
  src.buffer = noise
  filter.frequency.setValueAtTime(freq, t)
  filter.frequency.exponentialRampToValueAtTime(freq * 0.18, t + len)
  gain.gain.setValueAtTime(vol, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + len)
  src.connect(filter).connect(gain).connect(ac.destination)
  src.start()
  src.stop(t + len)
  if (thud) {
    const o = ac.createOscillator()
    o.frequency.setValueAtTime(thud, t)
    o.frequency.exponentialRampToValueAtTime(thud * 0.4, t + len)
    o.connect(gain)
    o.start()
    o.stop(t + len)
  }
}
