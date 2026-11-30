import PayLogos from './PayLogos.jsx'
import { useEffect, useState } from 'react'
import { CATS, activePromos } from '../store.js'

// Часы работы (как на странице «Контакты»), время Бишкека: «Сейчас на связи» или «Ответим с 9:00»
const OPEN = 9, CLOSE = 21
const isOpen = () => { const h = (new Date().getUTCHours() + 6) % 24; return h >= OPEN && h < CLOSE }
function Hours({ t }) {
  const [on, setOn] = useState(isOpen)
  useEffect(() => { const id = setInterval(() => setOn(isOpen()), 60000); return () => clearInterval(id) }, [])
  return <p className={'fhours' + (on ? ' on' : '')}><i /><span><b>{t(on ? 'fOpen' : 'fClosed')}</b>{t('fDaily')}</span></p>
}
// Билет с промокодом: нажал — код скопировался
function Ticket({ t, code, off }) {
  const [ok, setOk] = useState(false)
  const copy = async () => {
    let done = false
    try { await navigator.clipboard.writeText(code); done = true } catch {
      // запасной способ для старых браузеров
      const x = document.createElement('textarea'); x.value = code; x.style.cssText = 'position:fixed;opacity:0'
      document.body.append(x); x.select(); done = document.execCommand('copy'); x.remove()
    }
    if (done) { setOk(true); setTimeout(() => setOk(false), 1800) }
  }
  return (
    <section className="fgp rv"><h4>{t('fGift')}</h4>
      <button className="fticket" type="button" onClick={copy} aria-label={`${t('fCopy')} ${code}`}><b>−{off}%</b><span>{t('fCode')}<strong>{code}</strong><em>{t(ok ? 'fCopied' : 'fCopy')}</em></span></button>
      <p className="fgnote">{t('fGiftNote')}</p></section>
  )
}

// Подвал: группы ссылок, правовые ссылки, большое слово SAKU BEAUTY (буквы волной) и копирайт
export default function Footer({ t, onCat, onPage }) {
  const Pg = ({ k, children }) => <a href={'#' + k} onClick={e => { e.preventDefault(); onPage(k) }}>{children}</a>
  const Nav = ({ k, children }) => <a href="#catalog" onClick={e => { e.preventDefault(); onCat(k) }}>{children}</a>
  const word = 'SAKU BEAUTY', promo = activePromos()[0] // первый действующий промокод; нет — билет не показываем
  return (
    <footer className="ft"><div className="wrap">
      <div className={'fcols' + (promo ? '' : ' three')}>
        <section className="fgp rv"><h4>{t('fShop')}</h4><ul>
          {CATS.map(c => <li key={c}><Nav k={c}>{t(c)}</Nav></li>)}
          <li><Nav k="sale">{t('sale')}</Nav></li><li><Nav k="all">{t('fAll')}</Nav></li></ul></section>
        <section className="fgp rv"><h4>SAKU BEAUTY</h4><ul>
          {['about', 'partners', 'delivery', 'returns', 'help', 'contacts'].map(k => <li key={k}><Pg k={k}>{t('pgNames')[k]}</Pg></li>)}</ul></section>
        <section className="fgp one rv"><h4>{t('fUs')}</h4><ul>
          <li><a href="https://wa.me/996708072558" target="_blank" rel="noreferrer"><svg className="i" viewBox="0 0 24 24"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 7.7 19.4Z" /><path d="M9 9.5c.3 2.3 2.2 4.6 5.5 5.5l1.4-1.5-2-1-1 .8c-1-.5-2-1.5-2.4-2.4l.8-1-1-2Z" /></svg>WhatsApp</a></li>
          <li><a href="https://t.me/+996708072558" target="_blank" rel="noreferrer"><svg className="i" viewBox="0 0 24 24"><path d="m21 4-18 7 6 2 2 6 3-4 5 4Z" /><path d="m9 13 8-6" /></svg>Telegram</a></li>
          <li><a href="tel:+996708072558"><svg className="i" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" /></svg>{t('fCall')}</a></li></ul><Hours t={t} /></section>
        {promo && <Ticket t={t} code={promo.code} off={promo.off} />}
      </div>
      <PayLogos t={t} />
      <ul className="flegal rv"><li><Pg k="privacy">{t('pgNames').privacy}</Pg></li><li><Pg k="terms">{t('fTerms')}</Pg></li></ul>
      <hr className="fline" />
      <div className="fbottom">
        <div className="word" id="word">{[...word].map((ch, i) => <span key={i} style={{ '--i': i }}>{ch === ' ' ? ' ' : ch}</span>)}</div>
        <p className="fcopy">© 2026 SAKU BEAUTY &nbsp;•&nbsp; <Pg k="requisites">{t('fReq')}</Pg> &nbsp;•&nbsp; <Pg k="cookies">{t('fCookie')}</Pg></p>
      </div>
    </div></footer>
  )
}
