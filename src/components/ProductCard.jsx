import { motion } from 'framer-motion'
import { Heart, Star, ShoppingCart } from 'lucide-react'
import Art from './Art.jsx'
import { extra, off, when, W } from '../extra.js'

// Карточка товара — используется в магазине, хитах и новинках.
// Как на маркетплейсе: скидка, старая цена, число оценок и срок доставки на кнопке.
export default function ProductCard({ p, lang, t, money, wished, onWish, onAdd, onOpen, badge, delay = 0 }) {
  const x = extra[p.id] || {}
  const sale = off(p)
  return (
    <motion.article className="card" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }} whileHover={{ y: -6 }} transition={{ duration: 0.5, delay }}>
      <div className="art">
        <button className="open-pd" onClick={() => onOpen(p)} aria-label={t('pdOpen') + ': ' + p.name}><Art p={p} /></button>
        {badge && <span className={'card-badge ' + badge}>{t(badge === 'hit' ? 'tagHit' : 'new')}</span>}
        {sale > 0 && <span className="sale-badge">−{sale}%</span>}
        {sale > 0 ? <span className="deal bf">{W[lang].bf}</span> : x.good ? <span className="deal good">{W[lang].good}</span> : null}
        <button className={'heart' + (wished ? ' on' : '')} onClick={() => onWish(p.id)} aria-label={t('wish')}>
          <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="info">
        <div className="price-row">
          <strong className={sale ? 'now sale' : 'now'}>{money(p.price)}</strong>
          {sale > 0 && <s className="old">{money(x.old)}</s>}
        </div>
        <div className="top"><small>{t(p.cat)}</small><small>SAKU BEAUTY</small></div>
        <h3><button className="name-btn" onClick={() => onOpen(p)}>{p.name}</button></h3>
        <p>{p.d[lang]}</p>
        <div className="stars" aria-label={String(p.rating)}>
          <Star size={14} fill="currentColor" />
          <span><b>{p.rating}</b> · {x.rev || 0} {W[lang].reviews}</span>
        </div>
        <motion.button className="buy-btn" whileTap={{ scale: 0.95 }} onClick={() => onAdd(p.id)} aria-label={t('add') + ': ' + p.name}>
          <ShoppingCart size={17} />
          <span>{x.days ? when(x.days, lang) : t('add')}</span>
        </motion.button>
      </div>
    </motion.article>
  )
}
