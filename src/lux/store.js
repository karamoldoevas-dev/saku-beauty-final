import { useSyncExternalStore } from 'react'
// Общие помощники нового дизайна: память браузера, цены, товары, распродажа.
import { seedList, mergeProducts, isSeed, CATS } from '../products.js'
import { SALE_END } from '../promo.js'

export const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } }
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* приватный режим */ } }

// цена «1 290» (пробел между тысячами)
export const fmt = n => n.toLocaleString('ru-RU').replace(/ /g, ' ')

// ---------- товары и живые цены ----------
// Каталог приходит с нашего API (/api/products), правки админа — сразу из базы, цены и акции — из shop/config.
// Начальный список из кода — запасной: если сервер недоступен, магазин всё равно откроется.
// base — обычная цена, sale — цена по акции (0 — без скидки), out — нет в наличии.
let apiList = seedList(), docs = null, source = apiList
export let loading = true // каталог ещё загружается с API — показываем skeleton-карточки
export const PRODUCTS = [], byId = {}
let rates = {} // номер товара → средняя оценка настоящих покупателей
const start = p => ({ base: p.old || p.price, sale: p.old ? p.price : 0, out: false })
// промокоды: code — слово, off — скидка %, on — действует. Меняет админ в разделе «Акции»
export const START_PROMOS = [{ code: 'SAKU10', off: 10, on: true }]
export const promoCode = s => String(s || '').trim().toUpperCase()
export const promoOk = c => /^[A-ZА-ЯЁ0-9]{3,16}$/.test(c)
export { CATS }
export let MAX_OFF = 0 // самая большая скидка, %

const price = (v, d, min) => (Number.isInteger(v) && v >= min && v <= 1000000 ? v : d)
// проверяем то, что пришло из базы: испорченные значения заменяем начальными
function clean(c) {
  const items = {}
  for (const p of source) {
    const a = start(p), b = c?.items?.[p.id] || a
    items[p.id] = { base: price(b.base, a.base, 1), sale: price(b.sale, 0, 0), out: b.out === true }
  }
  const seen = new Set(), promos = (Array.isArray(c?.promos) ? c.promos : START_PROMOS)
    .map(p => ({ code: promoCode(p?.code), off: p?.off, on: p?.on === true }))
    .filter(p => promoOk(p.code) && Number.isInteger(p.off) && p.off >= 1 && p.off <= 50 && !seen.has(p.code) && seen.add(p.code)).slice(0, 20)
  return { promos, saleOn: c ? c.saleOn === true : true, saleEnd: Number.isFinite(c?.saleEnd) ? c.saleEnd : +SALE_END, items }
}
let raw = read('saku-shop', null), cfg = clean(raw), ver = 0, was = null
const subs = new Set()
export const saleActive = () => cfg.saleOn && Date.now() < cfg.saleEnd
function apply() {
  const on = was = saleActive()
  MAX_OFF = 0
  PRODUCTS.length = 0
  for (const x of source) {
    const p = byId[x.id] || (byId[x.id] = {}), { base, sale, out } = cfg.items[x.id], cheap = on && sale > 0 && sale < base
    Object.assign(p, x, { price: cheap ? sale : base, old: cheap ? base : 0, out: out || x.hidden, rating: rates[x.id] || x.rating })
    if (x.hidden) continue // удалённый товар в каталоге не показываем, но в старой корзине он виден как «нет в наличии»
    PRODUCTS.push(p)
    if (cheap) MAX_OFF = Math.max(MAX_OFF, Math.round((1 - sale / base) * 100))
  }
  ver++; subs.forEach(f => f())
}
apply()
// новые цены из базы (null — админ ещё ничего не сохранял)
export function setShop(c) { raw = c; cfg = clean(c); if (c) save('saku-shop', cfg); else localStorage.removeItem('saku-shop'); apply() }
// каталог: с API и правки админа из базы
function rebuild() {
  // база уже ответила — добавленные, удалённые и возвращённые товары берём из неё (она свежее ответа API)
  source = docs ? mergeProducts(apiList.filter(p => isSeed(p.id)).map(p => ({ ...p, hidden: false })), docs) : apiList
  cfg = clean(raw); apply()
}
export function setRatings(list) {
  const m = {}
  for (const r of list) if (r.stars >= 1 && r.stars <= 5) (m[r.productId] ||= []).push(r.stars)
  rates = Object.fromEntries(Object.entries(m).map(([id, a]) => [id, Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10]))
  apply()
}
export const hiddenProducts = () => source.filter(p => p.hidden)
export function setDocs(list) { docs = list; rebuild() }
export async function loadCatalog() {
  try {
    const r = await fetch('/api/products?all=1', { signal: AbortSignal.timeout(9000) }), j = r.ok ? await r.json() : null
    // просматриваем ответ: товар без имени, цены или текста испортил бы страницу
    const good = (j?.products || []).filter(p => Number.isInteger(p?.id) && typeof p.name === 'string' && p.price > 0 && CATS.includes(p.cat) && typeof p.d?.ru === 'string')
    if (good.length) apiList = good.map(p => ({ ...p, d: { ru: p.d.ru, kg: p.d.kg || p.d.ru, en: p.d.en || p.d.ru }, c1: p.c1 || '#f1c9d2', c2: p.c2 || '#a84a5a', rating: p.rating || 0, old: p.old || 0 }))
  } catch { /* сервер недоступен — остаётся запасной список */ }
  loading = false; rebuild()
}
// действующие промокоды и поиск по введённому слову (undefined — такого нет или он выключен)
export const activePromos = () => cfg.promos.filter(p => p.on)
export const findPromo = s => activePromos().find(p => p.code === promoCode(s))
export const snapshot = () => structuredClone(cfg)
// акция закончилась, пока страница открыта, — скидки убираются сами
setInterval(() => { if (saleActive() !== was) apply() }, 2000)
// компонент с useShop() перерисовывается, когда цены изменились
export const useShop = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => ver)

// распродажа идёт, если админ её включил, дата не прошла и есть товары со скидкой
export const saleLeft = () => Math.max(0, cfg.saleEnd - Date.now())
export const saleOn = () => saleActive() && MAX_OFF > 0

// поиск: русские слова находят товары с английскими названиями
const SYN = { 'сыворот': 'serum', 'помад': 'lip', 'аромат': 'парфюм', 'духи': 'парфюм', 'жыпар': 'парфюм', 'крем': 'cream', 'тел': 'тел', 'дене': 'body', 'масл': 'oil', 'туш': 'mascara', 'хайлайт': 'glow', 'румян': 'blush' }
export function hit(p, q, lang, catName) {
  const t = (p.name + ' ' + p.d[lang] + ' ' + p.d.ru + ' ' + catName).toLowerCase()
  if (t.includes(q)) return true
  const k = Object.keys(SYN).find(s => q.startsWith(s))
  return !!k && t.includes(SYN[k])
}

export const photo = p => p.img || ''
