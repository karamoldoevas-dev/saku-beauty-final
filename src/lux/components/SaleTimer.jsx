import { useEffect, useState } from 'react'
import { saleLeft } from '../store.js'

// Живой таймер до конца распродажи: «1 д 03:50:00». Дата одна для всех (src/promo.js).
export default function SaleTimer({ d = 'д' }) {
  const [ms, setMs] = useState(saleLeft)
  useEffect(() => { const id = setInterval(() => setMs(saleLeft()), 1000); return () => clearInterval(id) }, [])
  const s = Math.floor(ms / 1000), p = n => String(n).padStart(2, '0')
  return <>{Math.floor(s / 86400)} {d} {p(Math.floor(s % 86400 / 3600))}:{p(Math.floor(s % 3600 / 60))}:{p(s % 60)}</>
}
