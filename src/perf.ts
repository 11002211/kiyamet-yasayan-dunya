// Session-wide nearest-rank percentiles. Quarter-millisecond bins, overflow at 10 s.
export class Meter {
  private bins = new Uint32Array(40001)
  count = 0
  elapsed = 0
  freezes = 0
  max = 0
  clear() {
    this.bins.fill(0)
    this.count = this.elapsed = this.freezes = this.max = 0
  }
  add(ms: number) {
    if (ms <= 0 || !Number.isFinite(ms)) return
    this.count++
    this.elapsed += ms
    this.max = Math.max(ms, this.max)
    if (ms >= 100) this.freezes++
    this.bins[Math.min(40000, Math.round(ms * 4))]++
  }
  percentile(q: number) {
    let n = Math.ceil(this.count * q)
    for (let i = 0; i < this.bins.length; i++) if ((n -= this.bins[i]) <= 0) return i / 4
    return 0
  }
  get fps() {
    return (this.count * 1000) / (this.elapsed || 1)
  }
  summary() {
    const quant = (q: number) => {
      const n = this.percentile(q)
      return n === 10000 ? '≥10000' : n.toFixed(2)
    }
    return [
      'Süre ' + (this.elapsed / 1000).toFixed(1) + ' sn · ' + this.count + ' kare',
      'Ort. FPS ' + this.fps.toFixed(1),
      'p95 ' + quant(0.95) + ' ms',
      'p99 ' + quant(0.99) + ' ms',
      'Donma (≥100 ms) ' + this.freezes,
      'En uzun kare ' + this.max.toFixed(1) + ' ms',
    ]
  }
}
