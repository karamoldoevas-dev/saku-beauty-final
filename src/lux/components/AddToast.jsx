import { useEffect, useState } from 'react'
import { byId, fmt } from '../store.js'

// Окошко «Товар добавлен»: сразу можно оформить заказ, открыть корзину или продолжить покупки.
// Исчезает само через 7 секунд; пока на него наведена мышка или стоит фокус — не исчезает.
export default function AddToast({ added, t, sum, onCheckout, onCart, onClose }) {
  const [hold, setHold] = useState(false)
  useEffect(() => setHold(false), [added])
  useEffect(() => {
    if (!added || hold) return
    const id = setTimeout(onClose, 7000)
    return () => clearTimeout(id)
  }, [added, hold, onClose])
  const p = added && byId[added.id]
  if (!p) return null
  return (
    <div className="atoast" role="status" key={added.at} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <button className="x" aria-label={t('close')} onClick={onClose}>✕</button>
      <div className="ai"><span className="pi" style={{ '--c1': p.c1, '--c2': p.c2 }}>{p.img && <img src={p.img} alt="" />}</span>
        <div><b>✓ {t('atAdded')}</b><p>{p.name}{added.shade ? ` · ${added.shade}` : ''}</p>
          <button className="lk" onClick={onCart}>{t('goCart')} · <span>{fmt(sum)} {t('cur')}</span></button></div></div>
      <div className="ab"><button className="mag gold" onClick={onCheckout}>{t('cCheckout')}</button><button className="mag ghost" onClick={onClose}>{t('atMore')}</button></div>
    </div>
  )
}
