import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, MapPin, LocateFixed, Check } from 'lucide-react'

// Окно «Местоположение»: карта мира (OpenStreetMap), выбор города
// или «Найти меня» — браузер сам спросит разрешение на геолокацию.
export const CITIES = [
  { id: 'bishkek', lat: 42.8746, lon: 74.5698, ru: 'Бишкек', kg: 'Бишкек', en: 'Bishkek' },
  { id: 'osh', lat: 40.5283, lon: 72.7985, ru: 'Ош', kg: 'Ош', en: 'Osh' },
  { id: 'karakol', lat: 42.4907, lon: 78.3936, ru: 'Каракол', kg: 'Каракол', en: 'Karakol' },
  { id: 'cholpon', lat: 42.6491, lon: 77.0827, ru: 'Чолпон-Ата', kg: 'Чолпон-Ата', en: 'Cholpon-Ata' },
  { id: 'tokmok', lat: 42.8421, lon: 75.3015, ru: 'Токмок', kg: 'Токмок', en: 'Tokmok' },
  { id: 'naryn', lat: 41.4287, lon: 75.9911, ru: 'Нарын', kg: 'Нарын', en: 'Naryn' },
  { id: 'talas', lat: 42.5228, lon: 72.2427, ru: 'Талас', kg: 'Талас', en: 'Talas' },
  { id: 'jalal', lat: 40.9333, lon: 73.0, ru: 'Жалал-Абад', kg: 'Жалал-Абад', en: 'Jalal-Abad' },
  { id: 'batken', lat: 40.0628, lon: 70.8194, ru: 'Баткен', kg: 'Баткен', en: 'Batken' },
]

const T = {
  ru: { title: 'Ваше местоположение', hint: 'Выберите город доставки или найдите себя на карте.', me: 'Найти меня', mine: 'Моё местоположение', finding: 'Ищем…', denied: 'Не удалось определить: разрешите доступ к геолокации в браузере.', done: 'Готово' },
  kg: { title: 'Сиздин жайгашкан жериңиз', hint: 'Жеткирүү шаарын тандаңыз же картадан өзүңүздү табыңыз.', me: 'Мени тап', mine: 'Менин жайгашкан жерим', finding: 'Изделүүдө…', denied: 'Аныктай алган жокпуз: браузерде геолокацияга уруксат бериңиз.', done: 'Даяр' },
  en: { title: 'Your location', hint: 'Choose a delivery city or find yourself on the map.', me: 'Find me', mine: 'My location', finding: 'Locating…', denied: 'Could not locate you: allow location access in your browser.', done: 'Done' },
}

// название места на нужном языке
export const placeName = (place, lang) => (place.id === 'me' ? T[lang].mine : place[lang] || place.ru)

export default function MapPicker({ open, place, lang, onPick, onClose }) {
  const L = T[lang]
  const [finding, setFinding] = useState(false)
  const [err, setErr] = useState('')
  const d = 0.06 // насколько крупно показывать карту
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${place.lon - d * 1.6},${place.lat - d},${place.lon + d * 1.6},${place.lat + d}&layer=mapnik&marker=${place.lat},${place.lon}`

  const findMe = () => {
    if (!navigator.geolocation) { setErr(L.denied); return }
    setFinding(true); setErr('')
    navigator.geolocation.getCurrentPosition(
      pos => { setFinding(false); onPick({ id: 'me', lat: +pos.coords.latitude.toFixed(4), lon: +pos.coords.longitude.toFixed(4) }) },
      () => { setFinding(false); setErr(L.denied) },
      { timeout: 10000 }
    )
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="map-bg" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="map" role="dialog" aria-modal="true" aria-label={L.title} onClick={e => e.stopPropagation()}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
            <div className="map-head">
              <h3><MapPin size={20} /> {L.title}</h3>
              <button className="icon" onClick={onClose} aria-label="close"><X size={22} /></button>
            </div>
            <p className="map-hint">{L.hint}</p>
            <div className="map-frame">
              <iframe key={src} title={L.title} src={src} loading="lazy" referrerPolicy="no-referrer" />
            </div>
            <button className="map-me" onClick={findMe} disabled={finding}><LocateFixed size={18} /> {finding ? L.finding : L.me}</button>
            {err && <small className="err">{err}</small>}
            <div className="map-cities">
              {CITIES.map(c => (
                <button key={c.id} className={place.id === c.id ? 'on' : ''} onClick={() => onPick(c)}>
                  {place.id === c.id && <Check size={14} />} {c[lang]}
                </button>
              ))}
            </div>
            <button className="btn map-done" onClick={onClose}>{L.done} · {placeName(place, lang)}</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
