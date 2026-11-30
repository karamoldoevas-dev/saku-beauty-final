// Каталог: начальные 40 товаров + изменения админа из базы (коллекция products).
// Этот файл используют и сервер (api/products.js, api/lina.js), и сайт — поэтому здесь нет ничего от браузера.
import { products } from './data.js'
import { details } from './details.js'
import { extra } from './extra.js'

export const CATS = ['skincare', 'makeup', 'perfume', 'body']
export const seedList = () => products.map(p => ({ ...p, old: extra[p.id]?.old || 0, info: details[p.id] || null, hidden: false }))
export const isSeed = id => products.some(p => p.id === id)

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
// текст на трёх языках: чего нет на кыргызском или английском — берём русский
const tri = (v, max) => { const ru = str(v?.ru, max); return { ru, kg: str(v?.kg, max) || ru, en: str(v?.en, max) || ru } }
const list = v => (Array.isArray(v) ? v.map(x => str(x, 200)).filter(Boolean).slice(0, 8) : [])
const triList = v => { const ru = list(v?.ru), kg = list(v?.kg), en = list(v?.en); return { ru, kg: kg.length ? kg : ru, en: en.length ? en : ru } }
// картинка: файл сайта, https-ссылка или сжатое фото, загруженное в админке
const image = v => (typeof v === 'string' && v.length < 700000 && /^(\/photos\/[\w.-]+|https:\/\/|data:image\/(jpeg|webp|png);base64,)/.test(v) ? v : '')

// проверяем документ из базы; испорченный — пропускаем
export function cleanDoc(x) {
  const id = Number(x?.id)
  if (!Number.isSafeInteger(id) || id < 1) return null
  if (x.hidden === true) return { id, hidden: true }
  const name = str(x.name, 80)
  if (!name || !CATS.includes(x.cat)) return null
  return {
    id, name, cat: x.cat, hidden: false, img: image(x.img), price: Number.isInteger(x.price) && x.price > 0 && x.price <= 1000000 ? x.price : 1, d: tri(x.d, 160),
    info: { vol: str(x.vol, 40), long: tri(x.long, 900), ing: tri(x.ing, 600), use: tri(x.use, 600), ben: triList(x.ben) },
  }
}
// начальный каталог + документы базы. Скрытый товар остаётся в списке с hidden: true (он может быть в чьей-то корзине)
export function mergeProducts(base, docs) {
  const map = new Map(base.map(p => [p.id, { ...p }]))
  for (const raw of docs) {
    const x = cleanDoc(raw)
    if (!x) continue
    const was = map.get(x.id)
    if (x.hidden) { if (was) was.hidden = true; continue }
    if (was) map.set(x.id, { ...was, ...x, price: was.price, img: x.img || was.img })
    else map.set(x.id, { rating: 0, kind: 'jar', c1: '#f1c9d2', c2: '#a84a5a', old: 0, ...x })
  }
  return [...map.values()]
}
