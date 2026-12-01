import { PayIcon } from './PayLogos.jsx'
import { useEffect, useState } from 'react'
import { byId, fmt, activePromos, findPromo } from '../store.js'
import { placeName } from './CityPicker.jsx'
import { MAX_QTY } from '../cart.js'

// Корзина справа: товары (+/−), «до бесплатной доставки осталось…», итог и «Оформить заказ».
// Оформление заказа открывается внутри корзины: имя, телефон, курьер или самовывоз, оплата, промокод.
// Оплата — демо: деньги не списываются (честно написано под кнопкой).
const PAYS = ['mbank', 'optima', 'elcart', 'card', 'cash']
const FREE_FROM = 1000, COURIER = 300

export default function CartDrawer({ open, start = 'cart', onClose, t, lang, cart, shades, setQty, user, onLogin, onOrder, place }) {
  const [step, setStep] = useState('cart') // cart | checkout
  const [how, setHow] = useState('courier'), [pay, setPay] = useState(0)
  const [form, setForm] = useState({ name: '', phone: '', addr: '' }), [bad, setBad] = useState({})
  const [code, setCode] = useState(''), [coupon, setCoupon] = useState(''), [codeMsg, setCodeMsg] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { document.body.classList.toggle('cart-open', open); setStep(open && start === 'checkout' ? 'checkout' : 'cart') }, [open, start])
  useEffect(() => { if (user?.name && !form.name) setForm(f => ({ ...f, name: user.name })) }, [user]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return
    const esc = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [open, onClose])

  const all = Object.keys(cart).filter(id => byId[id])
  const ids = all.filter(id => !byId[id].out) // чего нет в наличии — видно в списке, но в заказ не входит
  const count = ids.reduce((s, id) => s + cart[id], 0)
  const sub = ids.reduce((s, id) => s + byId[id].price * cart[id], 0)
  const promo = coupon ? findPromo(coupon) : null // админ выключил промокод — скидка сразу пропадает
  const disc = promo ? Math.round(sub * promo.off / 100) : 0
  const deliv = how === 'pickup' || sub >= FREE_FROM ? 0 : COURIER
  const total = sub - disc + deliv
  const left = Math.max(0, FREE_FROM - sub)
  // другой город: показываем его в доставке и записываем в адрес заказа
  const town = place.id !== 'bishkek' && place.id !== 'me' ? placeName(place, lang) : ''
  const som = n => `${fmt(n)} ${t('cur')}`
  const payName = t('pays')[pay][0]
  const set = k => e => { setForm(f => ({ ...f, [k]: e.target.value })); setBad(b => ({ ...b, [k]: false })) }

  const doPay = () => {
    if (onLogin) return onLogin()
    const b = { name: !form.name.trim(), phone: form.phone.replace(/\D/g, '').length < 9, addr: how === 'courier' && !form.addr.trim() }
    setBad(b); if (b.name || b.phone || b.addr || !ids.length) return
    setBusy(true)
    setTimeout(() => {
      const now = new Date(), cash = PAYS[pay] === 'cash'
      onOrder({
        no: 'SB-' + now.toISOString().slice(2, 10).replace(/-/g, '') + '-' + (Math.floor(Math.random() * 9000) + 1000), at: now.toISOString(),
        pids: ids.map(Number), // по этому списку база разрешает отзыв о товаре
        items: ids.map(id => ({ id: +id, n: byId[id].name + (shades[id] ? ` (${shades[id]})` : ''), p: byId[id].price, q: cart[id] })),
        sub, disc, deliv, total, pay: payName, cash, how, name: form.name.trim(), phone: form.phone.trim(), addr: how === 'courier' ? (town ? town + ', ' : '') + form.addr.trim() : '', step: 0,
        tx: cash ? '' : String(Math.floor(Math.random() * 9e11) + 1e11), auth: cash ? '' : String(Math.floor(Math.random() * 900000) + 100000),
      })
      setBusy(false); setStep('cart'); setForm(f => ({ ...f, addr: '' })); setCoupon(''); setCode('')
    }, 1500)
  }

  return <>
    <div className="scrim" id="scrim" onClick={onClose} />
    <aside className={'drawer' + (step === 'checkout' ? ' checkout' : '')} id="drawer" aria-label={t('cTitle')} aria-hidden={!open}>
      <div className="dh"><h3>{t('cTitle')}</h3><button aria-label={t('close')} onClick={onClose}>✕</button></div>
      <div className="free">{left ? t('freeLeft')(som(left)) : t('freeOk')}<div className="bar"><i style={{ width: Math.min(100, sub / 10) + '%' }} /></div></div>
      <div className="items">
        {all.length ? all.map(id => {
          const p = byId[id]
          return (
            <div className="ci" key={id}>
              <div className="pic" style={{ '--c1': p.c1, '--c2': p.c2 }}>{p.img && <img src={p.img} alt="" />}</div>
              <div><h4>{p.name}</h4><small>{t(p.cat)}{shades[id] ? ' · ' + shades[id] : ''}</small>
                <div className="q"><button aria-label="−" onClick={() => setQty(id, cart[id] - 1)}>−</button><span>{cart[id]}</span><button aria-label="+" disabled={cart[id] >= MAX_QTY} title={cart[id] >= MAX_QTY ? t('maxQty') : undefined} onClick={() => setQty(id, cart[id] + 1)}>+</button>{cart[id] >= MAX_QTY && <small className="mx">{t('maxQty')}</small>}</div></div>
              <div className="p">{p.out ? t('soldOut') : som(p.price * cart[id])}</div>
            </div>
          )
        }) : <div className="empty">{t('cEmpty')}</div>}
      </div>
      {/* оформление заказа */}
      <div className="co">
        <button type="button" className="back" onClick={() => setStep('cart')}>{t('back')}</button>
        <h4>{t('recip')}</h4>
        <label><span>{t('name')}</span><input className={bad.name ? 'bad' : ''} value={form.name} onChange={set('name')} autoComplete="name" placeholder={t('namePh')} /></label>
        <label><span>{t('phone')}</span><input className={bad.phone ? 'bad' : ''} value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="+996 ___ ___ ___" /></label>
        <h4>{t('getting')}</h4>
        <div className="opts2">
          <button type="button" className={'opt' + (how === 'courier' ? ' on' : '')} onClick={() => setHow('courier')}><span><b>{t('courier')}</b><small>{town ? `${town}, ${sub >= FREE_FROM ? t('free') : som(COURIER)}` : t('courierS')(sub >= FREE_FROM ? t('free') : som(COURIER))}</small></span></button>
          <button type="button" className={'opt' + (how === 'pickup' ? ' on' : '')} onClick={() => setHow('pickup')}><span><b>{t('pickup')}</b><small>{t('free')}</small></span></button>
        </div>
        {how === 'courier' && <label style={{ marginTop: 10 }}><span>{town ? t('addrIn')(town) : t('addr')}</span><input className={bad.addr ? 'bad' : ''} value={form.addr} onChange={set('addr')} autoComplete="street-address" placeholder={t('addrPh')} /></label>}
        <h4>{t('payT')}</h4>
        <div className="opts2">{PAYS.map((k, i) => (
          <button type="button" key={k} className={'opt' + (i === pay ? ' on' : '')} onClick={() => setPay(i)}><PayIcon k={k} /><span><b>{t('pays')[i][0]}</b><small>{t('pays')[i][1]}</small></span></button>))}</div>
        <h4>{t('promo')}</h4>
        <div className="promo2"><input value={code} onChange={e => { setCode(e.target.value); setCodeMsg('') }} placeholder={activePromos()[0]?.code || ''} />
          <button type="button" onClick={() => { const c = findPromo(code); if (c) { setCoupon(c.code); setCodeMsg(t('promoOk')(c.off)) } else { setCoupon(''); setCodeMsg(t('promoBad')) } }}>{t('promoApply')}</button></div>
        {codeMsg && <small className={'pmsg' + (promo ? ' ok' : '')}>{coupon && !promo ? t('promoBad') : codeMsg}</small>}
        <div className="ttl"><div><span>{t('goods')(count)}</span><span>{som(sub)}</span></div>
          {disc ? <div><span>{t('disc')} {coupon}</span><span>−{som(disc)}</span></div> : null}
          <div><span>{t('deliv')}</span><span>{deliv ? som(deliv) : t('free')}</span></div>
          <div className="g"><span>{t('cTotal')}</span><span>{som(total)}</span></div></div>
        <button type="button" className="mag gold paybtn" disabled={busy} onClick={doPay}>
          {busy ? <><span className="spin" />{PAYS[pay] === 'cash' ? t('waitCash') : t('waitBank')}</> : <>{PAYS[pay] === 'cash' ? t('confirm') : t('payVia')(payName)} · {som(total)}</>}
        </button>
        <p className="demo">{t('demo')}</p>
      </div>
      <div className="df"><div className="t"><span>{t('cTotal')}</span><span>{som(sub)}</span></div>
        <button className="mag gold" disabled={!count} onClick={() => (onLogin ? onLogin() : setStep('checkout'))}>{t('cCheckout')}</button></div>
    </aside>
  </>
}
