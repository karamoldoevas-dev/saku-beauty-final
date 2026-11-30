import { useEffect } from 'react'
import { fmt, byId } from '../store.js'
import { saveReceipt } from '../receiptFile.js'

const money = n => (+n || 0).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, ' ')
const dt = iso => { const d = new Date(iso); return d.toLocaleDateString('ru-RU') + ' ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) }
const ICONS = [<path d="M20 6 9 17l-5-5" />, <><path d="M21 8 12 3 3 8v8l9 5 9-5Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>,
  <><path d="M3 5h11v11H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>, <><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /><path d="M9 22v-7h6v7" /></>]

// Шкала статуса: иконки на золотой дорожке (Принят → Собираем → В пути → Доставлен)
export function StatusTrack({ o, t }) {
  const p = o.step || 0, S = t('steps')
  return (
    <div className="trk"><div className="hd"><b>{S[p]}</b><span>{t('order')} {o.no}</span></div>
      <div className="wrapT"><div className="rd" style={{ '--p': p / 3 }}><b /></div>
        <div className="row">{S.map((s, k) => <div key={k} className={(k <= p ? 'd' : '') + (k === p ? ' now' : '')}><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[k]}</svg></span>{s}</div>)}</div></div>
      <p className="nt">{t('stNote')}</p></div>
  )
}

// Реалистичный бумажный чек, как распечатка из банка: термобумага, рваные края, штамп «ОПЛАЧЕНО»
export function PaperReceipt({ o, t }) {
  return (
    <div className="rc-wrap"><div className="rcp"><div className="t">
      <p className="rlogo">SAKU</p><p className="c sm">{t('rShop')}<br />{t('rCity')}</p><hr className="dbl" />
      <p className="c"><b>{t('rTitle')}</b></p><p className="c sm">№ {o.no}<br />{dt(o.at)}</p><hr className="dash" />
      {o.items.map((i, k) => <div key={k}><div>{i.n}</div><div className="ln sm"><span>  {i.q} x {money(i.p)}</span><span>{money(i.p * i.q)}</span></div></div>)}<hr className="dash" />
      <div className="ln"><span>{t('rGoods')}</span><span>{money(o.sub)}</span></div>
      {o.disc ? <div className="ln"><span>{t('disc')}</span><span>−{money(o.disc)}</span></div> : null}
      <div className="ln"><span>{t('deliv')}</span><span>{money(o.deliv)}</span></div>
      <div className="ln big"><span>{t('rTotal')}</span><span>{money(o.total)}</span></div><hr className="dbl" />
      <div className="ln"><span>{t('rPay')}</span><span>{o.pay}</span></div>
      {o.tx ? <><div className="ln sm"><span>{t('rTx')}</span><span>{o.tx}</span></div><div className="ln sm"><span>{t('rAuth')}</span><span>{o.auth}</span></div></>
        : <div className="ln sm"><span>{t('rPayState')}</span><span>{t('rOnGet')}</span></div>}<hr className="dash" />
      <div className="ln sm"><span>{t('rBuyer')}</span><span>{o.name}</span></div><div className="ln sm"><span>{t('rPhone')}</span><span>{o.phone}</span></div>
      <div className="ln sm"><span>{o.how === 'pickup' ? t('rGet') : t('rAddr')}</span><span>{o.how === 'pickup' ? t('pickup') : o.addr}</span></div><hr className="dash" />
      <p className="c sm">{t('rThx')}<br />{t('rFisc')[0]}<br />{t('rFisc')[1]}</p></div>
      <div className="stamp" style={{ '--sc': o.cash ? '#1d5fa8' : '#1f8f55' }}>{o.cash ? t('taken') : t('paid')}<small>{new Date(o.at).toLocaleDateString('ru-RU')}</small></div></div></div>
  )
}

// Окно: либо один чек (со шкалой статуса), либо список «Мои заказы»
export default function ReceiptModal({ view, setView, orders, t, lang, toReview = [], onReview }) {
  useEffect(() => {
    if (!view) return
    const esc = e => e.key === 'Escape' && setView(null)
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [view, setView])
  const o = typeof view === 'number' ? orders[view] : null
  return (
    <div className={'rcm' + (view != null ? ' open' : '')} role="dialog" aria-hidden={view == null} onClick={e => { if (e.target === e.currentTarget) setView(null) }}>
      <div className="box">
        {view === 'list' ? <>
          <div className="olist"><h3>{t('myOrders')}</h3>
            {orders.length ? orders.map((x, i) => (
              <button key={x.no} className="oc" onClick={() => setView(i)}><div><b>{t('order')} {x.no}</b>
                <span>{dt(x.at)} · {x.cash ? t('oCash') : t('oPaid')(x.pay)} · {t('steps')[x.step || 0]}</span></div><em>{fmt(x.total)} {t('cur')}</em></button>
            )) : <p className="none">{t('noOrders')}</p>}</div>
          <div className="bar"><button onClick={() => setView(null)}>{t('close')}</button></div>
        </> : o ? <>
          <StatusTrack o={o} t={t} />
          <PaperReceipt o={o} t={t} key={o.no} />
          {toReview.some(x => x.orderId === o.cloudId) && <div className="rcrev"><b>{t('rvWait')}</b>{toReview.filter(x => x.orderId === o.cloudId && byId[x.productId]).map(x => <button key={x.productId} onClick={() => onReview(x.productId)}>{byId[x.productId].name}<span>{t('rvLeave')}</span></button>)}</div>}
          <div className="bar"><button className="pri" onClick={() => saveReceipt(o, lang, t('pickup'))}>{t('print')}</button>
            {orders.length > 1 && <button onClick={() => setView('list')}>{t('allOrders')}</button>}
            <button onClick={() => setView(null)}>{t('close')}</button></div>
        </> : null}
      </div>
    </div>
  )
}
