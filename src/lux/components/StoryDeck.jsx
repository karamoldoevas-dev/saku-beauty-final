import { useEffect, useRef, useState } from 'react'
import { byId, fmt } from '../store.js'

// «Колода с секретом»: три фото веером. Наведи — раскрываются шире,
// нажми — фото переворачивается, на обороте название, цена и «В корзину».
const IDS = [12, 4, 10] // Rose Bath Oil, Velvet Lip Rouge, Petal Mist

export default function StoryDeck({ t, lang, onAdd }) {
  const [fl, setFl] = useState(null), [ok, setOk] = useState(null), fan = useRef(null)
  // нажали мимо карточек — все снова лицом вверх
  useEffect(() => {
    const off = e => { if (!e.target.closest('#fan .fc')) setFl(null) }
    document.addEventListener('click', off); return () => document.removeEventListener('click', off)
  }, [])
  return (
    <section className="sec story">
      <div className={'fan rv' + (fl != null ? ' open' : '')} id="fan" ref={fan}>
        {IDS.map((id, k) => {
          const p = byId[id]
          return (
            <div key={id} className={`fc p${k + 1}` + (fl === id ? ' fl' : '')} role="button" tabIndex={0} aria-label={`${p.name} — ${t('flip')}`}
              onClick={() => setFl(f => (f === id ? null : id))} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFl(f => (f === id ? null : id)) } }}>
              <div className="in">
                <div className="pc"><img src={p.img} alt={p.name} /><span>{t('fanCaps')[k]}</span></div>
                <div className="bk"><small>{t(p.cat)}</small><h4>{p.name}</h4><p>{p.d[lang]}</p>
                  <div className="rw"><span><b>{fmt(p.price)} {t('cur')}</b>{p.old ? <s>{fmt(p.old)}</s> : null}</span>
                    <button type="button" disabled={p.out} className={ok === id ? 'ok' : ''} onClick={e => { e.stopPropagation(); onAdd(id); setOk(id); setTimeout(() => setOk(null), 1600) }}>{p.out ? t('soldOut') : ok === id ? t('inCart') : t('toCart')}</button></div></div>
              </div>
            </div>
          )
        })}
        <div className="fhint">{t('fanHint')}</div>
        <div className="seal">{t('seal')[0]}<br />{t('seal')[1]}<br />{t('seal')[2]}</div>
      </div>
      <div className="rv"><div className="k">{t('stKick')}</div>
        <blockquote>{t('stQuote')}</blockquote>
        {t('stP').map((x, i) => <p key={i}>{x}</p>)}
        <div className="sign">{t('stSign')}</div></div>
    </section>
  )
}
