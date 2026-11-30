import { useState } from 'react'
import { CATS, PRODUCTS, fmt } from '../store.js'

// Фильтры каталога: категория, цена до…, рейтинг, только со скидкой, только в наличии + сортировка.
export const START = { max: 0, rate: 0, sale: false, stock: false, sort: 'pop' }
const T = {
  ru: { f: 'Фильтры', cat: 'Категория', all: 'Все', price: 'Цена до', any: 'любая', rate: 'Рейтинг от', sale: 'Со скидкой', stock: 'В наличии', sort: 'Сортировка', pop: 'Сначала популярные', cheap: 'Сначала дешёвые', dear: 'Сначала дорогие', name: 'По названию', reset: 'Сбросить', n: n => `Подходит товаров: ${n}` },
  kg: { f: 'Чыпкалар', cat: 'Категория', all: 'Баары', price: 'Баасы чейин', any: 'каалаган', rate: 'Рейтинг', sale: 'Арзандатуу менен', stock: 'Сатыкта бар', sort: 'Иреттөө', pop: 'Адегенде популярдуулар', cheap: 'Адегенде арзандар', dear: 'Адегенде кымбаттар', name: 'Аталышы боюнча', reset: 'Тазалоо', n: n => `Ылайыктуу товарлар: ${n}` },
  en: { f: 'Filters', cat: 'Category', all: 'All', price: 'Price up to', any: 'any', rate: 'Rating from', sale: 'On sale', stock: 'In stock', sort: 'Sort by', pop: 'Most popular', cheap: 'Price: low to high', dear: 'Price: high to low', name: 'Name', reset: 'Reset', n: n => `Products found: ${n}` },
}
export const active = f => f.max > 0 || f.rate > 0 || f.sale || f.stock || f.sort !== 'pop'
export const passes = (p, f) => (!f.max || p.price <= f.max) && (!f.rate || p.rating >= f.rate) && (!f.sale || p.old > 0) && (!f.stock || !p.out)
export const sorted = (list, f) => f.sort === 'pop' ? list : [...list].sort((a, b) => (f.sort === 'cheap' ? a.price - b.price : f.sort === 'dear' ? b.price - a.price : a.name.localeCompare(b.name)))

export default function Filters({ f, setF, lang, t, tab, setTab, count }) {
  const l = T[lang], [open, setOpen] = useState(false), on = active(f)
  const top = Math.max(1000, Math.ceil(Math.max(0, ...PRODUCTS.map(p => p.price)) / 100) * 100)
  const set = x => setF({ ...f, ...x })
  return (
    <div className="flt">
      <div className="flbar">
        <button type="button" className={'flb' + (open ? ' on' : '')} aria-expanded={open} onClick={() => setOpen(o => !o)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6" /></svg>{l.f}{on && <i />}</button>
        <label className="fls"><span>{l.sort}</span><select value={f.sort} onChange={e => set({ sort: e.target.value })}>{['pop', 'cheap', 'dear', 'name'].map(k => <option key={k} value={k}>{l[k]}</option>)}</select></label>
      </div>
      {open && <div className="flp">
        <div className="flr"><b>{l.cat}</b><div>{['all', ...CATS].map(c => <button key={c} type="button" className={tab === c ? 'on' : ''} aria-pressed={tab === c} onClick={() => setTab(c)}>{c === 'all' ? l.all : t(c)}</button>)}</div></div>
        <label className="flr"><b>{l.price}: {f.max ? `${fmt(f.max)} ${t('cur')}` : l.any}</b><input type="range" min="300" max={top} step="100" value={f.max || top} onChange={e => set({ max: +e.target.value >= top ? 0 : +e.target.value })} /></label>
        <div className="flr"><b>{l.rate}</b><div>{[0, 4.5, 4.7, 4.9].map(r => <button key={r} type="button" className={f.rate === r ? 'on' : ''} aria-pressed={f.rate === r} onClick={() => set({ rate: r })}>{r ? `★ ${r}` : l.any}</button>)}</div></div>
        <div className="flr"><div><button type="button" className={f.sale ? 'on' : ''} aria-pressed={f.sale} onClick={() => set({ sale: !f.sale })}>{l.sale}</button><button type="button" className={f.stock ? 'on' : ''} aria-pressed={f.stock} onClick={() => set({ stock: !f.stock })}>{l.stock}</button></div></div>
        <div className="flend"><span>{l.n(count)}</span>{on && <button type="button" onClick={() => setF(START)}>{l.reset}</button>}</div>
      </div>}
    </div>
  )
}
