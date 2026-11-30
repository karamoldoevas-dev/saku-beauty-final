import { useState } from 'react'
import { reviews as SAMPLE } from '../../sections.js'
import { byId } from '../store.js'

// Отзывы: сверху самый тёплый, золотая кнопка справа раскрывает все остальные сразу.
// Пока это примеры (честно подписано). Свои отзывы клиента показываем с пометкой «на проверке».
export default function Reviews({ t, lang, mine, real = [], children }) {
  const [open, setOpen] = useState(false)
  const [best, ...rest] = SAMPLE
  const bp = byId[best.pid]
  return <>
    <section className="sec"><div className="sh rv"><small>{t('rvKick')}</small><h2>{t('rvTitle')}</h2><p>{t('rvText')}</p></div></section>
    <div className="best rv" id="best">
      <div className="bcard" id="bcard">
        <div className="bq">“</div>
        <div className="bstar">{'★'.repeat(best.rating)} <span>{t('rvBest')}</span></div>
        <p>«{best.text[lang]}»</p>
        <div className="bwho"><span className="bava">{best.name[lang][0]}</span><div><b>{best.name[lang]}</b><small>{best.city[lang]}</small></div>
          {bp && <div className="bprod"><img src={bp.img} alt="" /><span>{t('rvBought')}<br /><b>{bp.name}</b></span></div>}</div>
      </div>
      <div className="bside">
        <div className="bcount"><b>{SAMPLE.length + mine.length + real.length}</b> {t('rvN')}</div>
        <button className="bnext" aria-expanded={open} onClick={() => setOpen(o => !o)}><span>{open ? t('rvLess') : t('rvAll')}</span>
          <svg className="i" viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button>
      </div>
    </div>
    <div className={'allrev' + (open ? ' open' : '')}><div className="argrid">
      {mine.map((r, i) => (
        <div className="ar mine" key={'m' + i}><span className="mt">{t('rvMine')}</span><div className="st">{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</div>
          {r.text && <p>«{r.text}»</p>}
          <div className="who"><i>{(r.name[0] || 'S').toUpperCase()}</i><div><b>{r.name}</b><small>{t('rvAbout')}</small></div></div></div>
      ))}
      {/* настоящие отзывы покупателей из базы — после проверки администратором */}
      {real.map(r => (
        <div className="ar real" key={r.id}><div className="st">{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</div>
          {r.text && <p>«{r.text}»</p>}
          <div className="who">{r.photo ? <img className="rph" src={r.photo} alt="" referrerPolicy="no-referrer" /> : <i>{(r.name[0] || 'S').toUpperCase()}</i>}<div><b>{r.name}</b><small>{t('rvAbout')}</small></div></div></div>
      ))}
      {rest.map((r, i) => {
        const p = byId[r.pid]
        return (
          <div className="ar" key={i} style={{ transitionDelay: `${i * 0.08}s` }}><div className="st">{'★'.repeat(r.rating)}</div><p>«{r.text[lang]}»</p>
            <div className="who"><i>{r.name[lang][0]}</i><div><b>{r.name[lang]}</b><small>{r.city[lang]}</small></div></div>
            {p && <div className="pr"><img src={p.img} alt="" />{p.name}</div>}</div>
        )
      })}
    </div></div>
    {children}
  </>
}
