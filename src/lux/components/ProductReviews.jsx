import { useEffect, useState } from 'react'
import { read, save, byId } from '../store.js'
import { sendProductReview } from '../cloud.js'
import { fmtDate } from '../../reviews.js'
import { Stars } from './SiteRating.jsx'
import Avatar from './Avatar.jsx'
import { Pic } from './ProductCard.jsx'

// Отзывы о товаре. Оставить может только тот, кому этот товар доставили:
// это проверяет сайт и, главное, правила базы. Отзыв виден всем после проверки администратором.
const T = {
  ru: { ok: 'Покупка подтверждена', ask: n => `Как вам ${n}?`, wait: 'Вы уже попробовали? Ждём ваш отзыв с нетерпением.', ph: 'Что понравилось, что нет? Можно не писать, только оценить.', send: 'Отправить отзыв', need: 'Поставьте оценку звёздами.', fail: 'Не получилось отправить. Попробуйте ещё раз.', thx: 'Спасибо, ваш отзыв опубликован.', sent: 'Спасибо! Отзыв появится после проверки.', pend: 'Ваш отзыв на проверке у магазина. Спасибо!', hid: 'Ваш отзыв проверен, но не опубликован.', only: 'Отзыв может оставить покупатель, которому мы доставили этот товар.', none: 'Отзывов покупателей пока нет.', later: 'Позже', n: n => `Отзывы покупателей: ${n}` },
  kg: { ok: 'Сатып алуу ырасталган', ask: n => `${n} кандай экен?`, wait: 'Колдонуп көрдүңүзбү? Пикириңизди чыдамсыздык менен күтөбүз.', ph: 'Эмне жакты, эмне жаккан жок? Жазбай, баалап эле койсоңуз болот.', send: 'Пикир жөнөтүү', need: 'Жылдызча менен баалаңыз.', fail: 'Жөнөтүлгөн жок. Кайра аракет кылыңыз.', thx: 'Рахмат, пикириңиз жарыяланды.', sent: 'Рахмат! Пикир текшерүүдөн кийин чыгат.', pend: 'Пикириңиз текшерүүдө. Рахмат!', hid: 'Пикириңиз текшерилди, бирок жарыяланган жок.', only: 'Пикирди бул товар жеткирилген кардар гана калтыра алат.', none: 'Кардарлардын пикирлери азырынча жок.', later: 'Кийин', n: n => `Кардарлардын пикирлери: ${n}` },
  en: { ok: 'Verified purchase', ask: n => `How do you like ${n}?`, wait: 'Have you tried it yet? We can’t wait for your review.', ph: 'What did you like or not? You can leave just a rating.', send: 'Send review', need: 'Choose a star rating.', fail: 'Could not send. Please try again.', thx: 'Thank you, your review is published.', sent: 'Thank you! Your review will appear after a check.', pend: 'Your review is being checked. Thank you!', hid: 'Your review was checked but not published.', only: 'Reviews come from customers who received this product.', none: 'No customer reviews yet.', later: 'Later', n: n => `Customer reviews: ${n}` },
}

// Форма отзыва; todo — { orderId, productId } доставленного товара без отзыва
export function ReviewForm({ todo, user, lang, start = 0, onSent }) {
  const l = T[lang], [stars, setStars] = useState(start), [text, setText] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  useEffect(() => { if (start) setStars(start) }, [start])
  const go = async e => {
    e.preventDefault()
    if (!stars) return setMsg(l.need)
    setBusy(true)
    try { await sendProductReview({ ...todo, product: byId[todo.productId]?.name || '', name: user.name, photo: user.photo, stars, text: text.trim() }); onSent?.() } catch { setMsg(l.fail); setBusy(false) }
  }
  return (
    <form className="prf" onSubmit={go}>
      <Stars n={stars} onPick={k => { setStars(k); setMsg('') }} pop={stars > 0} />
      <textarea maxLength={600} rows={3} placeholder={l.ph} aria-label={l.ph} value={text} onChange={e => setText(e.target.value)} />
      {msg && <em role="alert">{msg}</em>}
      <button className="mag gold" disabled={busy}>{l.send}</button>
    </form>
  )
}

// Блок в окне товара: настоящие отзывы, форма или объяснение, кто может оставить отзыв.
// samples — подписанные примеры, пока настоящих отзывов нет.
export function ReviewBlock({ p, lang, t, user, list, todo, mine, samples }) {
  const l = T[lang], real = list.filter(r => r.productId === p.id), my = mine.filter(r => r.productId === p.id && r.status !== 'approved')[0]
  const done = !my && mine.some(r => r.productId === p.id)
  const [sent, setSent] = useState(false)
  useEffect(() => { setSent(false) }, [p.id])
  return (
    <div className="pdrevs" id="pdrevs"><h3>{real.length ? l.n(real.length) : t('rvKick')}</h3>
      {todo && user && !sent ? <div className="prask"><b>{l.ask(p.name)}</b><p>{l.wait}</p><ReviewForm key={todo.orderId + p.id} todo={todo} user={user} lang={lang} onSent={() => setSent(true)} /></div>
        : <p className="pdrvnote">{sent ? l.sent : done ? l.thx : my ? (my.status === 'hidden' ? l.hid : l.pend) : l.only}</p>}
      {real.map(r => (
        <div className="pdrev" key={r.id}>
          <div className="pdrvtop"><Avatar user={{ name: r.name, photo: r.photo }} /><span><b>{r.name}</b><small>{l.ok}{r.at?.seconds ? ` · ${fmtDate(r.at.seconds * 1000, lang)}` : ''}</small></span><em>{[1, 2, 3, 4, 5].map(i => <span key={i} className={i <= r.stars ? 'on' : ''}>★</span>)}</em></div>
          {r.text && <p>{r.text}</p>}
        </div>))}
      {!real.length && (samples || <p className="pdrvnote">{l.none}</p>)}
    </div>
  )
}

// Карточка «Ждём ваш отзыв»: через 4 секунды, если есть доставленный товар без отзыва. «Позже» — больше не спросит про него.
export function ReviewAsk({ todo, user, lang, t }) {
  const l = T[lang], [skip, setSkip] = useState(() => read('saku-review-skip', [])), [show, setShow] = useState(false), [n, setN] = useState(0), [ok, setOk] = useState(false)
  const key = x => `${x.orderId}_${x.productId}`
  const first = todo.find(x => !skip.includes(key(x)) && byId[x.productId] && !byId[x.productId].hidden)
  const [cur, setCur] = useState(null)
  useEffect(() => {
    if (!first || !user || cur) return
    const id = setTimeout(() => { setCur(first); setShow(true) }, 4000)
    return () => clearTimeout(id)
  }, [first && key(first), !!user, cur]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!user) { setShow(false); setCur(null) } }, [user])
  if (!cur || !user) return null
  const p = byId[cur.productId], x = cur
  const close = () => { setShow(false); const next = [...skip, key(x)].slice(-200); save('saku-review-skip', next); setTimeout(() => { setSkip(next); setCur(null); setN(0); setOk(false) }, 600) }
  return (
    <div className={'rask2' + (show ? ' up' : '')} role="dialog" aria-label={l.ask(p.name)} aria-hidden={!show}>
      <button className="x" aria-label={t('close')} onClick={close}>✕</button>
      <div className="ra2"><span className="pi"><Pic p={p} t={t} /></span><div><b>{l.ask(p.name)}</b><p>{ok ? l.sent : l.wait}</p></div></div>
      {!ok && (n ? <ReviewForm todo={x} user={user} lang={lang} start={n} onSent={() => { setOk(true); setTimeout(close, 2600) }} />
        : <div className="ra2s"><Stars n={0} onPick={setN} /><button type="button" onClick={close}>{l.later}</button></div>)}
    </div>
  )
}
