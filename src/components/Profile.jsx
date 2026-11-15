import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Package, Heart, Gift, MapPin, LogOut, ShoppingBag, Apple, Copy, Check, Mail, ChevronRight, Sun, Moon, Music } from 'lucide-react'
import { products, banks } from '../data.js'
import { extra, off } from '../extra.js'
import Art from './Art.jsx'

// Отдельная страница «Профиль» — открывается на весь экран, как в больших магазинах.
// Данные профиля и заказы хранятся в браузере (localStorage), сервера нет.

const T = {
  ru: { title: 'Профиль', hello: 'Здравствуйте', via: 'Вход через', orders: 'Мои заказы', noOrders: 'Заказов пока нет. Самое время что-нибудь выбрать 🌸', items: 'товаров',
    wish: 'Избранное', noWish: 'Нажимайте ♡ на товарах — они появятся здесь', promo: 'Мои промокоды', promoText: '−10% на заказ', copy: 'Скопировать', copied: 'Скопировано',
    data: 'Мои данные', name: 'Имя', email: 'Почта', city: 'Город доставки', settings: 'Настройки', lang: 'Язык', theme: 'Тема', music: 'Музыка', on: 'вкл', off: 'выкл',
    logout: 'Выйти из профиля', rec: 'Рекомендуем для вас', paid: 'Оплачено (демо)', total: 'Сумма', demo: 'Демо-профиль: данные хранятся только в этом браузере.' },
  kg: { title: 'Профиль', hello: 'Саламатсызбы', via: 'Кирүү:', orders: 'Менин буйрутмаларым', noOrders: 'Азырынча буйрутма жок. Бир нерсе тандаганга убакыт 🌸', items: 'товар',
    wish: 'Тандалмалар', noWish: 'Товарлардагы ♡ басыңыз — алар бул жерде пайда болот', promo: 'Менин промокоддорум', promoText: 'буйрутмага −10%', copy: 'Көчүрүү', copied: 'Көчүрүлдү',
    data: 'Менин маалыматтарым', name: 'Аты', email: 'Почта', city: 'Жеткирүү шаары', settings: 'Жөндөөлөр', lang: 'Тил', theme: 'Тема', music: 'Музыка', on: 'күйүк', off: 'өчүк',
    logout: 'Профилден чыгуу', rec: 'Сизге сунуштайбыз', paid: 'Төлөндү (демо)', total: 'Суммасы', demo: 'Демо-профиль: маалыматтар ушул браузерде гана сакталат.' },
  en: { title: 'Profile', hello: 'Hello', via: 'Signed in with', orders: 'My orders', noOrders: 'No orders yet. A perfect time to pick something 🌸', items: 'items',
    wish: 'Wishlist', noWish: 'Tap ♡ on products and they will appear here', promo: 'My promo codes', promoText: '−10% on your order', copy: 'Copy', copied: 'Copied',
    data: 'My details', name: 'Name', email: 'Email', city: 'Delivery city', settings: 'Settings', lang: 'Language', theme: 'Theme', music: 'Music', on: 'on', off: 'off',
    logout: 'Sign out', rec: 'Recommended for you', paid: 'Paid (demo)', total: 'Total', demo: 'Demo profile: data is stored only in this browser.' },
}

const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } }

export default function Profile({ open, user, lang, t, money, wish, place, placeLabel, theme, music, onClose, onLogout, onOpen, onAdd, onLang, onTheme, onMusic, onMap }) {
  const L = T[lang]
  const [orders, setOrders] = useState([])
  const [copied, setCopied] = useState(false)
  useEffect(() => { if (open) setOrders(read('saku-orders-kgs', [])) }, [open])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])

  const liked = products.filter(p => wish.includes(p.id))
  // реклама внизу: сначала товары со скидкой, потом с лучшим рейтингом
  const rec = [...products].sort((a, b) => off(b) - off(a) || b.rating - a.rating).slice(0, 8)
  const copy = () => { try { navigator.clipboard.writeText('SAKU10') } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1500) }
  const bank = id => banks.find(b => b.id === id)

  return (
    <AnimatePresence>
      {open && user && (
        <motion.div className="full profile" role="dialog" aria-modal="true" aria-label={L.title}
          initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.3 }}>
          <div className="wrap full-in">
            <div className="drawer-head">
              <h2>{L.title}</h2>
              <button className="icon" onClick={onClose} aria-label={t('close')}><X size={22} /></button>
            </div>

            {/* шапка профиля: аватар, имя, способ входа */}
            <div className="pf-hero">
              <span className="pf-ava">{(user.name || '?')[0].toUpperCase()}</span>
              <div className="pf-who">
                <small>{L.hello},</small>
                <h3>{user.name || '—'}</h3>
                <span className="pf-via">{L.via} {user.provider === 'google' ? <><span className="g-mark sm">G</span> Google</> : <><Apple size={15} /> Apple</>} · {user.email}</span>
              </div>
            </div>

            <div className="pf-stats">
              <a href="#pf-orders"><Package size={20} /><b>{orders.length}</b><span>{L.orders}</span></a>
              <a href="#pf-wish"><Heart size={20} /><b>{liked.length}</b><span>{L.wish}</span></a>
              <a href="#pf-promo"><Gift size={20} /><b>1</b><span>{L.promo}</span></a>
            </div>

            <div className="pf-grid">
              {/* заказы */}
              <section id="pf-orders" className="pf-card">
                <h3><Package size={20} /> {L.orders}</h3>
                {orders.length === 0 ? <p className="hint">{L.noOrders}</p> : orders.map(o => (
                  <div className="pf-order" key={o.no}>
                    <div className="pf-order-top"><b>{o.no}</b><span className="rc-green">✓ {L.paid}</span></div>
                    <small>{o.date}</small>
                    <p>{o.items.join(', ')}</p>
                    <div className="pf-order-top">
                      <span className="rc-pm small">{bank(o.method)?.logo ? <img src={bank(o.method).logo} alt="" /> : null}{bank(o.method)?.name || t('cardDemo')}</span>
                      <b>{money(o.total)}</b>
                    </div>
                  </div>
                ))}
              </section>

              <div className="pf-col">
                {/* избранное */}
                <section id="pf-wish" className="pf-card">
                  <h3><Heart size={20} /> {L.wish}</h3>
                  {liked.length === 0 ? <p className="hint">{L.noWish}</p> : (
                    <div className="pf-mini-row">
                      {liked.map(p => <button key={p.id} className="pf-mini" onClick={() => onOpen(p)}><Art p={p} /><span>{p.name}</span></button>)}
                    </div>
                  )}
                </section>

                {/* промокод */}
                <section id="pf-promo" className="pf-card pf-promo">
                  <h3><Gift size={20} /> {L.promo}</h3>
                  <div className="pf-code"><b>SAKU10</b><span>{L.promoText}</span>
                    <button onClick={copy}>{copied ? <><Check size={15} /> {L.copied}</> : <><Copy size={15} /> {L.copy}</>}</button>
                  </div>
                </section>

                {/* данные */}
                <section className="pf-card">
                  <h3>{L.data}</h3>
                  <div className="pf-row"><span>{L.name}</span><b>{user.name}</b></div>
                  <div className="pf-row"><span><Mail size={15} /> {L.email}</span><b>{user.email}</b></div>
                  <button className="pf-row pf-link" onClick={onMap}><span><MapPin size={15} /> {L.city}</span><b>{placeLabel} <ChevronRight size={15} /></b></button>
                </section>

                {/* настройки */}
                <section className="pf-card">
                  <h3>{L.settings}</h3>
                  <div className="pf-row"><span>{L.lang}</span>
                    <span className="pf-langs">{['ru', 'kg', 'en'].map(l => <button key={l} className={l === lang ? 'on' : ''} onClick={() => onLang(l)}>{l.toUpperCase()}</button>)}</span>
                  </div>
                  <button className="pf-row pf-link" onClick={onTheme}><span>{theme === 'light' ? <Sun size={15} /> : <Moon size={15} />} {L.theme}</span><b>{theme === 'light' ? '☀' : '🌙'}</b></button>
                  <button className="pf-row pf-link" onClick={onMusic}><span><Music size={15} /> {L.music}</span><b>{music ? L.on : L.off}</b></button>
                </section>

                <button className="btn ghost pf-out" onClick={onLogout}><LogOut size={17} /> {L.logout}</button>
                <small className="pf-demo">{L.demo}</small>
              </div>
            </div>

            {/* реклама наших товаров внизу */}
            <section className="pf-rec">
              <h3>{L.rec}</h3>
              <div className="also-row">
                {rec.map(p => (
                  <div className="also-card" key={p.id}>
                    <div className="also-img" onClick={() => onOpen(p)} role="button" tabIndex={0}>
                      <Art p={p} />
                      {off(p) > 0 && <span className="sale-badge">−{off(p)}%</span>}
                      <button className="also-add" onClick={e => { e.stopPropagation(); onAdd(p.id) }} aria-label={t('add') + ': ' + p.name}><ShoppingBag size={17} /></button>
                    </div>
                    <strong>{p.name}</strong>
                    <span className="pf-price"><b className={off(p) ? 'sale' : ''}>{money(p.price)}</b>{off(p) > 0 && <s>{money(extra[p.id].old)}</s>}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
