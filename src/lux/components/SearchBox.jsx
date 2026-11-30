import { useEffect, useRef, useState } from 'react'
import Icon from '../icons.jsx'
import { PRODUCTS, byId, fmt, hit } from '../store.js'

// Поиск «П4»: в пустом поле сами печатаются слова (сыворотку, помаду, аромат…),
// при нажатии открывается окно: «Часто ищут» и хиты недели; пока печатаешь — сразу товары с фото и ценой.
const HITS = [9, 1, 4, 11]

function useTyper(words) {
  const [txt, setTxt] = useState('')
  useEffect(() => {
    let wi = 0, ci = 0, del = false, id
    const tick = () => {
      const w = words[wi]; setTxt(w.slice(0, ci))
      if (!del && ci < w.length) { ci++; id = setTimeout(tick, 90); return }
      if (!del) { del = true; id = setTimeout(tick, 1500); return }
      if (ci > 0) { ci--; id = setTimeout(tick, 40); return }
      del = false; wi = (wi + 1) % words.length; id = setTimeout(tick, 300)
    }
    tick()
    return () => clearTimeout(id)
  }, [words])
  return txt
}

// подсвечиваем найденную часть названия золотом
function Mark({ name, q }) {
  const i = q ? name.toLowerCase().indexOf(q) : -1
  if (i < 0) return name
  return <>{name.slice(0, i)}<mark>{name.slice(i, i + q.length)}</mark>{name.slice(i + q.length)}</>
}

export default function SearchBox({ q, setQ, lang, t, onGo, onPick, onSale }) {
  const [open, setOpen] = useState(false)
  const input = useRef(null)
  const typed = useTyper(t('lookWords'))
  const needle = q.trim().toLowerCase()
  const list = needle ? PRODUCTS.filter(p => hit(p, needle, lang, t(p.cat))) : []
  const close = () => { setOpen(false); input.current?.blur() }
  const go = () => { close(); onGo() }

  const Row = ({ p }) => (
    <button type="button" className="sres" onClick={() => { setQ(p.name); close(); onPick(p) }}>
      <span className="pi" style={{ '--c1': p.c1, '--c2': p.c2 }}>{p.img && <img src={p.img} alt="" />}</span>
      <div><b><Mark name={p.name} q={needle} /></b><span>{t(p.cat)}</span></div>
      <em>{fmt(p.price)} {t('cur')}{p.old ? <s>{fmt(p.old)}</s> : null}</em>
    </button>
  )

  return (
    <label className={'search' + (open ? ' open' : '')}>
      <Icon n="search" />
      <input ref={input} value={q} placeholder=" " autoComplete="off" aria-label={t('search')}
        onChange={e => setQ(e.target.value)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onKeyDown={e => { if (e.key === 'Enter') go(); if (e.key === 'Escape') close() }} />
      <span className="ov" aria-hidden="true">{t('look')} <b>{typed}</b><i className="caret" /></span>
      <button className="go" type="button" aria-label={t('go')} onClick={e => { e.preventDefault(); go() }}><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
      {/* окно подсказок; mousedown не даёт полю потерять фокус, пока нажимаешь подсказку */}
      <div className="dd" onMouseDown={e => e.preventDefault()}>
        {!needle ? <>
          <small>{t('often')}</small>
          <div className="chips">
            {t('chips').map(c => <button type="button" key={c} onClick={() => setQ(c)}>{c}</button>)}
            <button type="button" onClick={() => { setQ(''); close(); onSale() }}>{t('saleW')}</button>
          </div>
          <small>{t('week')}</small>
          {HITS.map(id => byId[id]).filter(Boolean).map(p => <Row key={p.id} p={p} />)}
        </> : <>
          <small>{t('found')}: {list.length}</small>
          {list.length ? list.slice(0, 5).map(p => <Row key={p.id} p={p} />) : <div className="none">{t('nothing')}</div>}
          {list.length > 5 && <button type="button" className="all" onClick={go}>{t('showAll')(list.length)}</button>}
        </>}
      </div>
    </label>
  )
}
