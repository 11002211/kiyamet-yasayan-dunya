export const el = (id: string) => document.getElementById(id)!
export class Input {
  private keys = new Set<string>()
  private stick = -1
  private sprint = -1
  private dx = 0
  private dy = 0
  get x() {
    return (
      this.dx ||
      Number(this.keys.has('KeyD') || this.keys.has('ArrowRight')) -
        Number(this.keys.has('KeyA') || this.keys.has('ArrowLeft'))
    )
  }
  get y() {
    return (
      this.dy ||
      Number(this.keys.has('KeyS') || this.keys.has('ArrowDown')) -
        Number(this.keys.has('KeyW') || this.keys.has('ArrowUp'))
    )
  }
  get run() {
    return this.sprint !== -1 || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
  }
  clear() {
    this.keys.clear()
    this.stick = this.sprint = -1
    this.dx = this.dy = 0
    el('knob').style.transform = ''
    el('run').classList.remove('held')
  }
  constructor() {
    const pad = el('pad'),
      run = el('run')
    let cx = 0,
      cy = 0,
      r = 40
    const drag = (e: PointerEvent) => {
      if (e.pointerId !== this.stick) return
      const x = e.clientX - cx,
        y = e.clientY - cy
      const len = Math.hypot(x, y)
      const scale = len < r * 0.12 ? 0 : 1 / Math.max(r, len)
      this.dx = x * scale
      this.dy = y * scale
      el('knob').style.transform = 'translate(' + this.dx * r + 'px,' + this.dy * r + 'px)'
    }
    pad.onpointerdown = (e) => {
      if (this.stick !== -1) return
      const b = pad.getBoundingClientRect()
      cx = b.left + b.width / 2
      cy = b.top + b.height / 2
      r = b.width * 0.31
      pad.setPointerCapture(e.pointerId)
      this.stick = e.pointerId
      drag(e)
    }
    pad.onpointermove = drag
    run.onpointerdown = (e) => {
      if (this.sprint !== -1) return
      run.setPointerCapture(e.pointerId)
      this.sprint = e.pointerId
      run.classList.add('held')
    }
    for (const b of [run, pad])
      b.onpointerup =
        b.onpointercancel =
        b.onlostpointercapture =
          (e) => {
            if (e.pointerId === this.stick) {
              this.stick = -1
              this.dx = this.dy = 0
              el('knob').style.transform = ''
            }
            if (e.pointerId === this.sprint) {
              this.sprint = -1
              run.classList.remove('held')
            }
          }
    window.onkeydown = (e) => this.keys.add(e.code)
    window.onkeyup = (e) => this.keys.delete(e.code)
    window.onblur = () => this.clear()
  }
}
