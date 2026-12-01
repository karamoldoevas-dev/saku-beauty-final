import Icon from '../icons.jsx'
import { fmt } from '../store.js'
import { useCart } from '../cart.js'
import LivePrice from './LivePrice.jsx'
import { fun } from '../../extra.js'

// Фото товара; если фото ещё нет — красивая заглушка в цветах товара с первой буквой
export function Pic({ p, t }) {
  if (p.img) return <img src={p.img} alt={p.name} loading="lazy" />
  return <div className="noimg" style={{ '--c1': p.c1, '--c2': p.c2 }}><div><b>{p.name[0]}</b><small>{t('soon')}</small></div></div>
}

// Карточка товара «К7»: золотая нить бежит по краю и лёгкий 3D-наклон (стили .pcard в lux.css)
export default function ProductCard({ p, t, lang, wished, onWish, onAdd, onOpen, delay = 0 }) {
  const ok = !!useCart().cart[p.id] // уже в корзине — кнопка ведёт в корзину
  return (
    <article className={'pcard' + (p.old ? ' onsale' : '') + (p.out ? ' sold' : '')} style={{ animationDelay: `${delay}s` }}>
      {/* С1: у товара со скидкой карточка светится, сверху качается бирка «−20%» */}
      {p.old ? <span className="swing">−{Math.round((1 - p.price / p.old) * 100)}%</span> : null}
      {/* нажали на фото или название — открывается окно товара */}
      <div className="ph" onClick={e => { if (!e.target.closest('.hrt')) onOpen(p) }}>
        <Pic p={p} t={t} />
        <button className={'hrt' + (wished ? ' on' : '')} aria-label={t('toWish')} aria-pressed={wished} onClick={() => onWish(p.id)}><Icon n="heart" /></button>
      </div>
      <div className="m">
        <small className="c">{t(p.cat)}</small>{/* с клавиатуры и пульта телевизора: стрелкой на название, OK — открыть */}<h3 role="button" tabIndex={0} onClick={() => onOpen(p)} onKeyDown={e => { if (e.key === 'Enter') onOpen(p) }}>{p.name}</h3><p>{p.d[lang]}</p>
        {p.old && fun[p.id] ? <em className="fun">{fun[p.id][lang]}</em> : null}
        <div className="st"><b>{p.rating ? `★ ${p.rating}` : t('fresh')}</b></div>
        <div className="row">
          <div className={'pr' + (p.old ? ' sale' : '')}><LivePrice value={p.price} cur={t('cur')} />{p.old ? <s>{fmt(p.old)}</s> : null}</div>
          <button disabled={p.out} className={'add' + (ok ? ' ok' : '')} aria-label={p.out ? t('soldOut') : ok ? t('goCart') : t('toCart')} onClick={() => onAdd(p.id)}>
            {p.out ? t('soldOut') : ok ? t('goCart') : <><Icon n="bag" />{t('toCart')}</>}
          </button>
        </div>
      </div>
    </article>
  )
}
