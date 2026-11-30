import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Icon from '../icons.jsx'
import Avatar from './Avatar.jsx'

// Нижнее меню на телефоне и планшете: Главная · Каталог · Отзывы · Корзина · Профиль.
// Стеклянная капсула сама переезжает: вверху страницы — «Главная», в каталоге — «Каталог».
export default function BottomNav({ t, user, cartCount, onHome, onCatalog, onReviews, onCart, onProfile }) {
  const [on, setOn] = useState('home'), btns = useRef({}), [cap, setCap] = useState({ x: 0, w: 0 })
  // место капсулы считаем заново и при смене размера экрана (повернули телефон или планшет)
  const nav = useRef(null)
  useLayoutEffect(() => {
    const place = () => { const b = btns.current[on]; if (b && b.offsetWidth) setCap({ x: b.offsetLeft, w: b.offsetWidth }) }
    place()
    const ro = new ResizeObserver(place); ro.observe(nav.current)
    return () => ro.disconnect()
  }, [on])
  useEffect(() => {
    const f = () => {
      const c = document.getElementById('catalog')?.getBoundingClientRect()
      if (c) setOn(c.top < innerHeight * 0.5 && c.bottom > innerHeight * 0.3 ? 'cat' : 'home')
    }
    addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [])
  const B = (k, icon, label, fn, extra) => (
    <button type="button" ref={el => { btns.current[k] = el }} className={on === k ? 'on' : ''} onClick={() => { setOn(k); fn() }}>
      {icon}{extra}<span>{label}</span>
    </button>
  )
  return (
    <div className="bnav" id="bnav" ref={nav} role="navigation" aria-label="mobile">
      <i className="cap" style={{ width: cap.w, transform: `translateX(${cap.x}px)` }} />
      {B('home', <Icon n="home" />, t('home'), onHome)}
      {B('cat', <Icon n="grid" />, t('catalog'), onCatalog)}
      {B('rev', <Icon n="star" />, t('reviews'), onReviews)}
      <button type="button" onClick={onCart}><span className="bi"><Icon n="bag" />{cartCount > 0 && <b>{cartCount}</b>}</span><span>{t('cart')}</span></button>
      <button type="button" onClick={onProfile}><Avatar user={user} /><span>{user ? t('profile') : t('signIn')}</span></button>
    </div>
  )
}
