// Срок текущей акции «Скидки недели» (продлена 29.11.2026 до 6 декабря).
// ОДНО настоящее время для всех посетителей — таймер не начинается заново при каждом заходе.
// Чтобы запустить новую акцию — поменяйте даты здесь (позже это будет делаться в админ-панели).
export const SALE_START = new Date('2026-11-23T00:00:00+06:00') // понедельник, начало акции (время Бишкека)
export const SALE_END = new Date('2026-12-06T23:59:59+06:00')   // воскресенье 23:59 — конец акции

export const URGENT_MS = 2 * 60 * 60 * 1000 // последние 2 часа — таймер краснеет и пульсирует

// Сколько миллисекунд осталось (0 — акция закончилась)
export const leftMs = (now = Date.now()) => Math.max(0, SALE_END - now)

// Какая часть акции уже прошла (0…1) — для полоски на карточке
export const passed = (now = Date.now()) => Math.min(1, Math.max(0, (now - SALE_START) / (SALE_END - SALE_START)))

// 2 д 05:41:09 / 2 d 05:41:09
export function fmtLeft(ms, lang) {
  let s = Math.floor(ms / 1000)
  const d = Math.floor(s / 86400)
  s %= 86400
  const p = n => String(n).padStart(2, '0')
  const day = { ru: 'д', kg: 'к', en: 'd' }[lang] || 'd'
  return (d ? `${d} ${day} ` : '') + `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`
}
