import { useState } from 'react'

// Отзывы о магазине: только настоящие, из базы, после проверки администратором.
// Число = сколько их на самом деле. Свой новый отзыв человек видит с пометкой «на проверке», в счёт он не входит.
const Who = ({ r, t, cls }) => r.photo ? <img className="rph" src={r.photo} alt="" referrerPolicy="no-referrer" /> : cls ? <span className={cls}>{(r.name?.[0] || 'S').toUpperCase()}</span> : <i>{(r.name?.[0] || 'S').toUpperCase()}</i>
const Card = ({ r, t, mine }) => (
  <div className={'ar ' + (mine ? 'mine' : 'real')}>{mine && <span className="mt">{t('rvMine')}</span>}<div className="st">{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</div>
    {r.text && <p>«{r.text}»</p>}
    <div className="who"><Who r={r} t={t} /><div><b>{r.name}</b><small>{t('rvAbout')}</small></div></div></div>
)

export default function Reviews({ t, mine, real = [], children }) {
  const [open, setOpen] = useState(false)
  // самый тёплый: больше всего звёзд, при равенстве — с текстом подлиннее
  const best = [...real].sort((a, b) => b.stars - a.stars || (b.text || '').length - (a.text || '').length)[0]
  const rest = real.filter(r => r !== best)
  // показываем только последний свой отзыв, который дошёл до базы и ещё не опубликован
  const wait = mine.find(m => m.id)
  const list = [...(wait ? [{ ...wait, key: 'mine', mine: true }] : []), ...rest]
  return <>
    <section className="sec"><div className="sh rv"><small>{t('rvKick')}</small><h2>{t('rvTitle')}</h2><p>{t(real.length ? 'rvText' : 'rvEmpty')}</p></div></section>
    {best && <div className="best rv in" id="best">
      <div className="bcard" id="bcard">
        <div className="bq">“</div>
        <div className="bstar">{'★'.repeat(best.stars)}{'☆'.repeat(5 - best.stars)} {best.stars >= 4 && <span>{t('rvBest')}</span>}</div>
        {best.text && <p>«{best.text}»</p>}
        <div className="bwho"><Who r={best} t={t} cls="bava" /><div><b>{best.name}</b><small>{t('rvAbout')}</small></div></div>
      </div>
      <div className="bside">
        <div className="bcount"><b>{real.length}</b> {t('rvN')(real.length)}</div>
        {list.length > 0 && <button className="bnext" aria-expanded={open} onClick={() => setOpen(o => !o)}><span>{open ? t('rvLess') : t('rvAll')}</span>
          <svg className="i" viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6" /></svg></button>}
      </div>
    </div>}
    {list.length > 0 && <div className={'allrev' + (open || !best ? ' open' : '')}><div className="argrid">
      {list.map(r => <Card key={r.key || r.id} r={r} t={t} mine={r.mine} />)}
    </div></div>}
    <div id={best ? undefined : 'best'}>{children}</div>
  </>
}
