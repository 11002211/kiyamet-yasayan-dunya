export const defaults = {
  weather: 0,
  score: 2,
  radio: 78,
  adaptive: 1,
  hand: 0,
  opacity: 89,
  inset: 0,
  hud: 1,
  map: 0,
  quality: 1,
  scale: 100,
  fps: 30,
  shadow: 1,
  lights: 1,
  particles: 1,
  blood: 1,
  fog: 1,
  zoom: 1.65,
  shake: 1,
  size: 100,
  auto: 1,
  master: 82,
  music: 30,
  effects: 86,
  ambient: 64,
}
export const opt = { ...defaults }
try {
  const v = JSON.parse(localStorage.getItem('ky.options4') || '{}')
  for (const k of Object.keys(opt) as (keyof typeof opt)[]) if (Number.isFinite(v[k])) opt[k] = v[k]
} catch {}
export function remember() {
  try {
    localStorage.setItem('ky.options4', JSON.stringify(opt))
  } catch {}
}
