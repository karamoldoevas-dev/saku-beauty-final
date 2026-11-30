import { useEffect, useState } from 'react'
import { firebaseReady, googleSignIn, firebaseSignOut, onAuth } from '../firebase.js'
import { ADMIN_EMAIL, watchAllOrders, syncOrderStatus, watchAllReviews, setOrderStep, setReviewStatus, removeReview, removeOrder, watchShop, watchProducts, watchAllBookings, setBookingStatus, removeBooking, watchAllProductReviews, setProductReviewStatus, removeProductReview } from '../lux/cloud.js'
import { fmt, setShop, setDocs, loadCatalog } from '../lux/store.js'
import { Sales, Products, SaveBar, useDraft } from './Shop.jsx'
import { STEPS, stepOf, Title, Count, Stars, OrderRow, Bottle } from './parts.jsx'
import { toDate, orderDate, when as whenD, waiting, today, dayNo, dayLabel } from './time.js'

// Админ-панель SAKU BEAUTY — отдельная страница (admin.html), не внутри сайта.
// Дизайн К2: белый с красным. Три палочки открывают и сворачивают меню слева, справа большой рабочий экран. Открывается только администратору:
// это проверяет страница и, главное, сама база (правила firestore.rules).
const RST = { pending: 'на проверке', approved: 'опубликован', hidden: 'скрыт' }
const when = v => whenD(toDate(v))
const I = ({ d }) => <svg viewBox="0 0 24 24" className="ic" aria-hidden="true">{d}</svg>
const ICON = {
  home: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  orders: <><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></>,
  reviews: <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z" />,
  products: <><path d="M21 8 12 3 3 8v8l9 5 9-5Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>,
  users: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  sales: <><path d="m19 5-14 14" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
  bookings: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M4 10h16M9 3v4M15 3v4M12 13v3l2 1" /></>,
  stats: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  site: <><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><path d="M15 3h6v6M10 14 21 3" /></>,
  out: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
}

function Gate({ state, onSignIn, onOut, email }) {
  return (
    <div className="gate"><div className="gbox">
      <div className="logo">SAKU<small>Админ-панель</small></div>
      {state === 'loading' && <p>Загрузка…</p>}
      {state === 'guest' && <><h1>Вход для администратора</h1><p>Войдите через Google аккаунтом администратора магазина.</p>
        {firebaseReady ? <button className="btn" onClick={onSignIn}>Войти через Google</button> : <p className="warn">Вход через Google не подключён (нет ключей в .env.local).</p>}</>}
      {state === 'denied' && <><h1>Нет доступа</h1><p>Аккаунт <b>{email}</b> не является администратором. Админ-панель открывается только для {ADMIN_EMAIL}.</p>
        <button className="btn" onClick={onOut}>Выйти и войти другим аккаунтом</button></>}
      <a className="back" href="/">← Вернуться на сайт</a>
    </div></div>
  )
}

const TITLE = { home: 'Обзор', orders: 'Заказы', bookings: 'Бронь', products: 'Товары', sales: 'Акции и скидки', stats: 'Статистика', users: 'Клиенты', reviews: 'Отзывы' }
const wide = () => matchMedia('(min-width: 901px)').matches

export default function AdminApp() {
  const [fb, setFb] = useState(undefined) // undefined — ещё проверяем, null — не вошёл
  useEffect(() => onAuth(u => setFb(u || null)), [])
  const admin = !!fb && String(fb.email || '').toLowerCase() === ADMIN_EMAIL && fb.emailVerified // почта должна быть подтверждена (у Google-аккаунта это так)
  const [view, setView] = useState(() => (TITLE[location.hash.slice(1)] ? location.hash.slice(1) : 'home'))
  useEffect(() => { location.hash = view }, [view])
  const [orders, setOrders] = useState([]), [revs, setRevs] = useState([]), [books, setBooks] = useState([]), [prevs, setPrevs] = useState([]), [err, setErr] = useState('')
  useEffect(() => {
    if (!admin) return
    const fail = e => setErr(e?.code === 'permission-denied' ? 'Нет доступа к базе: проверьте, что правила firestore.rules опубликованы.' : 'База недоступна. Проверьте интернет и что Firestore включён (ADMIN.md).')
    const a = watchAllOrders(l => { setOrders(l); syncOrderStatus(l) }, fail), b = watchAllReviews(setRevs, fail), d = watchAllProductReviews(setPrevs, () => {}), c = watchAllBookings(setBooks, () => {}) // бронь появится, когда правила базы опубликованы
    return () => { a(); b(); c(); d() }
  }, [admin])
  useEffect(() => { loadCatalog() }, [])
  useEffect(() => watchProducts(setDocs, () => {}), [])
  useEffect(() => watchShop(setShop, () => {}), []) // цены и акции из базы
  const draft = useDraft()
  const [open, setOpen] = useState(false), [mini, setMini] = useState(false), [find, setFind] = useState('')
  useEffect(() => { const e = k => k.key === 'Escape' && setOpen(false); addEventListener('keydown', e); return () => removeEventListener('keydown', e) }, [])
  const [, tick] = useState(0) // раз в 30 секунд обновляем «ждёт 24 мин»
  useEffect(() => { const id = setInterval(() => tick(k => k + 1), 30000); return () => clearInterval(id) }, [])
  const go = v => { setView(v); setOpen(false); scrollTo(0, 0) }
  const [busy, setBusy] = useState('')
  const act = async (k, fn) => { setBusy(k); try { await fn() } catch { setErr('Не получилось сохранить. Проверьте доступ и интернет.') } setBusy('') }

  if (fb === undefined) return <Gate state="loading" />
  if (!fb) return <Gate state="guest" onSignIn={() => googleSignIn().catch(() => {})} />
  if (!admin) return <Gate state="denied" email={fb.email} onOut={firebaseSignOut} />

  const fresh = orders.filter(o => !stepOf(o)).length, pend = [...revs, ...prevs].filter(r => r.status === 'pending').length
  const NAV = [['Магазин', [['home', 'Обзор'], ['orders', 'Заказы', fresh], ['bookings', 'Бронь', books.filter(b => b.status === 'new' && b.until > Date.now()).length], ['products', 'Товары']]], ['Продажи', [['sales', 'Акции'], ['stats', 'Статистика']]],
    ['Покупатели', [['users', 'Клиенты'], ['reviews', 'Отзывы', pend]]]]
  let n = 0
  return (
    <div className={'adm2' + (open ? ' open' : '') + (mini ? ' mini' : '')}>
      <header className="bar">
        <button className="bur" aria-label="Меню" onClick={() => (wide() ? setMini(m => !m) : setOpen(o => !o))}><i /></button>
        <div className="logo">SAKU<small>Админ-панель</small></div><span className="sp" />
        <form className="find" onSubmit={e => { e.preventDefault(); go('orders') }}><input value={find} onChange={e => setFind(e.target.value)} placeholder="Найти заказ: номер, имя, телефон" aria-label="Найти заказ" /></form>
        <div className="me">{fb.photoURL ? <img src={fb.photoURL} alt="" referrerPolicy="no-referrer" /> : <i>{(fb.displayName || 'A')[0]}</i>}
          <button title="Выйти" aria-label="Выйти" onClick={() => { if (window.confirm('Точно выйти из админ-панели?')) firebaseSignOut() }}><I d={ICON.out} /></button></div>
      </header>
      <div className="scrim" onClick={() => setOpen(false)} />
      {/* слева — меню разделов */}
      <aside className="side"><nav>{NAV.map(([h, list]) => <div key={h}><h6 style={{ '--i': n++ }}>{h}</h6>{list.map(([k, l, c]) => (
        <button key={k} title={l} style={{ '--i': n++ }} className={'it' + (view === k ? ' on' : '')} onClick={() => go(k)}><I d={ICON[k]} /><span>{l}</span>{c ? <em>{c}</em> : null}</button>))}</div>)}
        <div><h6 style={{ '--i': n++ }}>Сайт</h6><a className="it" style={{ '--i': n++ }} href="/" target="_blank" rel="noreferrer" title="Открыть сайт"><I d={ICON.site} /><span>Открыть сайт</span></a></div></nav></aside>
      {/* справа — большой рабочий экран */}
      <main className="main" key={view}>
        <header className="top"><Title>{TITLE[view]}</Title><p className="sub">{today()}</p></header>
        {err && <div className="err">{err}</div>}
        {view === 'home' && <Home orders={orders} revs={revs} go={go} busy={busy} act={act} find={no => { setFind(no); go('orders') }} />}
        {view === 'orders' && <Orders orders={orders} busy={busy} act={act} q={find} setQ={setFind} />}
        {view === 'bookings' && <Bookings list={books} busy={busy} act={act} />}
        {view === 'reviews' && <Reviews shop={revs} goods={prevs} busy={busy} act={act} />}
        {view === 'products' && <Products dr={draft} />}
        {view === 'sales' && <Sales dr={draft} />}
        {view === 'stats' && <Stats orders={orders} />}
        {view === 'users' && <Users orders={orders} find={x => { setFind(x); go('orders') }} />}
      </main>
      <SaveBar dr={draft} />
    </div>
  )
}

// ---------- Обзор: главные цифры магазина ----------
function Home({ orders, revs, go, busy, act, find }) {
  const revenue = orders.reduce((s, o) => s + (o.total || 0), 0), pending = revs.filter(r => r.status === 'pending')
  const K = [['Заказов', orders.length, ''], ['Новых', orders.filter(o => !stepOf(o)).length, ''], ['Сумма заказов', revenue, ' сом'],
    ['Средний чек', orders.length ? Math.round(revenue / orders.length) : 0, ' сом']]
  return <>
    <div className="kpis">{K.map(([l, v, tail], i) => <div className="kp" key={l} style={{ '--i': i }}>{i === 0 && orders.length ? <Stars /> : null}<span>{l}</span><b><Count value={v} tail={tail} /></b></div>)}</div>
    <div className="two">
      <Bottle orders={orders} />
      <div className="stack">
        <section className="panel"><div className="pt"><h2>Последние заказы</h2><button className="link" onClick={() => go('orders')}>Все →</button></div>
          {orders.slice(0, 5).map((o, i) => <OrderRow key={o.cloudId} o={o} i={i} busy={busy === o.cloudId} onOpen={() => find(o.no)} onNext={() => act(o.cloudId, () => setOrderStep(o.cloudId, stepOf(o) + 1))} />)}
          {!orders.length && <p className="none">Заказов пока нет. Новый заказ появится здесь сам.</p>}</section>
        <section className="panel"><div className="pt"><h2>Отзывы на проверке</h2><button className="link" onClick={() => go('reviews')}>Все →</button></div>
          {pending.slice(0, 5).map(r => <div className="row" key={r.id}><b className="red">{'★'.repeat(r.stars)}</b><span>{r.name}</span><span className="muted">{(r.text || '').slice(0, 40)}</span></div>)}
          {!pending.length && <p className="none">Новых отзывов нет.</p>}</section>
      </div>
    </div>
  </>
}

// ---------- Статистика: считается из настоящих заказов ----------
function Stats({ orders }) {
  const now = dayNo(new Date()), days = Array.from({ length: 14 }, (_, i) => ({ n: now - 13 + i, sum: 0, c: 0 })), top = {}, pays = {}
  orders.forEach(o => {
    const d = orderDate(o), x = d && days.find(y => y.n === dayNo(d))
    if (x) { x.sum += o.total || 0; x.c++ }
    for (const i of o.items || []) top[i.n] = (top[i.n] || 0) + i.q
    const p = o.cash ? 'Наличные' : o.pay || '—'
    pays[p] = (pays[p] || 0) + 1
  })
  const max = Math.max(...days.map(d => d.sum), 1)
  return <>
    <section className="panel"><h2>Заказы за 14 дней</h2>
      <div className="bars">{days.map((d, i) => <div key={d.n} title={`${dayLabel(d.n)}: заказов ${d.c}, ${fmt(d.sum)} сом`} className={d.sum && d.sum === max ? 'best' : ''}><b>{d.sum ? fmt(d.sum) : ''}</b><i style={{ height: 4 + d.sum / max * 170 + 'px', '--i': i }} /><span>{dayLabel(d.n)}</span></div>)}</div></section>
    <div className="two"><Rate t="Чаще покупают, шт." o={top} /><Rate t="Как платят, заказов" o={pays} /></div>
  </>
}
function Rate({ t, o }) {
  const l = Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 7), m = l[0]?.[1] || 1
  return <section className="panel"><h2>{t}</h2>{l.map(([k, v], i) => <div className="rate" key={k} style={{ '--i': i, '--w': v / m * 100 + '%' }}><span>{k}</span><b>{v}</b><i /></div>)}{!l.length && <p className="none">Данных пока нет.</p>}</section>
}

// ---------- Клиенты: собираются из заказов по телефону ----------
function Users({ orders, find }) {
  const m = {}
  for (const o of orders) {
    const k = String(o.phone || '').replace(/[^0-9]/g, '') || o.name || o.cloudId, d = orderDate(o)
    const u = m[k] || (m[k] = { name: o.name, phone: o.phone, n: 0, sum: 0, last: null })
    u.n++; u.sum += o.total || 0
    if (d && (!u.last || d > u.last)) u.last = d
  }
  const list = Object.values(m).sort((a, b) => b.sum - a.sum)
  return <section className="panel">{list.map((u, i) => (
    <div className="row usr" key={i} style={{ '--i': i }}><i className="ava">{(u.name || '?')[0]}</i><span><b>{u.name}</b><small>{u.phone}</small></span><span className="muted">заказов: {u.n}<small>последний {whenD(u.last)}</small></span><strong>{fmt(u.sum)} сом</strong><button className="link" onClick={() => find(u.phone || u.name)}>Заказы →</button></div>))}
    {!list.length && <p className="none">Клиенты появятся после первого заказа.</p>}</section>
}

// ---------- Заказы ----------
function Orders({ orders, busy, act, q, setQ }) {
  const [f, setF] = useState('all')
  const list = orders.filter(o => (f === 'all' || (o.step || 0) === +f) && (!q || `${o.no} ${o.name} ${o.phone}`.toLowerCase().includes(q.trim().toLowerCase())))
  return <>
    <div className="tools"><div className="chips">{[['all', 'Все'], ...STEPS.map((s, i) => [String(i), s])].map(([k, l]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}</button>)}</div>
      <input placeholder="Поиск: номер, имя, телефон" value={q} onChange={e => setQ(e.target.value)} /></div>
    <div className="cards">{list.map(o => (
      <article className={'card s' + stepOf(o)} key={o.cloudId} style={{ '--w': (stepOf(o) + 1) * 25 + '%' }}>
        <div className="ch"><b>Заказ {o.no}</b><span className="when">{whenD(orderDate(o))}{!stepOf(o) && orderDate(o) ? <u> · ждёт {waiting(orderDate(o))}</u> : null}</span><strong>{fmt(o.total || 0)} сом</strong></div>
        <div className="who">{o.name} · <a href={'tel:' + String(o.phone || '').replace(/[^+\d]/g, '')}>{o.phone}</a> · {o.how === 'pickup' ? 'Самовывоз' : o.addr}</div>
        <ul>{(o.items || []).map((i, k) => <li key={k}>{i.n} × {i.q}<span>{fmt(i.p * i.q)} сом</span></li>)}</ul>
        <div className="pay">{o.cash ? 'Наличными при получении' : `Оплачено: ${o.pay}`}{o.disc ? ` · скидка ${fmt(o.disc)} сом` : ''}{o.deliv ? ` · доставка ${fmt(o.deliv)} сом` : ''}</div>
        <span className="way"><i /></span>
        <div className="acts">{STEPS.map((s, i) => <button key={s} disabled={busy === o.cloudId} className={(o.step || 0) === i ? 'on' : (o.step || 0) > i ? 'done' : ''} onClick={() => act(o.cloudId, () => setOrderStep(o.cloudId, i))}>{s}</button>)}
          <button className="del" disabled={busy === o.cloudId} onClick={() => { if (confirm('Удалить заказ навсегда? Это нельзя отменить.')) act(o.cloudId, () => removeOrder(o.cloudId)) }}>Удалить</button></div>
      </article>))}
      {!list.length && <p className="none">Заказов нет.</p>}</div>
  </>
}

// ---------- Отзывы ----------
function Reviews({ shop, goods, busy, act }) {
  const wait = l => l.filter(r => r.status === 'pending').length
  const [kind, setKind] = useState(wait(goods) && !wait(shop) ? 'goods' : 'shop'), [f, setF] = useState('pending')
  const revs = kind === 'goods' ? goods : shop, setSt = kind === 'goods' ? setProductReviewStatus : setReviewStatus, remove = kind === 'goods' ? removeProductReview : removeReview
  const list = f === 'all' ? revs : revs.filter(r => r.status === f)
  return <>
    <div className="chips kinds">{[['shop', 'О магазине', shop], ['goods', 'О товарах', goods]].map(([k, l, x]) => <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{l} {wait(x) ? <em>{wait(x)}</em> : null}</button>)}</div>
    <div className="tools"><div className="chips">{[['pending', 'На проверке'], ['approved', 'Опубликованы'], ['hidden', 'Скрыты'], ['all', 'Все']].map(([k, l]) =>
      <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l} <em>{k === 'all' ? revs.length : revs.filter(r => r.status === k).length}</em></button>)}</div></div>
    <div className="cards">{list.map(r => (
      <article className="card" key={r.id}>
        <div className="ch"><b className="red">{'★'.repeat(r.stars || 0)}{'☆'.repeat(5 - (r.stars || 0))}</b><span>{r.name} · {when(r.at)}</span><strong className={'rs ' + r.status}>{RST[r.status] || r.status}</strong></div>
        {kind === 'goods' && <div className="who">Товар: <b>{r.product}</b> · покупка подтверждена</div>}
        {r.text ? <p className="quote">«{r.text}»</p> : <p className="muted">без текста, только оценка</p>}
        <div className="acts">
          <button disabled={busy === r.id} className={r.status === 'approved' ? 'on' : ''} onClick={() => act(r.id, () => setSt(r.id, 'approved'))}>Опубликовать</button>
          <button disabled={busy === r.id} className={r.status === 'hidden' ? 'on' : ''} onClick={() => act(r.id, () => setSt(r.id, 'hidden'))}>Скрыть</button>
          <button className="del" disabled={busy === r.id} onClick={() => { if (confirm('Удалить отзыв навсегда? Это нельзя отменить.')) act(r.id, () => remove(r.id)) }}>Удалить</button></div>
      </article>))}
      {!list.length && <p className="none">Здесь пока пусто.</p>}</div>
  </>
}

// ---------- Бронь: товар отложен на 24 часа, магазин звонит и подтверждает ----------
const BST = { new: 'Новая', ok: 'Подтверждена', done: 'Выдана', no: 'Отменена' }
function Bookings({ list, busy, act }) {
  const [f, setF] = useState('all'), late = b => b.status !== 'done' && b.status !== 'no' && b.until <= Date.now()
  const show = list.filter(b => f === 'all' || (f === 'late' ? late(b) : b.status === f && !late(b)))
  return <>
    <div className="tools"><div className="chips">{[['all', 'Все'], ...Object.entries(BST), ['late', 'Срок вышел']].map(([k, l]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}</button>)}</div></div>
    <div className="cards">{show.map(b => (
      <article className={'card' + (b.status === 'new' && !late(b) ? ' s0' : '')} key={b.id}>
        <div className="ch"><b>{b.product} × {b.qty}</b><span className="when">{when(b.createdAt)}</span><strong>{late(b) ? 'Срок вышел' : BST[b.status] || b.status}</strong></div>
        <div className="who">{b.name} · <a href={'tel:' + String(b.phone || '').replace(/[^+0-9]/g, '')}>{b.phone}</a> · до {whenD(new Date(b.until))}</div>
        <div className="acts">{Object.entries(BST).slice(1).map(([k, l]) => <button key={k} disabled={busy === b.id} className={b.status === k ? 'on' : ''} onClick={() => act(b.id, () => setBookingStatus(b.id, k))}>{l}</button>)}
          <button className="del" disabled={busy === b.id} onClick={() => { if (confirm('Удалить бронь навсегда? Это нельзя отменить.')) act(b.id, () => removeBooking(b.id)) }}>Удалить</button></div>
      </article>))}
      {!show.length && <p className="none">Брони нет.</p>}</div>
  </>
}
