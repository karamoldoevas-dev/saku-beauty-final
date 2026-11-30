import { useEffect, useState } from 'react'
import Avatar from './Avatar.jsx'
import { fmt } from '../store.js'
import EmailForm from './EmailForm.jsx'
import PhoneForm from './PhoneForm.jsx'

const GOOGLE = <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8.1Z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z" /><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9Z" /><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z" /></svg>
const I = p => <svg className="i" viewBox="0 0 24 24">{p}</svg>

// Профиль-шторка: фото, имя, почта, сколько в корзине и избранном, «Мои заказы», выбор языка, «Выйти».
// Гостю — вход по номеру, через Google или по почте. На компьютере — карточка справа сверху, на телефоне — шторка снизу.
export default function ProfileSheet({ why, open, onClose, t, lang, setLang, user, canSignIn, onSignIn, onSignOut, cartCount, cartSum, wishCount, ordersCount, onOrders, onCart, onWish, onQuiz, onAdmin, onUser }) {
  const [mail, setMail] = useState(false) // показать форму почты
  const [leave, setLeave] = useState(false) // предупреждение перед выходом
  useEffect(() => { if (!open) { setMail(false); setLeave(false) } }, [open])
  useEffect(() => { document.body.classList.toggle('ps-open', open) }, [open])
  useEffect(() => {
    if (!open) return
    const esc = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [open, onClose])
  const go = fn => () => { onClose(); fn() }
  const langs = <div className="ln"><div className="plang">{I(<><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" /></>)}<span>{t('lang')}</span>
    <span className="mm-langs">{['ru', 'kg', 'en'].map(l => <button key={l} type="button" className={l === lang ? 'on' : ''} aria-pressed={l === lang} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</span></div></div>
  const ordersBtn = <button onClick={go(onOrders)}>{I(<><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></>)}{t('myOrders')}{ordersCount ? ` (${ordersCount})` : ''}</button>
  return <>
    <div className="ps-scrim" onClick={onClose} />
    <div className="psheet" role="dialog" aria-label={t('profile')} aria-hidden={!open}>
      {user ? <>
        <div className="pr"><Avatar user={user} /><div><b>{user.name}</b><small>{user.email || user.phone || t('viaGoogle')}</small></div></div>
        <div className="st3"><div><b>{cartCount}</b><span>{t('inCartN')}</span></div><div role="button" tabIndex={open ? 0 : -1} style={{ cursor: 'pointer' }} onClick={go(onWish)} onKeyDown={e => e.key === 'Enter' && go(onWish)()}><b>{wishCount}</b><span>{t('inWish')}</span></div><div><b>{fmt(cartSum)}</b><span>{t('somCart')}</span></div></div>
        <div className="ln">
          {/* только для администратора магазина — открывает отдельную страницу admin.html */}
          {onAdmin && <button className="admbtn" onClick={go(onAdmin)}>{I(<><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 9h8M8 13h8M8 17h5" /></>)}Админ-панель</button>}
          {ordersBtn}
          <button onClick={go(onCart)}>{I(<path d="M5 12h14M13 6l6 6-6 6" />)}{t('openCart')}</button>
          <button onClick={go(onQuiz)}>{I(<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />)}{t('pQuiz')}</button>
          {!leave ? <button className="out" onClick={() => setLeave(true)}>{I(<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />)}{t('logout')}</button>
            : <div className="leave" role="alertdialog" aria-label={t('outAsk')}><b>{t('outAsk')}</b><p>{t('outNote')}</p>
              <div><button autoFocus className="stay" onClick={() => setLeave(false)}>{t('outStay')}</button><button className="go" onClick={() => { setLeave(false); onSignOut(); onClose() }}>{t('logout')}</button></div></div>}
        </div>
        {langs}
      </> : <>
        <h4>{t('pIn')}</h4><p>{t(why ? 'pInOrder' : 'pInText')}</p>
        {canSignIn && open && <><PhoneForm lang={lang} onUser={u => { onUser(u); onClose() }} /><div className="emor phor"><span>{t('pOr')}</span></div></>}
        {canSignIn ? <button className="gbtn" onClick={onSignIn}>{GOOGLE}{t('pGoogle')}</button> : <p className="demo">{t('pNoGoogle')}</p>}
        {canSignIn && !mail && <button type="button" className="mailbtn" onClick={() => setMail(true)}>{I(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>)}{t('pMail')}</button>}
        {canSignIn && mail && <EmailForm lang={lang} onUser={u => { onUser(u); onClose() }} />}
        {ordersCount ? <div className="ln" style={{ marginTop: 10 }}>{ordersBtn}</div> : null}
        {langs}
      </>}
    </div>
  </>
}
