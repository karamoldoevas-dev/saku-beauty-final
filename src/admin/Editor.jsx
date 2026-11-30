import { useEffect, useState } from 'react'
import { CATS } from '../products.js'
import { saveProduct } from '../lux/cloud.js'
import { dict } from '../data.js'

// Окно товара: добавить новый или изменить. Фото сжимается в браузере и хранится вместе с товаром,
// поэтому отдельное платное хранилище не нужно.
const EMPTY = { ru: '', kg: '', en: '' }
const tri = v => ({ ...EMPTY, ...(v || {}) })

// уменьшаем фото до 900 точек и сжимаем, пока не станет меньше ~200 КБ
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Нужна картинка JPG, PNG или WEBP.')
  if (file.size > 15e6) throw new Error('Файл больше 15 МБ, выберите поменьше.')
  let bmp
  try { bmp = await createImageBitmap(file) } catch { throw new Error('Не получилось открыть картинку. Попробуйте другую.') }
  for (const side of [900, 700, 520]) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k))
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height)
    for (const q of [0.85, 0.7, 0.55]) { const u = c.toDataURL('image/jpeg', q); if (u.length < 280000) return u }
  }
  throw new Error('Картинка слишком сложная, выберите другую.')
}

export default function Editor({ p, onClose, onDone }) {
  const isNew = !p.id
  const [f, setF] = useState(() => ({ name: p.name || '', cat: p.cat || 'skincare', price: p.id ? '' : '', img: p.img || '', vol: p.info?.vol || '', d: tri(p.d), long: tri(p.info?.long), ing: tri(p.info?.ing), use: tri(p.info?.use) }))
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  useEffect(() => { const e = k => k.key === 'Escape' && onClose(); addEventListener('keydown', e); return () => removeEventListener('keydown', e) }, [onClose])
  const set = k => e => { setMsg(''); setF(x => ({ ...x, [k]: e.target.value })) }
  const setT = (k, l) => e => { setMsg(''); setF(x => ({ ...x, [k]: { ...x[k], [l]: e.target.value } })) }
  const pick = async e => {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    try { const img = await shrink(file); setMsg(''); setF(x => ({ ...x, img })) } catch (er) { setMsg(er.message) }
  }
  const submit = async e => {
    e.preventDefault()
    const price = Number(f.price)
    if (!f.name.trim()) return setMsg('Напишите название товара.')
    if (!f.d.ru.trim()) return setMsg('Напишите короткое описание на русском.')
    if (isNew && !(Number.isInteger(price) && price >= 1 && price <= 1000000)) return setMsg('Цена — целое число в сомах, от 1 до 1 000 000.')
    setBusy(true)
    // кыргызский и английский можно оставить пустыми — сайт покажет русский текст
    const doc = { id: p.id || Date.now(), name: f.name.trim(), cat: f.cat, img: f.img, price: isNew ? price : p.base || p.price || 1, hidden: false, d: f.d, vol: f.vol.trim(), long: f.long, ing: f.ing, use: f.use, ben: p.info?.ben || { ru: [], kg: [], en: [] } }
    try { await saveProduct(doc); onDone(isNew ? `Товар «${doc.name}» добавлен.` : `Товар «${doc.name}» сохранён.`) } catch (er) {
      setMsg(er?.code === 'permission-denied' ? 'База не разрешила: новые правила защиты ещё не опубликованы в Firebase.' : 'Не получилось сохранить. Проверьте интернет.'); setBusy(false)
    }
  }
  const Tri = (k, label, rows, max) => <fieldset><legend>{label}</legend>{['ru', 'kg', 'en'].map(l => <label key={l}><span>{l.toUpperCase()}</span>{rows > 1 ? <textarea rows={rows} maxLength={max} value={f[k][l]} onChange={setT(k, l)} /> : <input maxLength={max} value={f[k][l]} onChange={setT(k, l)} />}</label>)}</fieldset>
  return (
    <div className="edm" role="dialog" aria-modal="true" aria-label={isNew ? 'Новый товар' : 'Изменить товар'} onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <form className="edbox" onSubmit={submit}>
        <header><h2>{isNew ? 'Новый товар' : 'Изменить товар'}</h2><button type="button" aria-label="Закрыть" onClick={onClose}>✕</button></header>
        <div className="edgrid">
          <div className="edpic">{f.img ? <img src={f.img} alt="" /> : <span>Фото пока нет</span>}<label className="btn">{f.img ? 'Заменить фото' : 'Загрузить фото'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} /></label></div>
          <div className="edf">
            <label><span>Название</span><input maxLength={80} value={f.name} onChange={set('name')} autoFocus /></label>
            <label><span>Категория</span><select value={f.cat} onChange={set('cat')}>{CATS.map(c => <option key={c} value={c}>{dict.ru[c]}</option>)}</select></label>
            {isNew && <label><span>Цена, сом</span><input inputMode="numeric" value={f.price} onChange={set('price')} /></label>}
            <label><span>Объём</span><input maxLength={40} value={f.vol} onChange={set('vol')} placeholder="50 ml" /></label>
          </div>
        </div>
        {Tri('d', 'Короткое описание', 1, 160)}{Tri('long', 'Описание', 3, 900)}{Tri('ing', 'Состав', 2, 600)}{Tri('use', 'Как применять', 2, 600)}
        <p className="note">Кыргызский и английский можно не заполнять: тогда сайт покажет русский текст.{isNew ? '' : ' Цена и наличие меняются в списке товаров, скидка — в «Акциях».'}</p>
        {msg && <div className="err" role="alert">{msg}</div>}
        <footer><button type="button" className="btn ghost" onClick={onClose}>Отмена</button><button className="btn" disabled={busy}>{busy ? 'Сохраняю…' : isNew ? 'Добавить' : 'Сохранить'}</button></footer>
      </form>
    </div>
  )
}
