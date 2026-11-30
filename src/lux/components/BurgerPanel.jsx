import { useEffect } from 'react'
import Icon from '../icons.jsx'
import Avatar from './Avatar.jsx'
import { CATS } from '../store.js'

// Меню «три палочки» как у Wildberries: простая панель слева под шапкой,
// обычный текст и значки. Внизу — выбор языка (RU / KG / EN).
export default function BurgerPanel({ open, onClose, t, lang, setLang, user, onCat, onGo, onHome, onCart, onProfile, onPage }) {
  // позиция панели — сразу под шапкой
  useEffect(() => {
    if (!open) return
    const h = document.querySelector('header')?.getBoundingClientRect()
    if (h) document.documentElement.style.setProperty('--mmt', Math.round(h.bottom + 10) + 'px')
    const esc = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open, onClose])
  useEffect(() => { document.body.classList.toggle('mm-open', open) }, [open])

  const items = [
    ['home', t('home'), onHome],
    ...CATS.map(c => [c, t(c), () => onCat(c)]),
    ['sale', t('sale'), () => onCat('sale')], ['grid', t('all'), () => onCat('all')],
    ['star', t('hits'), () => onGo('hits')], ['spark', t('quiz'), () => onGo('quiz')], ['chat', t('reviews'), () => onGo('best')],
    'sep',
    ['bag', t('cart'), onCart], ['heart', t('wish'), () => onCat('wish')], ['me', user ? t('profile') : t('signIn'), onProfile],
    'sep',
    ['truck', t('delivery'), () => onPage('delivery')], ['back', t('returns'), () => onPage('returns')], ['shield', t('privacy'), () => onPage('privacy')],
    ['info', t('about'), () => onPage('about')], ['phone', t('contacts'), () => onPage('contacts')],
  ]
  return <>
    <div className="mm-scrim" onClick={onClose} />
    <aside className="mm" id="mm" aria-label={t('catalog')} aria-hidden={!open}>
      <ul>
        {items.map((x, i) => x === 'sep' ? <li key={i} className="sep" /> : (
          <li key={i} style={{ transitionDelay: `${0.04 + i * 0.022}s` }}>
            <button type="button" className="it" onClick={() => { onClose(); x[2]() }} tabIndex={open ? 0 : -1}>
              {x[0] === 'me' ? <Avatar user={user} /> : <Icon n={x[0]} />}<span>{x[1]}</span>
            </button>
          </li>
        ))}
        <li className="sep" />
        <li className="it mm-lang"><Icon n="globe" /><span>{t('lang')}</span>
          <span className="mm-langs">{['ru', 'kg', 'en'].map(l => <button key={l} type="button" className={l === lang ? 'on' : ''} aria-pressed={l === lang} tabIndex={open ? 0 : -1} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</span>
        </li>
      </ul>
    </aside>
  </>
}
