// API товаров. Сайт берёт каталог отсюда: GET /api/products
//   ?q=крем        поиск по названию и описанию
//   ?cat=perfume   категория (skincare, makeup, perfume, body)
//   ?page=1&limit=12   пагинация
//   ?id=5          один товар
import { loadProducts } from './_shop.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' })
  const s = new URL(req.url, 'http://x').searchParams
  let list = (await loadProducts()).filter(p => s.get('all') === '1' || !p.hidden)
  if (s.get('id')) { const p = list.find(x => x.id === Number(s.get('id'))); return p ? res.status(200).json(p) : res.status(404).json({ error: 'not-found' }) }
  const q = (s.get('q') || '').trim().toLowerCase().slice(0, 60), cat = s.get('cat')
  if (cat) list = list.filter(p => p.cat === cat)
  if (q) list = list.filter(p => `${p.name} ${p.d.ru} ${p.d.kg} ${p.d.en}`.toLowerCase().includes(q))
  const total = list.length, limit = Math.min(200, Math.max(1, Number(s.get('limit')) || 200)), page = Math.max(1, Number(s.get('page')) || 1)
  res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60')
  return res.status(200).json({ total, page, pages: Math.max(1, Math.ceil(total / limit)), products: list.slice((page - 1) * limit, page * limit) })
}
