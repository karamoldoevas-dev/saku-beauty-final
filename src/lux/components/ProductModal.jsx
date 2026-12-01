import { useEffect, useState } from 'react'
import { productReviews, fmtDate } from '../../reviews.js'
import { PRODUCTS, fmt } from '../store.js'
import { MAX_QTY, useCart } from '../cart.js'
import Icon from '../icons.jsx'
import Booking from './Booking.jsx'
import { ReviewBlock } from './ProductReviews.jsx'
import { Pic } from './ProductCard.jsx'

// Окно товара: фото, оценка, цена, объём, вкладки «Описание · Состав · Польза · Как применять»,
// количество + «В корзину» + избранное, отзывы и «Вам также понравится».
// Все тексты — на 3 языках (описания из src/details.js, подписи из старого словаря сайта).
const TABS = [['desc', 'pdDesc'], ['ing', 'pdIng'], ['ben', 'pdBen'], ['use', 'pdUse']]
const NOTE = {
  ru: 'Пока здесь примеры отзывов. Настоящие отзывы покупателей появятся после проверки администратором.',
  kg: 'Азырынча бул жерде пикирлердин үлгүлөрү. Чыныгы пикирлер администратор текшергенден кийин чыгат.',
  en: 'For now these are sample reviews. Real customer reviews will appear after the administrator checks them.',
}

export default function ProductModal({ p, onClose, onPick, t, lang, wished, onWish, onAdd, shade, user, bookings, onBook, list, myRevs, todo }) {
  const [tab, setTab] = useState('desc'), [pick, setPick] = useState(1), { cart, setQty } = useCart()
  // товара ещё нет в корзине — выбираем, сколько положить; уже лежит — + и − меняют количество в самой корзине
  const ok = !!(p && cart[p.id]), qty = ok ? cart[p.id] : pick, change = n => (ok ? setQty(p.id, n) : setPick(n))
  useEffect(() => { setTab((TABS.find(([k]) => (k === 'desc' ? p?.info?.long?.ru : k === 'ben' ? p?.info?.ben?.ru?.length : p?.info?.[k]?.ru)) || ['desc'])[0]); setPick(1) }, [p?.id])
  useEffect(() => {
    document.body.classList.toggle('pd-open', !!p)
    if (!p) return
    const esc = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [p, onClose])
  if (!p) return <div className="pdm" aria-hidden="true" />
  const info = p.info
  const has = k => !!(info && (k === 'desc' ? info.long?.ru : k === 'ben' ? info.ben?.ru?.length : info[k]?.ru)) // пустые вкладки не показываем
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0
  const revs = p.rating ? productReviews(p) : [] // у нового товара отзывов ещё нет, примеры не показываем
  const more = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4)
  const stars = n => [1, 2, 3, 4, 5].map(i => <span key={i} className={i <= Math.round(n) ? 'on' : ''}>★</span>)
  return (
    <div className="pdm open" role="dialog" aria-modal="true" aria-label={p.name} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="pdbox" key={p.id}>
        <button className="pdx" aria-label={t('close')} onClick={onClose}>✕</button>
        <div className="pdgrid">
          <div className="pdpic"><Pic p={p} t={t} />{off ? <span className="off">−{off}%</span> : null}</div>
          <div className="pdbody">
            <div className="pdtop"><small>{t(p.cat)}</small><small>SAKU BEAUTY</small></div>
            <h2>{p.name}</h2>
            {p.rating ? <div className="pdstars">{stars(p.rating)}<b>{p.rating}</b></div> : <div className="pdstars"><b>{t('fresh')}</b></div>}
            <div className="pdprice"><b className={off ? 'sale' : ''}>{fmt(p.price)} {t('cur')}</b>{off ? <s>{fmt(p.old)}</s> : null}{info?.vol && <small>· {info.vol}</small>}</div>
            <p className="pdlead">{p.d[lang]}{shade ? ` · ${shade}` : ''}</p>
            {TABS.some(([k]) => has(k)) && <>
              <div className="pdtabs" role="tablist">{TABS.filter(([k]) => has(k)).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t(l)}</button>)}</div>
              <div className="pdpanel" key={tab + lang}>
                {tab === 'desc' && has('desc') && <p>{info.long[lang]}</p>}
                {tab === 'ing' && has('ing') && <p>{info.ing[lang]}</p>}
                {tab === 'ben' && has('ben') && <ul>{info.ben[lang].map(b => <li key={b}>{b}</li>)}</ul>}
                {tab === 'use' && has('use') && <p>{info.use[lang]}</p>}
              </div>
            </>}
            <div className="pdbuy">
              <div className="pdqty" aria-label={t('pdQty')}>
                <button aria-label="−" disabled={qty === 1} onClick={() => change(Math.max(1, qty - 1))}>−</button><span>{qty}</span>
                <button aria-label="+" disabled={qty >= MAX_QTY} title={qty >= MAX_QTY ? t('maxQty') : undefined} onClick={() => change(Math.min(MAX_QTY, qty + 1))}>+</button></div>
              <button disabled={p.out} className={'mag gold pdadd' + (ok ? ' ok' : '')} onClick={() => onAdd(p.id, null, qty)}>
                {p.out ? t('soldOut') : ok ? t('goCart') : <>{t('pdAddN')} · {fmt(p.price * qty)} {t('cur')}</>}</button>
              <button className={'pdwish' + (wished ? ' on' : '')} aria-label={wished ? t('pdWishOn') : t('pdWishAdd')} aria-pressed={wished} onClick={() => onWish(p.id)}><Icon n="heart" /></button>
            </div>
            <Booking p={p} qty={qty} lang={lang} t={t} user={user} bookings={bookings} onBook={onBook} />
            <p className="pdnote"><span className="dot" />{p.out ? t('soldOut') : t('pdStock')} · {t('pdShip')}</p>
            <ReviewBlock p={p} lang={lang} t={t} user={user} list={list} mine={myRevs} todo={todo} samples={revs.length > 0 && <><p className="pdrvnote">{NOTE[lang]}</p>
              {revs.map((r, i) => (
                <div className="pdrev" key={i}>
                  <div className="pdrvtop"><i>{r.who[lang][0]}</i><span><b>{r.who[lang]}</b> · {r.who.city[lang]}<small>{fmtDate(r.date, lang)}</small></span><em>{stars(r.rating)}</em></div>
                  <p>{r.text[lang].replace('{p}', p.name)}</p>
                </div>))}
            </>} />
          </div>
        </div>
        {more.length > 0 && <div className="pdmore"><h3>{t('pdMore')}</h3>
          <div className="pdmrow">{more.map(x => (
            <button key={x.id} className="pdmini" onClick={() => onPick(x)}><span className="mp"><Pic p={x} t={t} /></span><b>{x.name}</b><span>{fmt(x.price)} {t('cur')}</span></button>))}</div></div>}
      </div>
    </div>
  )
}
