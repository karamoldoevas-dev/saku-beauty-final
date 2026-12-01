import { useEffect, useRef, useState } from 'react'
import { byId, fmt } from '../store.js'
import { useCart } from '../cart.js'
import { Pic } from './ProductCard.jsx'

// 3D-карусель хитов: карточки стоят по кругу и медленно вращаются, при наведении — останавливаются.
// Радиус круга считается от настоящей ширины карточки и пересчитывается при смене размера экрана
// (иначе на узком экране карточки «слипаются» в квадрат).
const HITS = [1, 2, 4, 5, 9, 10, 11, 12]

export default function Carousel3D({ t, onAdd, onOpen }) {
  const ring = useRef(null), [R, setR] = useState(380), { cart } = useCart()
  const list = HITS.map(id => byId[id]).filter(Boolean)
  useEffect(() => {
    const el = ring.current
    const place = () => { const w = el.offsetWidth; if (w) setR(Math.round(w * (w < 220 ? 1.32 : 1.52))) }
    place()
    const ro = new ResizeObserver(place); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <section className="sec" id="hits">
      <div className="sh rv"><small>{t('hitsKick')}</small><h2>{t('hitsTitle')}</h2><p>{t('hitsText')}</p></div>
      <div className="carousel"><div className="ring3d" ref={ring}>
        {list.map((p, i) => (
          <div className="slide" key={p.id} onClick={e => { if (!e.target.closest('button')) onOpen(p) }} style={{ transform: `rotateY(${i * 360 / list.length}deg) translateZ(${R}px)` }}>
            <Pic p={p} t={t} />
            {p.old ? <span className="off">−{Math.round((1 - p.price / p.old) * 100)}%</span> : null}
            <div><small>{t(p.cat)}</small><h3>{p.name}</h3>
              <div className="pr"><span><b>{fmt(p.price)} {t('cur')}</b>{p.old ? <s>{fmt(p.old)}</s> : null}</span>
                <button disabled={p.out} title={p.out ? t('soldOut') : undefined} className={cart[p.id] ? 'ok' : ''} aria-label={p.out ? t('soldOut') : cart[p.id] ? t('goCart') : t('toCart')} onClick={() => onAdd(p.id)}>{cart[p.id] ? '✓' : '+'}</button></div></div>
          </div>
        ))}
      </div></div>
    </section>
  )
}
