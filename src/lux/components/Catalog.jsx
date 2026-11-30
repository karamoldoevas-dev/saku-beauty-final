import { useEffect, useRef, useState } from 'react'
import ProductCard from './ProductCard.jsx'
import Filters, { START, active, passes, sorted } from './Filters.jsx'
import { PRODUCTS, hit, loading } from '../store.js'

// Каталог: сетка карточек и «Показать все». Категорию выбирают в шапке, в меню или на первом экране.
// Если клиент ищет — сверху «Найдено: N товаров» и кнопка «сбросить поиск».
export default function Catalog({ t, lang, tab, setTab, q, setQ, wish, onWish, onAdd, onOpen }) {
  const [showAll, setShowAll] = useState(false), [f, setF] = useState(START), filtered = active(f)
  const keep = useRef(false) // нажали «Показать все» внутри категории — открываем сразу все товары
  useEffect(() => { setShowAll(keep.current); keep.current = false }, [tab])
  const all = () => { if (needle) setQ(''); if (filtered) { setF(START); keep.current = true; setShowAll(true) } if (tab !== 'all') { keep.current = true; setTab('all') } else setShowAll(true) }
  const needle = q.trim().toLowerCase()
  const list = sorted(PRODUCTS.filter(p => passes(p, f) &&
    (tab === 'all' || (tab === 'sale' ? p.old : tab === 'wish' ? wish.includes(p.id) : p.cat === tab)) &&
    (!needle || hit(p, needle, lang, t(p.cat)))), f)
  const full = showAll || tab !== 'all' || needle || filtered
  const shown = full ? list : list.slice(0, matchMedia('(max-width: 700px)').matches ? 9 : 8)
  // К7: лёгкий наклон карточки за мышкой (только где есть мышка и не выключены анимации)
  const grid = useRef(null)
  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const g = grid.current
    const mv = e => {
      const c = e.target.closest('.pcard'); if (!c) return
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
      c.classList.add('tilt'); c.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`; c.style.setProperty('--ga', (90 + x * 80) + 'deg')
    }
    const out = e => { const c = e.target.closest('.pcard'); if (c && !c.contains(e.relatedTarget)) { c.style.transform = ''; c.classList.remove('tilt') } }
    g.addEventListener('pointermove', mv); g.addEventListener('pointerout', out)
    return () => { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerout', out) }
  }, [])

  return (
    <section className="sec" id="catalog">
      <div className="sh rv"><small>{t('catKick')}</small>
        {needle ? <h2 id="chead">{t('foundN')(list.length)} <button className="qclr" type="button" onClick={() => setQ('')}>{t('clear')}</button></h2> : null}
      </div>
      <Filters f={f} setF={setF} lang={lang} t={t} tab={tab} setTab={setTab} count={list.length} />
      <div className="cgrid" id="cgrid" ref={grid}>
        {loading ? Array.from({ length: 8 }, (_, i) => <div className="pcard skel" key={i} aria-hidden="true"><div className="ph" /><div className="m"><i /><i /></div></div>) : shown.length ? shown.map((p, i) => (
          <ProductCard key={p.id} p={p} t={t} lang={lang} wished={wish.includes(p.id)} onWish={onWish} onAdd={onAdd} onOpen={onOpen} delay={(i % 8) * 0.05} />
        )) : <div className="none" style={{ gridColumn: '1/-1' }}>{tab === 'wish' ? t('emptyWish') : t('emptyFind')}</div>}
      </div>
      {(!full || tab !== 'all' || filtered) && <button className="mag ghost more" onClick={all}>{t('more')}</button>}
    </section>
  )
}
