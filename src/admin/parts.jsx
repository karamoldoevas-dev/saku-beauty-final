import { useEffect, useRef, useState } from 'react'
import { fmt, read, save } from '../lux/store.js'
import { orderDate, when, waiting, dayNo, mondayNo } from './time.js'

export const STEPS = ['Принят', 'Собираем', 'В пути', 'Доставлен']
export const stepOf = o => o.step || 0
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches

// Заголовок: буквы выплывают по одной, под ними рисуется красная линия
export const Title = ({ children }) => <h1 aria-label={children}>{[...children].map((c, i) => <span className="l" aria-hidden="true" key={i} style={{ '--i': i }}>{c}</span>)}</h1>

// Число считает от старого значения к новому
export function Count({ value, tail = '' }) {
  const [n, setN] = useState(0), from = useRef(0)
  useEffect(() => {
    if (calm()) { setN(value); from.current = value; return }
    const a = from.current, t0 = performance.now()
    let id
    const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1200)); setN(Math.round(a + (value - a) * (1 - (1 - k) ** 3))); if (k < 1) id = requestAnimationFrame(step) }
    id = requestAnimationFrame(step)
    const end = setTimeout(() => { cancelAnimationFrame(id); setN(value) }, 1400) // если вкладка спрятана — сразу верное число
    return () => { cancelAnimationFrame(id); clearTimeout(end); from.current = value }
  }, [value])
  return <>{fmt(n)}{tail}</>
}

// З3: звёзды поднимаются в карточке «Заказов»
const ST = [[46, 20], [60, 28], [76, 16], [54, 14], [86, 22], [36, 12], [68, 12]]
export const Stars = () => ST.map(([x, z], i) => <svg className="star" key={i} viewBox="0 0 24 24" aria-hidden="true" style={{ '--x': x + '%', '--s': z + 'px', '--d': i * 0.57 + 's' }}><path d="M12 0c1 7 4 10 12 12-8 2-11 5-12 12-1-7-4-10-12-12 8-2 11-5 12-12z" /></svg>)

// Строка заказа. Э1: у нового заказа линия толстеет и светится, видно, сколько он ждёт
export function OrderRow({ o, i, busy, onNext, onOpen }) {
  const s = stepOf(o), d = orderDate(o)
  const [hit, setHit] = useState(false), was = useRef(s)
  useEffect(() => {
    if (was.current === s) return
    was.current = s; setHit(true)
    const id = setTimeout(() => setHit(false), 900)
    return () => clearTimeout(id)
  }, [s])
  return (
    <div className={`ord s${s}${hit ? ' hit' : ''}`} style={{ '--i': i, '--w': (s + 1) * 25 + '%' }}>
      <button className="gr" onClick={onOpen}><b>{o.no}</b><small>{o.name}</small>
        <small className="when">{when(d)}{s === 0 && d ? <u>ждёт {waiting(d)}</u> : null}</small></button>
      <b className="sum">{fmt(o.total || 0)} сом</b>
      <button className="st" disabled={busy || s === 3} title={s < 3 ? `Перевести в «${STEPS[s + 1]}»` : 'Заказ доставлен'} onClick={onNext}>{STEPS[s]}{s < 3 ? ' →' : ''}</button>
      <span className="way"><i /></span>
    </div>
  )
}

// П4: флакон духов наполняется до цели недели (понедельник–воскресенье, время Бишкека).
// Цель ставит админ, она хранится в этом браузере.
const W = 'M0 20q20-14 40 0t40 0 40 0 40 0 40 0 40 0V230H0z', D = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
export function Bottle({ orders }) {
  const [goal, setGoal] = useState(() => read('saku-adm-goal', 0)), [edit, setEdit] = useState(false), [val, setVal] = useState('')
  const mon = mondayNo(), days = D.map(() => 0)
  orders.forEach(o => { const d = orderDate(o), k = d ? dayNo(d) - mon : -1; if (k >= 0 && k < 7) days[k] += o.total || 0 })
  const sum = days.reduce((a, b) => a + b, 0), max = Math.max(...days, 1), pc = goal ? Math.round(sum / goal * 100) : 0
  const ok = e => { e.preventDefault(); const n = Math.round(+val); if (!(n > 0)) return; setGoal(n); save('saku-adm-goal', n); setEdit(false) }
  return (
    <section className="panel"><h2>Продажи за неделю</h2>
      <div className="p4">
        <svg viewBox="0 0 160 230" role="img" aria-label={goal ? `Выполнено ${pc}% цели` : 'Цель недели не задана'}>
          <defs><clipPath id="fl"><rect x="14" y="62" width="132" height="156" rx="24" /></clipPath></defs>
          <rect x="56" y="4" width="48" height="36" rx="7" fill="#2f2a2b" /><rect x="64" y="40" width="32" height="22" fill="#d5cdd0" />
          <g clipPath="url(#fl)"><rect width="160" height="230" fill="#fbf1f2" />
            <g className="lv" style={{ transform: `translateY(${170 - 1.56 * Math.min(100, pc)}px)` }}>
              <g transform="translate(0 42)"><path className="wv slow" d={W} fill="#d97a84" opacity=".6" /></g><g transform="translate(-30 48)"><path className="wv" d={W} fill="#b3202e" /></g></g></g>
          <rect x="14" y="62" width="132" height="156" rx="24" fill="none" stroke="#cfc6c9" strokeWidth="3" />
        </svg>
        <div><small>Заказано за неделю</small><strong><Count value={sum} tail=" сом" /></strong>
          {goal ? <small>{pc >= 100 ? `Цель ${fmt(goal)} сом выполнена` : `из цели ${fmt(goal)} сом — ${pc}%`}</small> : <small>Поставьте цель, и флакон покажет, сколько осталось.</small>}
          {edit ? <form className="goal" onSubmit={ok}><input type="number" min="1" autoFocus value={val} onChange={e => setVal(e.target.value)} placeholder="сумма в сомах" aria-label="Цель недели, сом" /><button className="btn">Сохранить</button></form>
            : <button className="link" onClick={() => { setVal(goal || ''); setEdit(true) }}>{goal ? 'Изменить цель' : 'Поставить цель'}</button>}
        </div>
      </div>
      <div className="days">{days.map((n, i) => <div key={i} title={`${D[i]}: ${fmt(n)} сом`} className={n && n === max ? 'best' : ''}><i style={{ height: 4 + n / max * 40 + 'px', '--i': i }} />{D[i]}</div>)}</div>
    </section>
  )
}
