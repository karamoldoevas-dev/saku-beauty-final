import { useEffect, useState } from 'react'
import { fmt } from '../store.js'
import { sendBooking, cloudOn } from '../cloud.js'

// Бронь: покупатель откладывает товар на 24 часа без оплаты, магазин звонит и подтверждает.
// Бронь уходит в базу (видит админ), копия остаётся в браузере покупателя.
const T = {
  ru: { btn: 'Забронировать на 24 часа', title: 'Бронь товара', sub: 'Отложим на 24 часа без оплаты. Мы позвоним и подтвердим.', name: 'Имя', phone: 'Телефон', ok: 'Забронировать', cancel: 'Отмена', bad: 'Проверьте имя и телефон.', fail: 'Не получилось забронировать. Попробуйте ещё раз или напишите в WhatsApp.', done: 'Забронировано до', call: 'Мы позвоним вам для подтверждения.' },
  kg: { btn: '24 саатка брондоо', title: 'Товарды брондоо', sub: '24 саатка төлөмсүз калтырабыз. Чалып ырастайбыз.', name: 'Аты', phone: 'Телефон', ok: 'Брондоо', cancel: 'Жокко чыгаруу', bad: 'Атыңызды жана телефонду текшериңиз.', fail: 'Брондоо ишке ашкан жок. Кайра аракет кылыңыз же WhatsAppка жазыңыз.', done: 'Брондолду, мөөнөтү:', call: 'Ырастоо үчүн чалабыз.' },
  en: { btn: 'Reserve for 24 hours', title: 'Reserve this product', sub: 'We hold it for 24 hours with no payment and call you to confirm.', name: 'Name', phone: 'Phone', ok: 'Reserve', cancel: 'Cancel', bad: 'Check your name and phone.', fail: 'Could not reserve. Try again or message us on WhatsApp.', done: 'Reserved until', call: 'We will call you to confirm.' },
}
const when = (ms, lang) => new Date(ms).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'kg' ? 'ky-KG' : 'ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bishkek' })

export default function Booking({ p, qty, lang, t, user, bookings, onBook }) {
  const l = T[lang], mine = bookings.find(b => b.productId === p.id && b.until > Date.now())
  const [open, setOpen] = useState(false), [f, setF] = useState({ name: '', phone: '' }), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  useEffect(() => { setOpen(false); setMsg('') }, [p.id])
  useEffect(() => { if (user?.name) setF(x => (x.name ? x : { ...x, name: user.name })) }, [user])
  if (mine) return <div className="bkok"><b>{l.done} {when(mine.until, lang)}</b><span>{l.call}</span></div>
  if (p.out) return null
  const set = k => e => { setMsg(''); setF(x => ({ ...x, [k]: e.target.value })) }
  const go = async e => {
    e.preventDefault()
    const name = f.name.trim(), phone = f.phone.trim(), digits = phone.replace(/\D/g, '').length
    if (!name || name.length > 80 || digits < 9 || digits > 15 || phone.length > 25) return setMsg(l.bad)
    setBusy(true)
    const b = { productId: p.id, product: p.name, qty, name, phone, until: Date.now() + 24 * 3600e3 }
    try { if (!cloudOn()) throw new Error('no-db'); const id = await sendBooking(b); onBook({ id, productId: p.id, until: b.until }) } catch { setMsg(l.fail) }
    setBusy(false)
  }
  if (!open) return <button type="button" className="bkbtn" onClick={() => setOpen(true)}>{l.btn}</button>
  return (
    <form className="bk" onSubmit={go}>
      <b>{l.title}</b><p>{l.sub}</p><small>{p.name} × {qty} · {fmt(p.price * qty)} {t('cur')}</small>
      <div><label><span>{l.name}</span><input value={f.name} maxLength={80} autoComplete="name" onChange={set('name')} /></label>
        <label><span>{l.phone}</span><input value={f.phone} maxLength={25} inputMode="tel" autoComplete="tel" placeholder="+996 ___ ___ ___" onChange={set('phone')} /></label></div>
      {msg && <em role="alert">{msg}</em>}
      <div className="bka"><button className="mag gold" disabled={busy}>{l.ok}</button><button type="button" className="mag ghost" onClick={() => setOpen(false)}>{l.cancel}</button></div>
    </form>
  )
}
