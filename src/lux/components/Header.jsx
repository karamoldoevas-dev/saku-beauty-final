import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Icon from '../icons.jsx'
import Avatar from './Avatar.jsx'
import SearchBox from './SearchBox.jsx'
import SaleTimer from './SaleTimer.jsx'
import { CityButton } from './CityPicker.jsx'
import { CATS, MAX_OFF, fmt, saleOn } from '../store.js'

// Категории в шапке: под ними сама переезжает стеклянная «капсула» (каждые 3,5 сек),
// при наведении мышкой капсула идёт к выбранной категории.
function NavCapsule({ t, onCat }) {
  const btns = useRef([]), [pos, setPos] = useState({ left: 0, width: 0 }), [i, setI] = useState(0), hold = useRef(false)
  // сдвигаем капсулу, только если место правда изменилось (иначе React перерисовывал бы без конца)
  const move = k => { const b = btns.current[k]; if (b) setPos(p => (p.left === b.offsetLeft && p.width === b.offsetWidth ? p : { left: b.offsetLeft, width: b.offsetWidth })) }
  useLayoutEffect(() => { move(i) }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.fonts?.ready.then(() => move(i)) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const id = setInterval(() => { if (!hold.current) setI(k => (k + 1) % CATS.length) }, 3500); return () => clearInterval(id) }, [])
  return (
    <nav id="nav" aria-label={t('catalog')}>
      <span className="gl" style={{ left: pos.left, width: pos.width }} />
      {CATS.map((c, k) => (
        <button key={c} ref={el => { btns.current[k] = el }} onClick={() => onCat(c)}
          onMouseEnter={() => { hold.current = true; setI(k) }} onMouseLeave={() => { hold.current = false }}>{t(c)}</button>
      ))}
    </nav>
  )
}

export default function Header({ t, lang, day, onTheme, menuOpen, onMenu, onCat, onSale, user, onProfile, onWish, cartCount, cartSum, onCart, q, setQ, onSearchGo, onPick, place, onCity }) {
  // при прокрутке шапка становится компактнее
  const [small, setSmall] = useState(false)
  useEffect(() => { const f = () => setSmall(scrollY > 120); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  const first = user ? String(user.name).trim().split(/\s+/)[0] : ''
  return (
    <header className={small ? 'small' : ''}>
      <div className="hrow">
        {/* три палочки — только на большом экране; открыто — превращаются в крестик */}
        <button className="burg" id="burg" type="button" aria-label={t(menuOpen ? 'closeMenu' : 'openMenu')} aria-expanded={menuOpen} onClick={onMenu}><span /></button>
        <div className="logo">SAKU<small>BEAUTY</small></div>
        {saleOn() && <button className="salep" onClick={onSale}>{t('saleUp').replace('{p}', MAX_OFF)} <span><SaleTimer d={t('d')} /></span></button>}
        <NavCapsule t={t} onCat={onCat} />
        {/* на телефоне и планшете город стоит здесь, на большом экране — рядом с поиском */}
        <CityButton className="citysm" place={place} lang={lang} onClick={onCity} />
        <button className="theme" id="theme" aria-label={t('theme')} title={t('theme')} onClick={onTheme}><Icon n={day ? 'moon' : 'sun'} /></button>
      </div>
      <div className="srow">
        <SearchBox q={q} setQ={setQ} lang={lang} t={t} onGo={onSearchGo} onPick={onPick} onSale={onSale} />
        <div className="acts">
          <CityButton className="act" place={place} lang={lang} onClick={onCity} />
          <button className="act" id="me" type="button" onClick={onProfile}><Avatar user={user} /><b>{user ? first : t('signIn')}</b><i /></button>
          <button className="act" type="button" onClick={onWish}><Icon n="heart" /><b>{t('wish')}</b><i /></button>
        </div>
        <button className="mag gold" id="cartb" onClick={onCart}>
          <span className="bag"><Icon n="bag" />{cartCount > 0 && <em id="cnt">{cartCount}</em>}</span>
          {t('cart')} · <span id="sum">{fmt(cartSum)}</span> {t('cur')}
        </button>
      </div>
    </header>
  )
}
