// Общие помощники серверных функций: читают из Firestore то, что открыто всем (товары, цены, акции).
// Файл с «_» в начале Vercel не превращает в отдельный адрес.
import { seedList, mergeProducts } from '../src/products.js'

// ответ Firestore REST → обычное значение JavaScript
function val(v) {
  if (!v) return undefined
  if ('stringValue' in v) return v.stringValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('booleanValue' in v) return v.booleanValue
  if ('timestampValue' in v) return v.timestampValue
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val)
  if ('mapValue' in v) return obj(v.mapValue.fields)
  return null
}
const obj = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, val(v)]))
async function get(path) {
  const id = process.env.VITE_FIREBASE_PROJECT_ID
  if (!id) return null
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${id}/databases/(default)/documents/${path}`, { signal: AbortSignal.timeout(4000) })
  return r.ok ? r.json() : null
}
// запоминаем ответ на ttl мс; если база не ответила, отдаём прошлое значение и пробуем снова через 10 секунд
const cached = (ttl, load, empty) => {
  let at = 0, data = empty
  return async () => {
    if (Date.now() - at < ttl) return data
    try { data = await load(); at = Date.now() } catch { at = Date.now() - ttl + 10000 }
    return data
  }
}

export const loadProducts = cached(15000, async () => {
  const docs = []
  let page = ''
  do { // до 300 изменений за раз, по страницам
    const j = await get('products?pageSize=300' + (page ? '&pageToken=' + encodeURIComponent(page) : ''))
    docs.push(...(j?.documents || []).map(d => obj(d.fields))); page = j?.nextPageToken || ''
  } while (page && docs.length < 2000)
  return mergeProducts(seedList(), docs)
}, seedList())

export const loadShop = cached(15000, async () => {
  const f = obj((await get('shop/config'))?.fields)
  if (!f.items) return null
  return { on: f.saleOn === true && f.saleEnd > Date.now(), end: f.saleEnd, items: f.items, promos: Array.isArray(f.promos) ? f.promos.filter(p => p?.on) : [{ code: 'SAKU10', off: 10 }] }
}, null)
