import { useEffect, useState } from 'react'
import Avatar from './Avatar.jsx'
import { read, save } from '../store.js'

const STAR = <svg viewBox="0 0 24 24"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z" /></svg>
const GOOGLE = <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8.1Z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z" /><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9Z" /><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z" /></svg>

// Ряд из 5 звёзд (используется в форме и во всплывающем приглашении)
export function Stars({ n, onPick, onHover, pop }) {
  return (
    <div className={'stars' + (pop ? ' pop' : '')} role="radiogroup">
      {[1, 2, 3, 4, 5].map(k => <button key={k} type="button" className={k <= n ? 'on' : ''} aria-label={`${k} / 5`}
        onClick={() => onPick(k)} onMouseEnter={() => onHover?.(k)}>{STAR}</button>)}
    </div>
  )
}

// «Как вам SAKU BEAUTY?» — отзыв о магазине. Оставить его можно только после входа через Google.
export default function SiteRating({ t, user, onLogin, mine, onSend, preset }) {
  const [stars, setStars] = useState(0), [text, setText] = useState(''), [sent, setSent] = useState(false), [need, setNeed] = useState(false)
  useEffect(() => { if (preset) { setStars(preset.n); setSent(false) } }, [preset])
  const first = user ? String(user.name).trim().split(/\s+/)[0] : ''
  const lab = need && !stars ? t('rtNeed') : t('rtLab')[stars]
  return (
    <div className="rate rv in" id="rate">
      <div><h3>{t('rtA')} <em>SAKU BEAUTY?</em></h3><p className="rs">{t('rtText')}</p></div>
      {sent ? <div><p className="thx">{t('rtThx')}, <b>{first}</b>!</p><p className="rs">{t('rtSent')}</p></div>
        : !user ? <div><Stars n={stars} onPick={setStars} pop={stars > 0} /><div className="rlab">{lab}</div>
          <p className="rs" style={{ marginBottom: 12 }}>{t('rtLogin')}</p>
          <button type="button" className="gbtn" onClick={onLogin}>{GOOGLE}{t('rtGoogle')}</button></div>
        : <div><div className="rwho"><Avatar user={user} /><span>{t('rtFrom')} <b>{user.name}</b></span></div>
          <Stars n={stars} onPick={setStars} pop={stars > 0} /><div className="rlab">{lab}</div>
          <textarea maxLength={600} placeholder={t('rtPh')} value={text} onChange={e => setText(e.target.value)} />
          <div className="rrow"><button type="button" className="mag gold" onClick={() => {
            if (!stars) { setNeed(true); return }
            onSend({ name: user.name, photo: user.photo || '', stars, text: text.trim(), at: new Date().toISOString() }); setSent(true); setText('')
          }}>{t('rtSend')}</button><small>{t('rtNote')}</small></div></div>}
    </div>
  )
}

// Мягкое приглашение оценить: один раз, через 45 секунд, если человек ещё не оценивал
export function RatePrompt({ t, mineCount, onPick }) {
  const [show, setShow] = useState(false), [hov, setHov] = useState(0), [gone, setGone] = useState(() => read('saku-rate-asked', false))
  useEffect(() => {
    if (gone || mineCount) return
    const id = setTimeout(() => { if (!document.body.classList.contains('cart-open')) setShow(true) }, 45000)
    return () => clearTimeout(id)
  }, [gone, mineCount])
  const done = () => { setShow(false); setTimeout(() => setGone(true), 700); save('saku-rate-asked', true) }
  if (gone) return null
  return (
    <div className={'rask' + (show ? ' show' : '')} aria-hidden={!show}>
      <button className="x" aria-label={t('close')} onClick={done}>✕</button>
      <b>{t('rtAsk')}</b><p>{t('rtAskP')}</p>
      <Stars n={hov} onHover={setHov} onPick={k => { done(); onPick(k) }} />
    </div>
  )
}
