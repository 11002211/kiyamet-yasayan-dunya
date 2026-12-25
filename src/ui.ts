import { el } from './input'
import { Game, weapons, boxes } from './game'
import { opt, remember } from './options'
import { sound } from './sound'
type Key = keyof typeof opt
const prefs: [Key, string, string[] | number[]][] = [
  ['quality', 'Grafik kalitesi', ['Düşük', 'Standart', 'Yüksek']],
  ['scale', 'Çözünürlük', [60, 125, 5]],
  ['fps', 'FPS sınırı', [30, 60, 30]],
  ['shadow', 'Gölgeler', ['Kapalı', 'Çevre', 'Tümü']],
  ['lights', 'Işıklandırma', ['Kapalı', 'Standart', 'Yüksek']],
  ['particles', 'Parçacıklar', ['Az', 'Orta', 'Yoğun']],
  ['fog', 'Sis', ['Kapalı', 'Açık']], ['blood', 'Kan izleri', ['Kapalı', 'Açık']],
  ['zoom', 'Yakınlık', [.7, 2.2, .05]], ['shake', 'Kamera sarsıntısı', ['Kapalı', 'Açık']],
  ['size', 'Düğme boyutu', [85, 115, 5]], ['auto', 'Otomatik nişan', ['Kapalı', 'Açık']],
  ['master', 'Ana ses', [0, 100, 5]], ['music', 'Müzik', [0, 100, 5]], ['effects', 'Efektler', [0, 100, 5]], ['ambient', 'Ortam', [0, 100, 5]]
]
export function preferences() {
  const root = el('preferences'); root.replaceChildren()
  const draft = { ...opt }
  for (const [k, name, values] of prefs) {
    const label = document.createElement('label')
    label.textContent = name
    const range = typeof values[0] === 'number'
    const input = document.createElement(range ? 'input' : 'select') as HTMLInputElement | HTMLSelectElement
    label.append(input); input.id = 'set-' + k
    const out = document.createElement('output')
    if (input instanceof HTMLInputElement) {
      input.type = 'range'; input.min = String(values[0]); input.max = String(values[1]); input.step = String(values[2]); label.append(out)
    } else values.forEach((v, i) => input.add(new Option(String(v), String(i))))
    input.value = String(draft[k]); root.append(label)
    const sync = () => {
      draft[k] = Number(input.value)
      out.textContent = input.value + (k === 'fps' ? '' : k === 'zoom' ? '×' : '%')
    }
    sync()
    input.oninput = () => {
      sync()
      if (k === 'quality') {
        for (const id of ['shadow', 'lights', 'particles', 'fog'] as Key[]) {
          const v = id === 'fog' ? Math.min(1, draft.quality) : draft.quality
            ; (el('set-' + id) as HTMLSelectElement).value = String(v); draft[id] = v
        }
      }
    }
  }
  return () => { Object.assign(opt, draft); remember() }
}
export function inventory(g: Game, refresh: () => void) {
  const route = el('route') as HTMLSelectElement
  route.replaceChildren(new Option('Telsiz görevi', '-1'))
  const camp = boxes.findIndex(b => b.x > 11 && b.x < 13 && b.y > 20 && b.y < 21)
  for (const [i, name] of [[3, 'Acil servis · Balta'], [4, 'Polis · Pompalı'], [camp, 'Çadır kent · Tüfek']] as const) {
    if (i >= 0 && !g.claimed.includes(i) && g.alarm < 0) route.add(new Option(name, String(i)))
  }
  route.value = String(g.route)
  route.onchange = () => { g.route = Number(route.value); sound('click') }
  el('arms').replaceChildren()
  weapons.forEach((a, i) => {
    const b = document.createElement('button')
    b.disabled = !g.owned[i]
    b.textContent = g.owned[i] ? a.name + (i > 2 ? '\n' + g.mag[i] + ' / ' + g.reserve[i] : '') : ['', 'Market', 'Acil servis', '', 'Polis noktası', 'Güney kampı'][i] + ' · Kilitli'
    b.classList.toggle('selected', g.melee === i || g.firearm === i)
    b.onclick = () => {
      if (!g.select(i)) { el('cargo').textContent = 'Hareket tamamlanınca silah değiştir.'; return }
      sound('click'); refresh()
    }
    el('arms').append(b)
  })
  el('notes').replaceChildren()
  for (const txt of ['Kanal 07 · Marketten erzak, eczaneden serum, büfeden pil al. Kuzeybatıdaki telsizden tahliye iste.', ...g.journal]) {
    const line = document.createElement('div'); line.textContent = txt; el('notes').append(line)
  }
}
export function lobby(saved: boolean, enter: (fromSave: boolean) => void) {
  const info = el('info') as HTMLDialogElement
  for (let i = 0; i < 22; i++) {
    const x = document.createElement('i')
    x.style.cssText = 'left:' + Math.random() * 95 + '%;top:' + (50 + Math.random() * 60) + '%;animation-delay:-' + Math.random() * 7 + 's;animation-duration:' + (4 + Math.random() * 6) + 's'
    el('embers').append(x)
  }
  for (const id of ['guide', 'credits']) el(id).onclick = () => {
    el('infoTitle').textContent = el(id).textContent
    el('help').innerHTML = id === 'guide' ?
      '<p>Sol kol ile hareket et. Sağdaki koşma düğmesini basılı tut. Yeşil çizgi dayanıklılığını gösterir.</p><p>Zombi kollarını kaldırınca sopaya dokun. Tam vaktinde vurursan yere düşer. Koşmak ve silah sesi sürüyü çeker.</p><p>Silah düğmesini basılı tutarak art arda ateş et. Dairesel ok şarjör değiştirir. Otomatik nişan kapalıyken son hareket yönüne saldırırsın.</p><p>Çanta oyunu durdurur. Silahını seç, notları oku, yaralarını sar veya kaydet. Turuncu oku takip et. Kapı ve sandığa yaklaşınca etkileşim düğmesi çıkar.</p>' :
      '<p>KIYAMET · Yaşayan Dünya<br>Son Mahalle · Aşama 3</p><p>Oyun tasarımı ve geliştirme · 1021 ve ChatGPT<br>Görüntü motoru · PixiJS 8.20.1<br>Kapak · OpenAI Image<br>Müzik ve ortam kayıtları · OpenAI Sound<br>Piksel çizimleri ve etkileşim sesleri · Canvas ve Web Audio</p>'
    info.showModal()
  }
  el('infoClose').onclick = () => info.close()
  el('options').onclick = () => el('settings').click()
  const cont = el('continue') as HTMLButtonElement
  cont.disabled = !saved
  if (saved) { cont.classList.add('primary'); el('new').classList.remove('primary'); cont.parentElement!.prepend(cont) }
  cont.onclick = () => enter(true)
  const lines = [
    ['19 GÜN ÖNCE', 'Hastanelerin kapısında sedyeler kaldı. O gece son ambulans da dönmedi.'],
    ['12. GÜN', 'Önce elektrikler kesildi. Sonra telefonlar sustu. Karantina hattından içeri kimse alınmadı.'],
    ['BUGÜN  /  18.42', 'Patlama seni sokağın öbür ucuna fırlattı. Uyandığında mahallenin üstüne kül yağıyordu.'],
    ['KANAL 07  /  ACİL ÇAĞRI', '“Beni duyan var mı? Serumla erzak getir. Büfede yedek pil var. Vericiyi çalıştırırsan seni alırız.”']
  ]
  let timer = 0
  function begin() {
    clearTimeout(timer)
    try { localStorage.setItem('ky.intro', '1') } catch { }
    enter(false)
  }
  el('skip').onclick = begin
  el('new').onclick = () => {
    if (saved && el('new').textContent !== 'Kaydı sil ve başla') { el('new').textContent = 'Kaydı sil ve başla'; return }
    try { if (localStorage.getItem('ky.intro')) return begin() } catch { }
    el('front').hidden = true; el('edition').hidden = true
    el('home').classList.add('cine'); el('story').hidden = false
    let i = 0
    const slide = () => {
      if (i === 4) return begin()
      el('chapter').textContent = lines[i][0]; el('storyline').textContent = lines[i][1]
      el('storyline').animate?.([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 640 })
      sound((['door', 'dry', 'shot', 'siren'] as const)[i]); timer = window.setTimeout(slide, i++ === 3 ? 5200 : 3600)
    }
    slide()
  }
}
