// Чек одним файлом PDF на одном листе: рисуем его на canvas и вкладываем картинкой в PDF.
// Так русские и кыргызские буквы видны на любом телефоне, а лишних листов не бывает.
const T = {
  ru: { title: 'Чек заказа', cash: 'Оплата при получении', demo: 'Демо-оплата, деньги не списаны', no: 'Номер заказа', at: 'Дата и время', pay: 'Способ оплаты', name: 'Получатель', phone: 'Телефон', addr: 'Адрес', get: 'Получение', items: 'Состав заказа', goods: 'Товары', disc: 'Скидка', deliv: 'Доставка', free: 'бесплатно', total: 'Итого', thx: 'Спасибо за покупку!', cur: 'сом' },
  kg: { title: 'Заказдын чеги', cash: 'Төлөм алганда', demo: 'Демо-төлөм, акча алынган жок', no: 'Заказ номери', at: 'Күнү, убактысы', pay: 'Төлөм ыкмасы', name: 'Алуучу', phone: 'Телефон', addr: 'Дарек', get: 'Алуу', items: 'Заказдын курамы', goods: 'Товарлар', disc: 'Арзандатуу', deliv: 'Жеткирүү', free: 'акысыз', total: 'Жалпы', thx: 'Сатып алганыңызга рахмат!', cur: 'сом' },
  en: { title: 'Order receipt', cash: 'Payment on delivery', demo: 'Demo payment, no money charged', no: 'Order number', at: 'Date and time', pay: 'Payment method', name: 'Recipient', phone: 'Phone', addr: 'Address', get: 'Delivery', items: 'Order items', goods: 'Products', disc: 'Discount', deliv: 'Delivery', free: 'free', total: 'Total', thx: 'Thank you for your purchase!', cur: 'KGS' },
}
const F = (w, s) => `${w} ${s}px Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif`

export function drawReceipt(o, lang, pickup) {
  const l = T[lang] || T.ru, W = 620, P = 44, K = 2
  const money = n => (+n || 0).toLocaleString('ru-RU') + ' ' + l.cur
  const c = document.createElement('canvas'), x = c.getContext('2d')
  // первый проход считает высоту, второй рисует
  const paint = real => {
    let y = 0
    const text = (s, px, py, font, color = '#1d1a1c', al = 'left') => { if (!real) return; x.font = font; x.fillStyle = color; x.textAlign = al; x.fillText(s, px, py) }
    const wrap = (s, max, font) => { x.font = font; const out = []; let cur = ''; for (let w of String(s).split(/\s+/)) { while (x.measureText(w).width > max && w.length > 1) { let n = w.length; while (n > 1 && x.measureText(w.slice(0, n)).width > max) n--; if (cur) { out.push(cur); cur = '' } out.push(w.slice(0, n)); w = w.slice(n) } const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > max && cur) { out.push(cur); cur = w } else cur = t } if (cur) out.push(cur); return out }
    const line = () => { if (real) { x.fillStyle = '#e9e3e5'; x.fillRect(P, y, W - P * 2, 1) } y += 1 }
    const row = (k, v, font = F(500, 19)) => { const ls = wrap(v, W - P * 2 - 210, font); y += 34; text(k, P, y, F(400, 18), '#857a7f'); ls.forEach((s, i) => text(s, W - P, y + i * 25, font, '#1d1a1c', 'right')); y += (ls.length - 1) * 25 + 6 }
    y = 74; text('SAKU BEAUTY', W / 2, y, '600 30px "Playfair Display", Georgia, serif', '#8f1d35', 'center')
    y += 34; text(l.title, W / 2, y, F(500, 18), '#857a7f', 'center')
    y += 40
    if (real) { x.fillStyle = '#f8f1f3'; x.beginPath(); x.roundRect ? x.roundRect(P, y, W - P * 2, 128, 22) : x.rect(P, y, W - P * 2, 128); x.fill() }
    text(money(o.total), W / 2, y + 62, F(700, 42), '#1d1a1c', 'center')
    text(o.cash ? l.cash : l.demo, W / 2, y + 100, F(600, 18), o.cash ? '#1d5fa8' : '#a4561a', 'center')
    y += 152
    row(l.no, o.no, F(600, 19)); row(l.at, new Date(o.at).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }))
    row(l.pay, o.pay || ''); row(l.name, o.name || ''); row(l.phone, o.phone || '')
    row(o.how === 'pickup' ? l.get : l.addr, o.how === 'pickup' ? pickup : o.addr || '')
    y += 20; line()
    y += 38; text(l.items, P, y, F(700, 20))
    for (const i of o.items || []) { const ls = wrap(i.n, W - P * 2 - 180, F(500, 19)); y += 36; ls.forEach((s, k) => text(s, P, y + k * 25, F(500, 19))); text(money(i.p * i.q), W - P, y, F(600, 19), '#1d1a1c', 'right'); y += (ls.length - 1) * 25 + 24; text(`${i.q} × ${money(i.p)}`, P, y, F(400, 16), '#857a7f') }
    y += 24; line(); y += 4
    row(l.goods, money(o.sub)); if (o.disc) row(l.disc, '−' + money(o.disc)); row(l.deliv, o.deliv ? money(o.deliv) : l.free)
    y += 46; text(l.total, P, y, F(700, 25)); text(money(o.total), W - P, y, F(700, 25), '#8f1d35', 'right')
    y += 56; text(l.thx, W / 2, y, F(500, 18), '#857a7f', 'center')
    return y + 48
  }
  const H = Math.ceil(paint(false))
  c.width = W * K; c.height = H * K; x.scale(K, K); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); paint(true)
  return { canvas: c, W, H }
}

// PDF из одной страницы ровно по размеру чека
export function receiptPdf(o, lang, pickup) {
  const { canvas, W, H } = drawReceipt(o, lang, pickup)
  const bin = atob(canvas.toDataURL('image/jpeg', 0.92).split(',')[1]), img = Uint8Array.from(bin, ch => ch.charCodeAt(0))
  const w = 420, h = Math.round(w * H / W), draw = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`
  const enc = s => new TextEncoder().encode(s), parts = [], at = []
  let len = 0
  const add = b => { const u = typeof b === 'string' ? enc(b) : b; parts.push(u); len += u.length }
  const obj = (n, head, body) => { at[n] = len; add(`${n} 0 obj\n${head}\n`); if (body) { add('stream\n'); add(body); add('\nendstream\n') } add('endobj\n') }
  add('%PDF-1.4\n')
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>')
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>`)
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>`, img)
  obj(5, `<< /Length ${draw.length} >>`, draw)
  const start = len
  add(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(at[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`)
  return new File(parts, `SAKU-${String(o.no).replace(/[^\w-]/g, '')}.pdf`, { type: 'application/pdf' })
}

// телефон: окно «Поделиться» (Сохранить в Файлы, WhatsApp…); компьютер: обычное скачивание
export async function saveReceipt(o, lang, pickup) {
  const file = receiptPdf(o, lang, pickup)
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file], title: file.name }) } catch (e) { if (e?.name === 'AbortError') return }
  }
  const url = URL.createObjectURL(file), a = document.createElement('a')
  a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
