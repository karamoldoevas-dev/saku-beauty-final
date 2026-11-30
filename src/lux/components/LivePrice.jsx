import { useEffect, useState } from 'react'
import { fmt } from '../store.js'

// Живая цена: время от времени цифры сами «перелистываются», как на табло, по одной слева направо.
// Число всегда настоящее (цена из каталога): на экране ровно то, что покупатель заплатит в корзине.
export default function LivePrice({ value, cur }) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let id
    const next = () => { id = setTimeout(() => { setTick(k => k + 1); next() }, 4000 + Math.random() * 8000) }
    next(); return () => clearTimeout(id)
  }, [])
  return (
    <b className="lp" role="text" aria-label={`${fmt(value)} ${cur}`}>
      <span aria-hidden="true">{[...fmt(value)].map((c, i) => <i key={tick + '-' + i} className={tick ? 'go' : ''} style={{ animationDelay: i * 0.09 + 's' }}>{c.trim() ? c : ' '}</i>)} {cur}</span>
    </b>
  )
}
