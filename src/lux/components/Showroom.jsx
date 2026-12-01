import { useEffect, useRef, useState } from 'react'
import { byId, fmt } from '../store.js'
import { useCart } from '../cart.js'

// Шоурум оттенков помады: нажал на цвет — весь блок окрашивается в него.
// Сам по себе каждые 3 сек показывает следующий оттенок, пока клиент не выбрал сам.
const COLORS = ['#9e1b3c', '#c2185b', '#d4586e', '#b5543b', '#7a1f2b', '#e07a7a']
const LIP_ID = 4 // Velvet Lip Rouge

export default function Showroom({ t, onAdd }) {
  const [i, setI] = useState(0), { cart, shades } = useCart(), auto = useRef(true)
  const names = t('shades'), lip = byId[LIP_ID], ok = !!cart[LIP_ID] && shades[LIP_ID] === names[i][0] // именно этот оттенок уже в корзине
  useEffect(() => { document.documentElement.style.setProperty('--shade', COLORS[i]) }, [i])
  useEffect(() => { const id = setInterval(() => { if (auto.current) setI(k => (k + 1) % COLORS.length) }, 3000); return () => clearInterval(id) }, [])
  return (
    <section className="sec"><div className="show rv" id="show">
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div className="k">{t('shKick')}</div>
        <h2>{t('shA')} <em>{t('shB')}</em> {t('shC')}</h2>
        <p>{t('shText')}</p>
        <div className="sw" id="sw">
          {COLORS.map((c, k) => <button key={c} style={{ '--c': c }} className={k === i ? 'on' : ''} aria-label={names[k][0]} onClick={() => { auto.current = false; setI(k) }} />)}
        </div>
        <div className="shname">{names[i][0]}<small>{names[i][1]}</small></div>
        <div className="buy"><b>{fmt(lip.price)} {t('cur')}</b>
          <button className="mag gold" disabled={lip.out} onClick={() => { auto.current = false; onAdd(LIP_ID, names[i][0]) }}>{lip.out ? t('soldOut') : ok ? t('goCart') : t('shBuy')}</button></div>
      </div>
      <div className="lipstage"><div className="lip"><div className="bullet" /><div className="neck" /><div className="case" /></div>
        <span className="drop" style={{ left: '18%', top: '22%' }} /><span className="drop" style={{ right: '20%', top: '30%', animationDelay: '1s', width: 9, height: 9 }} /><span className="drop" style={{ left: '28%', bottom: '18%', animationDelay: '2s', width: 11, height: 11 }} /></div>
    </div></section>
  )
}
