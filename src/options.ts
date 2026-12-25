export const defaults = {
  quality: 1, scale: 100, fps: 60, shadow: 1, lights: 1, particles: 1, blood: 1, fog: 1, zoom: 1.65, shake: 1, size: 100, auto: 1, master: 82, music: 30, effects: 86, ambient: 64
}
export const opt = { ...defaults }
try {
  const v = JSON.parse(localStorage.getItem('ky.options3') || '{}')
  for (const k of Object.keys(opt) as (keyof typeof opt)[]) if (Number.isFinite(v[k])) opt[k] = v[k]
} catch { }
export function remember() { try { localStorage.setItem('ky.options3', JSON.stringify(opt)) } catch { } }
