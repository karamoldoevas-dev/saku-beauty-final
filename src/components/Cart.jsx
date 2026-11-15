import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Plus, Minus, Trash2, ShoppingBag, XCircle, Landmark, CreditCard, ChevronRight, Truck } from 'lucide-react'
import Art from './Art.jsx'
import { banks, products } from '../data.js'
import { play } from '../sound.js'

const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }
const FREE_FROM = 8000 // бесплатная доставка от 8000 сом
const SHIP = 300
const blank = { name: '', surname: '', email: '', phone: '', address: '', method: 'courier', comment: '' }

const COUPONS = { SAKU10: 0.1 } // демо-промокод: −10%

// Подписи для «чека» оплаты
const RCT = {
  ru: { sending: 'Отправляем запрос в {bank}…', waitHint: 'Банк проверяет платёж. Не закрывайте страницу.', paid: 'Оплачено', order: 'Номер заказа', method: 'Способ оплаты', date: 'Дата', status: 'Статус', statusOk: 'Оплачено (демо)' },
  kg: { sending: '{bank} банкына суроо жөнөтүлүүдө…', waitHint: 'Банк төлөмдү текшерип жатат. Баракчаны жаппаңыз.', paid: 'Төлөндү', order: 'Буйрутма номери', method: 'Төлөм ыкмасы', date: 'Күнү', status: 'Абалы', statusOk: 'Төлөндү (демо)' },
  en: { sending: 'Sending request to {bank}…', waitHint: 'The bank is checking the payment. Please keep this page open.', paid: 'Paid', order: 'Order number', method: 'Payment method', date: 'Date', status: 'Status', statusOk: 'Paid (demo)' },
}

// Логотип банка или значок карты
function PmLogo({ id, name, small }) {
  const b = banks.find(x => x.id === id)
  return (
    <span className={'rc-pm' + (small ? ' small' : '')}>
      {b?.logo ? <img src={b.logo} alt="" /> : <span className="rc-card"><CreditCard size={small ? 16 : 22} /></span>}
      <span>{name}</span>
    </span>
  )
}

export default function Cart({ open, onClose, items, subtotal, t, lang = 'ru', onQty, onRemove, onClear, onAdd, user, onNeedLogin }) {
  const RC = RCT[lang] || RCT.ru
  const [note, setNote] = useState(false)   // раскрыт ли «Комментарий к заказу»
  const [promo, setPromo] = useState(false) // раскрыт ли «Промокод»
  const [code, setCode] = useState('')
  const [rate, setRate] = useState(0)       // скидка: 0.1 = 10%
  const [codeMsg, setCodeMsg] = useState('')
  const [step, setStep] = useState('cart') // cart | info | pay | wait | ok | fail | orders
  const [f, setF] = useState(blank)
  const [errs, setErrs] = useState({})
  const [pm, setPm] = useState('mbank')
  const [card, setCard] = useState('4242 4242 4242 4242')
  const [cardErr, setCardErr] = useState('')
  const [orders, setOrders] = useState(() => read('saku-orders-kgs', []))
  const [last, setLast] = useState(null)

  useEffect(() => { if (open) setStep('cart') }, [open])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])

  const discount = Math.round(subtotal * rate)
  const ship = f.method === 'pickup' || subtotal === 0 || subtotal >= FREE_FROM ? 0 : SHIP
  const total = subtotal - discount + ship
  const money = n => n.toLocaleString('ru-RU') + ' ' + t('cur')
  const count = items.reduce((s, i) => s + i.qty, 0)
  // сколько осталось до бесплатной доставки и полоска прогресса
  const left = Math.max(0, FREE_FROM - subtotal)
  const progress = Math.min(100, Math.round(subtotal / FREE_FROM * 100))
  // «Вам также понравится»: товары, которых нет в корзине, сначала из тех же категорий
  const inCart = items.map(i => i.p.id)
  const cartCats = items.map(i => i.p.cat)
  const also = products.filter(p => !inCart.includes(p.id))
    .sort((a, b) => cartCats.includes(b.cat) - cartCats.includes(a.cat) || b.rating - a.rating)
    .slice(0, 4)
  const applyCode = () => {
    const r = COUPONS[code.trim().toUpperCase()]
    setRate(r || 0)
    setCodeMsg(r ? 'couponOk' : 'couponBad')
  }
  const pmName = id => (id === 'card' ? t('cardDemo') : banks.find(b => b.id === id)?.name)
  const titles = { cart: t('cart') + (count ? ` (${count})` : ''), info: t('infoTitle'), pay: t('payTitle'), wait: t('payTitle'), ok: t('payTitle'), fail: t('payTitle'), orders: t('ordersTitle') }

  // Проверка данных покупателя
  const toPay = () => {
    const e = {}
    if (f.name.trim().length < 2) e.name = 'required'
    if (f.surname.trim().length < 2) e.surname = 'required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'badEmail'
    if (!/^\+?[\d\s()-]{9,16}$/.test(f.phone.trim())) e.phone = 'badPhone'
    if (f.method === 'courier' && f.address.trim().length < 5) e.address = 'required'
    setErrs(e)
    if (!Object.keys(e).length) setStep('pay')
  }

  // Демо-оплата: никаких настоящих платежей, всё имитируется
  const pay = (signedIn = false) => {
    const digits = card.replace(/\s/g, '')
    if (pm === 'card' && !/^\d{16}$/.test(digits)) { setCardErr('badCard'); return }
    setCardErr('')
    // не вошёл в аккаунт → сначала окно входа, после входа оплата продолжится сама
    if (!user && !signedIn) { onNeedLogin(() => pay(true)); return }
    setStep('wait')
    setTimeout(() => {
      const ok = !(pm === 'card' && digits === '4000000000000002')
      const order = {
        no: 'SAKU-' + Math.floor(100000 + Math.random() * 900000),
        date: new Date().toLocaleString(), ts: Date.now(), total, method: pm, ok,
        items: items.map(i => i.p.name + ' × ' + i.qty)
      }
      setLast(order)
      if (ok) {
        const list = [order, ...orders]
        setOrders(list)
        save('saku-orders-kgs', list)
        onClear()
        setRate(0); setCode(''); setCodeMsg('') // промокод одноразовый
      }
      setStep(ok ? 'ok' : 'fail')
      play(ok ? 'paid' : 'fail')
    }, 2200)
  }

  const field = (k, label, type = 'text') => (
    <label className="fld">{label}
      <input type={type} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} aria-invalid={!!errs[k]} />
      {errs[k] && <small className="err">{t(errs[k])}</small>}
    </label>
  )

  const summary = btn => (
    <aside className="summary">
      <h3>{t('total')}</h3>
      {step !== 'cart' && items.map(i => <div className="sum" key={i.p.id}><span>{i.p.name} × {i.qty}</span><span>{money(i.p.price * i.qty)}</span></div>)}
      <div className="sum"><span>{t('subtotal')}</span><strong>{money(subtotal)}</strong></div>
      {discount > 0 && <div className="sum disc"><span>{t('discount')} ({code.trim().toUpperCase()})</span><strong>−{money(discount)}</strong></div>}
      <div className="sum"><span>{t('delivery')}</span><strong>{ship ? money(ship) : t('free')}</strong></div>
      <div className="sum total"><span>{t('total')}</span><strong>{money(total)}</strong></div>
      {btn}
    </aside>
  )

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="full" role="dialog" aria-modal="true" aria-label={t('cart')}
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.35 }}>
          <div className="wrap full-in">
            <div className="drawer-head">
              <h2>{titles[step]}</h2>
              <div className="row-btns">
                <button className="btn ghost sm" onClick={() => setStep('orders')}>{t('ordersTitle')}</button>
                <button className="icon" onClick={onClose} aria-label={t('close')}><X size={22} /></button>
              </div>
            </div>
            {['pay', 'wait', 'ok', 'fail'].includes(step) && <p className="demo-banner">{t('demoLabel')} — {t('demoNote')}</p>}

            {step === 'cart' && (items.length === 0 ? (
              <div className="empty"><ShoppingBag size={52} strokeWidth={1.2} /><h3>{t('empty')}</h3><p>{t('emptyHint')}</p></div>
            ) : (
              <div className="full-grid">
                <div className="cart-col">
                {/* полоска до бесплатной доставки */}
                <div className="free-ship">
                  <p><Truck size={18} /> {left > 0 ? t('freeLeft').replace('{x}', money(left)) : t('freeOk')}</p>
                  <div className="fs-bar"><motion.i initial={false} animate={{ width: progress + '%' }} transition={{ duration: 0.5 }} /></div>
                </div>
                <ul className="lines">
                  <AnimatePresence initial={false}>
                    {items.map(({ p, qty }) => (
                      <motion.li key={p.id} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }}>
                        <div className="thumb"><Art p={p} /></div>
                        <div className="meta">
                          <strong>{p.name}</strong><span>{money(p.price)}</span>
                          <div className="qty">
                            <button onClick={() => onQty(p.id, -1)} aria-label="-"><Minus size={14} /></button>
                            <span>{qty}</span>
                            <button onClick={() => onQty(p.id, 1)} aria-label="+"><Plus size={14} /></button>
                          </div>
                        </div>
                        <button className="icon" onClick={() => onRemove(p.id)} aria-label={t('remove')}><Trash2 size={18} /></button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                {/* «Вам также понравится» — листается пальцем */}
                {also.length > 0 && (
                  <div className="also">
                    <h3 className="sub-h">{t('alsoLike')}</h3>
                    <div className="also-row">
                      {also.map(p => (
                        <div className="also-card" key={p.id}>
                          <div className="also-img"><Art p={p} />
                            <button className="also-add" onClick={() => onAdd(p.id)} aria-label={t('add') + ': ' + p.name}><ShoppingBag size={17} /></button>
                          </div>
                          <strong>{p.name}</strong>
                          <span>{money(p.price)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* комментарий и промокод — раскрываются по нажатию */}
                <div className="extras">
                  <button className={'pill' + (note ? ' on' : '')} onClick={() => setNote(v => !v)}>{t('orderNote')} <ChevronRight size={16} /></button>
                  <button className={'pill' + (promo ? ' on' : '')} onClick={() => setPromo(v => !v)}>{t('coupon')} <ChevronRight size={16} /></button>
                </div>
                {note && <textarea className="note" rows={3} value={f.comment} placeholder={t('notePh')} onChange={e => setF({ ...f, comment: e.target.value })} />}
                {promo && (
                  <div className="promo">
                    <div className="promo-row">
                      <input value={code} placeholder={t('couponPh')} onChange={e => setCode(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyCode()} />
                      <button className="btn sm" onClick={applyCode}>{t('apply')}</button>
                    </div>
                    {codeMsg && <small className={codeMsg === 'couponBad' ? 'err' : 'ok'}>{t(codeMsg)}</small>}
                  </div>
                )}
                </div>

                <aside className="summary">
                  <div className="sum total"><span>{t('estTotal')}</span><strong>{money(subtotal - discount)}</strong></div>
                  {discount > 0 && <div className="sum disc"><span>{t('discount')}</span><span>−{money(discount)}</span></div>}
                  <small className="ship-later">{t('shipLater')}</small>
                  <div className="cart-btns">
                    <button className="btn ghost" onClick={onClose}>{t('keepShopping')}</button>
                    <button className="btn" onClick={() => setStep('info')}>{t('checkout')}</button>
                  </div>
                </aside>
              </div>
            ))}

            {step === 'info' && (
              <div className="full-grid">
                <div>
                  {field('name', t('name'))}
                  {field('surname', t('surname'))}
                  {field('email', t('email'), 'email')}
                  {field('phone', t('phone'), 'tel')}
                  <div className="fld">{t('method')}
                    <div className="chips">
                      {['courier', 'pickup'].map(m => <button type="button" key={m} className={f.method === m ? 'on' : ''} onClick={() => setF({ ...f, method: m })}>{t(m)}</button>)}
                    </div>
                  </div>
                  {f.method === 'courier' && field('address', t('address'))}
                  <label className="fld">{t('comment')}<textarea rows={3} value={f.comment} onChange={e => setF({ ...f, comment: e.target.value })} /></label>
                  <div className="row"><button className="btn ghost" onClick={() => setStep('cart')}>{t('back')}</button><button className="btn" onClick={toPay}>{t('toPay')}</button></div>
                </div>
                {summary(null)}
              </div>
            )}

            {step === 'pay' && (
              <div className="full-grid">
                <div>
                  <h3 className="sub-h">{t('payHow')}</h3>
                  <div className="pms">
                    {[...banks, { id: 'card' }].map(b => (
                      <button key={b.id} className={'pm' + (pm === b.id ? ' on' : '')} onClick={() => setPm(b.id)}>
                        {b.logo ? <img src={b.logo} alt="" /> : <span className="logo-ph">{b.id === 'card' ? <CreditCard size={22} /> : <Landmark size={22} />}</span>}
                        <strong>{pmName(b.id)}</strong>
                      </button>
                    ))}
                  </div>
                  {pm === 'card' ? (
                    <label className="fld">{t('cardNum')}
                      <input inputMode="numeric" maxLength={19} value={card} onChange={e => setCard(e.target.value)} />
                      {cardErr && <small className="err">{t(cardErr)}</small>}
                      <small>{t('cardHint')}</small>
                    </label>
                  ) : <p className="hint">{t('bankHint')}</p>}
                  <div className="row"><button className="btn ghost" onClick={() => setStep('info')}>{t('back')}</button><button className="btn" onClick={() => pay()}>{t('pay')} {money(total)}</button></div>
                </div>
                {summary(null)}
              </div>
            )}

            {/* Экран оплаты — белый «чек», как в банковском приложении (виден и в ночной теме) */}
            {step === 'wait' && (
              <motion.div className="receipt" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <PmLogo id={pm} name={pmName(pm)} />
                <div className="rc-amount">{money(total)}</div>
                <div className="rc-spin" aria-hidden="true"><motion.i animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} /></div>
                <h3>{RC.sending.replace('{bank}', pmName(pm))}</h3>
                <p className="rc-hint">{RC.waitHint}</p>
              </motion.div>
            )}

            {step === 'ok' && last && (
              <motion.div className="receipt" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
                {/* зелёная галочка «рисуется» на глазах */}
                <svg className="rc-check" viewBox="0 0 80 80" aria-hidden="true">
                  <motion.circle cx="40" cy="40" r="36" fill="#22a55b" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} style={{ transformOrigin: '40px 40px' }} />
                  <motion.path d="M24 41 L35 52 L57 29" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.25, duration: 0.45, ease: 'easeOut' }} />
                </svg>
                <h3 className="rc-ok">{RC.paid}</h3>
                <div className="rc-amount">{money(last.total)}</div>
                <dl className="rc-rows">
                  <div><dt>{RC.order}</dt><dd><b>{last.no}</b></dd></div>
                  <div><dt>{RC.method}</dt><dd><PmLogo id={last.method} name={pmName(last.method)} small /></dd></div>
                  <div><dt>{RC.date}</dt><dd>{last.date}</dd></div>
                  <div><dt>{RC.status}</dt><dd className="rc-green">✓ {RC.statusOk}</dd></div>
                </dl>
                <div className="rc-btns"><button className="btn" onClick={onClose}>{t('continue')}</button><button className="btn ghost" onClick={() => setStep('orders')}>{t('ordersTitle')}</button></div>
              </motion.div>
            )}

            {step === 'fail' && (
              <motion.div className="receipt" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
                <XCircle size={72} color="#d93636" />
                <h3 className="rc-bad">{t('failTitle')}</h3>
                <p className="rc-hint">{t('failText')}</p>
                <div className="rc-btns"><button className="btn" onClick={() => setStep('pay')}>{t('again')}</button></div>
              </motion.div>
            )}

            {step === 'orders' && (
              <div className="orders">
                {orders.length === 0 && <p className="hint">{t('noOrders')}</p>}
                {orders.map(o => (
                  <div className="order" key={o.no}>
                    <div className="sum"><strong>{o.no} ({t('demoLabel')})</strong><span>{o.date}</span></div>
                    <p>{o.items.join(', ')}</p>
                    <div className="sum"><span>{pmName(o.method)} — {t('paidDemo')}</span><strong>{money(o.total)}</strong></div>
                  </div>
                ))}
                <div><button className="btn ghost" onClick={() => setStep('cart')}>{t('back')}</button></div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
