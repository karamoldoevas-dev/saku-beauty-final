// Время магазина — Бишкек (UTC+6), даже если админ открыл панель в другой стране.
const TZ = 'Asia/Bishkek', SHIFT = 6 * 3600e3, DAY = 864e5

// дата заказа или отзыва: из базы (seconds) или строка; null — если её нет
export const toDate = v => (v?.seconds ? new Date(v.seconds * 1000) : typeof v === 'string' || v instanceof Date ? new Date(v) : null)
export const orderDate = o => toDate(o.createdAt) || toDate(o.at)
export const when = d => (d ? d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: TZ }) + ', ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: TZ }) : '')
export const today = () => new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ })
// номер дня по Бишкеку (целое число)
export const dayNo = d => Math.floor((d.getTime() + SHIFT) / DAY)
// номер понедельника этой недели
export const mondayNo = () => { const n = dayNo(new Date()); return n - ((n + 3) % 7) }
export const dayLabel = n => new Date(n * DAY).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' })
// сколько ждёт: «24 мин», «2 ч 15 мин», «3 д 4 ч»
export function waiting(d) {
  const m = Math.max(1, Math.round((Date.now() - d) / 60000)), h = Math.floor(m / 60), dd = Math.floor(h / 24)
  return m < 60 ? `${m} мин` : h < 24 ? `${h} ч${m % 60 ? ` ${m % 60} мин` : ''}` : `${dd} д${h % 24 ? ` ${h % 24} ч` : ''}`
}
