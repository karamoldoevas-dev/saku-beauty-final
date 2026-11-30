import { useEffect, useState } from 'react'
import Icon from '../icons.jsx'

// Местоположение: город доставки. Открывается кнопкой с булавкой в шапке (на всех экранах).
// Карта — OpenStreetMap, загружается только когда окно открыто. «Найти меня» — браузер сам спросит разрешение.
export const CITIES = [
  { id: 'bishkek', lat: 42.8746, lon: 74.5698, ru: 'Бишкек', kg: 'Бишкек', en: 'Bishkek' },
  { id: 'osh', lat: 40.5283, lon: 72.7985, ru: 'Ош', kg: 'Ош', en: 'Osh' },
  { id: 'jalal', lat: 40.9333, lon: 73.0, ru: 'Жалал-Абад', kg: 'Жалал-Абад', en: 'Jalal-Abad' },
  { id: 'karakol', lat: 42.4907, lon: 78.3936, ru: 'Каракол', kg: 'Каракол', en: 'Karakol' },
  { id: 'cholpon', lat: 42.6491, lon: 77.0827, ru: 'Чолпон-Ата', kg: 'Чолпон-Ата', en: 'Cholpon-Ata' },
  { id: 'tokmok', lat: 42.8421, lon: 75.3015, ru: 'Токмок', kg: 'Токмок', en: 'Tokmok' },
  { id: 'naryn', lat: 41.4287, lon: 75.9911, ru: 'Нарын', kg: 'Нарын', en: 'Naryn' },
  { id: 'talas', lat: 42.5228, lon: 72.2427, ru: 'Талас', kg: 'Талас', en: 'Talas' },
  { id: 'batken', lat: 40.0628, lon: 70.8194, ru: 'Баткен', kg: 'Баткен', en: 'Batken' },
]
const T = {
  ru: { title: 'Куда доставить?', me: 'Найти меня', mine: 'Моё место', finding: 'Ищем…', denied: 'Не удалось определить: разрешите геолокацию в браузере.', done: 'Готово', next: 'Доставка на следующий день', days: 'Доставка за 2–4 дня', far: 'Срок доставки уточнит магазин' },
  kg: { title: 'Кайда жеткиребиз?', me: 'Мени тап', mine: 'Менин жерим', finding: 'Изделүүдө…', denied: 'Аныктай алган жокпуз: браузерде геолокацияга уруксат бериңиз.', done: 'Даяр', next: 'Эртеси күнү жеткиребиз', days: '2–4 күндө жеткиребиз', far: 'Мөөнөтүн дүкөн тактайт' },
  en: { title: 'Where should we deliver?', me: 'Find me', mine: 'My place', finding: 'Locating…', denied: 'Could not locate you: allow location access in the browser.', done: 'Done', next: 'Next-day delivery', days: 'Delivery in 2–4 days', far: 'The store will confirm the delivery time' },
}
export const placeName = (p, lang) => (p.id === 'me' ? T[lang].mine : p[lang] || p.ru)
const term = (p, lang) => T[lang][p.id === 'bishkek' ? 'next' : p.id === 'me' ? 'far' : 'days']

// Кнопка в шапке: булавка, город и мигающий золотой ромбик
export const CityButton = ({ place, lang, onClick, className }) => <button className={className} type="button" onClick={onClick} aria-label={`${T[lang].title} ${placeName(place, lang)}`}><Icon n="pin" /><b>{placeName(place, lang)}</b><i /></button>

export default function CityPicker({ open, place, lang, onPick, onClose, closeLabel }) {
  const l = T[lang], [finding, setFinding] = useState(false), [err, setErr] = useState('')
  useEffect(() => {
    if (!open) return
    const esc = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [open, onClose])
  if (!open) return null
  const d = 0.06, src = `https://www.openstreetmap.org/export/embed.html?bbox=${place.lon - d * 1.6},${place.lat - d},${place.lon + d * 1.6},${place.lat + d}&layer=mapnik&marker=${place.lat},${place.lon}`
  const findMe = () => {
    if (!navigator.geolocation) { setErr(l.denied); return }
    setFinding(true); setErr('')
    // координаты округляем и храним только в этом браузере
    navigator.geolocation.getCurrentPosition(p => { setFinding(false); onPick({ id: 'me', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }) }, () => { setFinding(false); setErr(l.denied) }, { timeout: 10000 })
  }
  return (
    <div className="citym" role="dialog" aria-modal="true" aria-label={l.title} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="citybox">
        <div className="cityh"><h3>{l.title}</h3><button aria-label={closeLabel} onClick={onClose}>✕</button></div>
        <iframe key={src} title={l.title} src={src} loading="lazy" referrerPolicy="no-referrer" />
        <div className="cities">{CITIES.map(c => <button key={c.id} className={c.id === place.id ? 'on' : ''} aria-pressed={c.id === place.id} onClick={() => onPick(c)}>{c[lang]}</button>)}
          <button className={'fm' + (place.id === 'me' ? ' on' : '')} disabled={finding} onClick={findMe}>{finding ? l.finding : l.me}</button></div>
        {err && <p className="cerr">{err}</p>}
        <div className="cityf"><span><b>{placeName(place, lang)}</b>{term(place, lang)}</span><button className="mag gold" onClick={onClose}>{l.done}</button></div>
      </div>
    </div>
  )
}
