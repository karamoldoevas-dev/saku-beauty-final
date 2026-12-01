import { useEffect, useRef, useState } from 'react'
import { useCart } from '../cart.js'
import Icon from '../icons.jsx'
import { fmt } from '../store.js'
import { A, WA, answer, greeting, askAI, aiReady, isPrivate } from '../lina.js'

// Помощница Лина: кнопка «Есть вопрос?» справа внизу, по нажатию — окно чата.
// Отвечает нейросеть Gemini (api/lina.js). Если она недоступна — запасные ответы из src/lux/lina.js, и в окне это видно.
export default function Assistant({ t, lang, user, cart, orders, onOpen, onAdd }) {
  const a = A[lang], cur = t('cur'), order = orders[0]
  const [open, setOpen] = useState(false), [msgs, setMsgs] = useState([]), [text, setText] = useState(''), [typing, setTyping] = useState(false), [ai, setAi] = useState(false)
  const body = useRef(null), input = useRef(null), wait = useRef(0), talk = useRef(0)
  const close = () => setOpen(false)
  useEffect(() => { const b = body.current; if (b) b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }) }, [msgs, typing, open])
  useEffect(() => { document.body.classList.toggle('lina-open', open) }, [open])
  useEffect(() => () => clearTimeout(wait.current), [])
  useEffect(() => { if (open) aiReady().then(setAi) }, [open])
  useEffect(() => {
    if (!open) return
    if (matchMedia('(hover: hover)').matches) input.current?.focus({ preventScroll: true })
    const esc = e => e.key === 'Escape' && close()
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [open])
  // сменили язык — разговор начинается заново на новом языке
  useEffect(() => { clearTimeout(wait.current); talk.current++; setTyping(false); setMsgs([{ from: 'bot', text: greeting(lang, user, order) }]) }, [lang, user?.name]) // eslint-disable-line react-hooks/exhaustive-deps

  const ask = q => {
    const v = q.trim()
    if (!v || typing) return
    const priv = isPrivate(v) // вопрос и ответ о корзине или заказе в нейросеть не попадут, даже как история
    setMsgs(m => [...m, { from: 'me', text: v, priv }]); setText(''); setTyping(true)
    const n = ++talk.current, local = () => answer(v, { lang, cart, order, cur })
    const reply = r => { if (n === talk.current) { setMsgs(m => [...m, { from: 'bot', ...r, priv }]); setTyping(false) } } // сменили язык — старый ответ не показываем
    if (ai && !priv) askAI(v, lang, msgs.slice(1).filter(m => !m.priv)).then(r => { if (!r) setAi(false); reply(r || local()) }) // не ответила — снова пробуем при следующем открытии
    else wait.current = setTimeout(() => reply(local()), 600)
  }
  return <>
    <button className="linab" onClick={() => setOpen(true)} aria-expanded={open}><Icon n="chat" /><span>{a.title}</span></button>
    <section className={'lina' + (open ? ' open' : '')} role="dialog" aria-label={a.name} aria-hidden={!open}>
      <header><i className="ava">{a.name[0]}</i><div><b>{a.name}</b><small>{ai ? a.ai : a.sub}</small></div><button aria-label={a.close} onClick={close}>✕</button></header>
      <div className="lbody" ref={body} aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={'lmsg ' + m.from}><p>{m.text}</p>
            {m.items?.map(p => (
              <div className="lcard" key={p.id}>
                <button className="lo" onClick={() => { close(); onOpen(p) }}><span className="pi" style={{ '--c1': p.c1, '--c2': p.c2 }}>{p.img && <img src={p.img} alt="" />}</span><span><b>{p.name}</b><em>{fmt(p.price)} {cur}{p.old ? <s>{fmt(p.old)}</s> : null}</em></span></button>
                <Add a={a} t={t} p={p} onAdd={id => onAdd(id) && close()} />
              </div>))}
            {m.wa && <a className="lwa" href={WA} target="_blank" rel="noreferrer">{a.wa}</a>}
          </div>))}
        {typing && <div className="lmsg bot ltyp"><i /><i /><i /></div>}
      </div>
      <div className="lquick">{a.quick.map(q => <button key={q} onClick={() => ask(q)}>{q}</button>)}</div>
      <form onSubmit={e => { e.preventDefault(); ask(text) }}><input ref={input} value={text} maxLength={200} onChange={e => setText(e.target.value)} placeholder={a.ph} aria-label={a.ph} />
        <button aria-label={a.send} disabled={!text.trim()}><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button></form>
      <small className="lnote">{ai ? a.aiNote : a.note}</small>
    </section>
  </>
}

function Add({ a, t, p, onAdd }) {
  const ok = !!useCart().cart[p.id]
  return <button className={'la' + (ok ? ' ok' : '')} disabled={p.out} title={p.out ? a.out : ok ? t('goCart') : a.add} aria-label={`${p.out ? a.out : ok ? t('goCart') : a.add}: ${p.name}`} onClick={() => onAdd(p.id)}>{ok ? '✓' : '+'}</button>
}
