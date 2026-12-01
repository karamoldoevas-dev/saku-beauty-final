import { useEffect, useRef, useState } from 'react'
import Avatar from './Avatar.jsx'
import SaleTimer from './SaleTimer.jsx'
import { byId, fmt, MAX_OFF, PRODUCTS, saleOn, CATS } from '../store.js'
import { useCart } from '../cart.js'
import { hello } from '../i18n.js'

// Заголовок: каждая буква вылетает по очереди; слова не разрываются при переносе
function Letters({ a, b }) {
  let d = 0
  const word = (w, k) => <span className="wd" key={k}>{[...w].map((c, i) => <span className="ch" key={i} style={{ animationDelay: `${(d++) * 0.035}s` }}>{c}</span>)}</span>
  const words = s => s.split(' ').flatMap((w, i, arr) => i < arr.length - 1 ? [word(w, i), ' '] : [word(w, i)])
  return <h1 id="h1" key={a + b}>{words(a)} <em>{words(b)}</em></h1>
}

// 3D-карточка «Выбор недели»: 4 товара сменяются сами каждые 4,5 сек, наклоняется за мышкой
function Card3D({ t, onAdd }) {
  const W = [9, 1, 4, 11].map(id => byId[id]).filter(Boolean)
  const [i, setI] = useState(0), [swap, setSwap] = useState(false), [shown, setShown] = useState(0), { cart } = useCart()
  const card = useRef(null), timer = useRef(null), paused = useRef(false)
  const go = k => {
    setI(k); setSwap(true)
    setTimeout(() => { setShown(k); setSwap(false) }, 350)
    clearTimeout(timer.current); timer.current = setTimeout(() => { if (!paused.current) go((k + 1) % W.length) }, 4500)
  }
  useEffect(() => { go(0); return () => clearTimeout(timer.current) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // наклон за мышкой (на телефоне мышки нет — карточка просто ровная)
  useEffect(() => {
    const c = card.current
    const mv = e => {
      const r = c.getBoundingClientRect(); if (r.bottom < 0) return
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5, cl = v => Math.max(-0.6, Math.min(0.6, v))
      c.style.transform = `rotateY(${cl(x) * 22}deg) rotateX(${-cl(y) * 22}deg)`
      c.style.setProperty('--gx', (x + 0.5) * 100 + '%'); c.style.setProperty('--gy', (y + 0.5) * 100 + '%')
    }
    addEventListener('pointermove', mv); return () => removeEventListener('pointermove', mv)
  }, [])
  const p = W[shown], ok = !!cart[W[i].id]
  return (
    <div className="stage">
      <div className="card3d" id="c3d" ref={card}
        onMouseEnter={() => { paused.current = true; clearTimeout(timer.current) }}
        onMouseLeave={() => { paused.current = false; timer.current = setTimeout(() => go((i + 1) % W.length), 2500) }}>
        <span className="ring" />
        <div className="pics">{W.map((w, k) => <img key={w.id} src={w.img} alt={w.name} className={k === i ? 'on' : ''} />)}</div>
        <span className="gloss" />
        <div className={'chip c1' + (swap ? ' swap' : '')}><span>{t('hk')[shown]}</span><b>{p.name.replace(/ (Parfum|Serum|Rouge)$/, '')}</b></div>
        <div className={'chip c2' + (swap ? ' swap' : '')}>{t('today')}<b>{fmt(p.price)} {t('cur')}</b></div>
        <button className={'hadd' + (ok ? ' ok' : '')} disabled={W[i].out} aria-label={W[i].out ? t('soldOut') : ok ? t('goCart') : t('toCart')} onClick={() => onAdd(W[i].id)}>{ok ? '✓' : '+'}</button>
      </div>
      <div className="hdots">{W.map((w, k) => <button key={w.id} aria-label={w.name} className={k === i ? 'on' : ''} onClick={() => go(k)}><i key={k === i ? 'a' + i : 'b'} /></button>)}</div>
    </div>
  )
}

export default function Hero({ t, lang, user, onProfile, onCat, onCatalog, onQuiz, onAdd }) {
  const first = user ? String(user.name).trim().split(/\s+/)[0] : ''
  const rated = PRODUCTS.filter(p => p.rating), avg = rated.length ? (rated.reduce((s, p) => s + p.rating, 0) / rated.length).toFixed(1) : '5.0'
  return (
    <section className="hero">
      <div>
        {/* приветствие: «Добрый день, Айжан» с фото, или приглашение войти */}
        <button className="hi" id="hi" type="button" onClick={onProfile}>
          <Avatar user={user} />
          <span>{user ? <>{hello(lang)}, <b>{first}</b></> : <>{t('welcome')} <b>SAKU</b> · {t('signInShort')}</>}</span>
        </button>
        {saleOn() && <span className="eyebrow"><i />{t('saleLeft').replace('{p}', MAX_OFF)} <b><SaleTimer d={t('d')} /></b></span>}
        <Letters a={t('h1a')} b={t('h1b')} />
        <p>{t('heroText')}</p>
        <div className="ask" id="ask">
          <small>{user ? t('askName')(first) : t('ask')}</small>
          <div>
            {CATS.map(c => <button key={c} onClick={() => onCat(c)}>{c === 'perfume' ? t('aroma') : t(c)}</button>)}
            {saleOn() && <button className="s" onClick={() => onCat('sale')}>{t('saleW')}</button>}
          </div>
        </div>
        <div className="btns"><button className="mag gold" onClick={onCatalog}>{t('seeAll')}</button><button className="mag ghost" onClick={onQuiz}>{t('pickCare')}</button></div>
        <div className="trust">
          <div><b>{PRODUCTS.length}</b><span>{t('tProducts')}</span></div>
          <div><b>{avg} ★</b><span>{t('tRating')}</span></div>
          <div><b>{t('tDay')}</b><span>{t('tDelivery')}</span></div>
        </div>
      </div>
      <Card3D t={t} onAdd={onAdd} />
    </section>
  )
}
