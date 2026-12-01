import { useEffect, useRef, useState } from 'react'
import { byId, fmt } from '../store.js'
import { useCart } from '../cart.js'

// Подбор ухода за 30 секунд: три вопроса → подходящее средство с кнопкой «В корзину».
// Результат зависит от типа кожи (первый вопрос): сухая → ночной крем, жирная → очищающее молочко,
// комбинированная и чувствительная → сыворотка с розовой водой.
const RESULT_ID = [2, 3, 1, 1]
// Цвет настроения: мягкий свет за вопросом. Горит только один — того ответа, на который навели или нажали.
const MOOD = [['#e0b48a', '#f0d08a', '#c9a0b8', '#e8909c'], ['#f0d08a', '#8fb8c9', '#d9a48f', '#b79ac4'], ['#f0c98a', '#8d8fc4', '#c9a0a0', '#b9abb2']]
// Линейные значки ко 2-му и 3-му вопросам (к 1-му — «капли» с фактурой кожи, они рисуются в lux.css)
const ICON = [null, [
  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.4 2.4M15.6 15.6 18 18M18 6l-2.4 2.4M8.4 15.6 6 18" />,
  <path d="M12 3.5c3.6 4.3 5.6 7 5.6 10a5.6 5.6 0 0 1-11.2 0c0-3 2-5.7 5.6-10ZM9.4 14a2.7 2.7 0 0 0 2.3 2.6" />,
  <><circle cx="12" cy="12" r="8" /><path d="M8 12h8M9 15.5h6M9 8.5h6" /></>,
  <path d="M4 8c2.7-2 5.3 2 8 0s5.3 2 8 0M4 12.5c2.7-2 5.3 2 8 0s5.3 2 8 0M4 17c2.7-2 5.3 2 8 0s5.3 2 8 0" />,
], [
  <><path d="M4 17h16M7 17a5 5 0 0 1 10 0M12 5v3M4.6 9.6l2 1.6M19.4 9.6l-2 1.6" /></>,
  <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5Z" />,
  <><circle cx="9" cy="10" r="3.4" /><path d="M9 3v1.4M2.6 10H4M4.5 5.5l1 1M20.5 16.6A5.2 5.2 0 0 1 14 10a5.2 5.2 0 1 0 6.5 6.6Z" /></>,
  <><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>,
]]

// Фон «Изумрудный мрамор»: золотые прожилки, по которым медленно пробегает блеск (без JS, только SVG и CSS)
const VEINS = [
  'M-2 19C8 15 14 20 24 16S40 14 47 20 52 34 45 52',
  'M-2 45C8 41 16 48 28 45.5S42 41 50 44.5 68 49 78 45.5 92 42 102 45',
  'M38 10C48 15.5 58 13 68 14.6S88 14 102 25',
  'M24 16C27 12 33 12 36 8M28 45.5C32 50 38 52 40 58M78 45.5C86 42 96 44 102 37M47 20C53 16 60 16 68 14.6M12 18C9 24 4 26 -2 32',
]
const Marble = () => (
  <svg className="marble" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>{[0, 1, 2].map(i => ( // мягкий золотой блик едет слева направо вдоль прожилки
      <linearGradient key={i} id={'veinGold' + i} gradientUnits="userSpaceOnUse" x1="-30" x2="0" y1="0" y2="0">
        <stop offset="0" stopColor="#ffe9ad" stopOpacity="0" /><stop offset=".5" stopColor="#fff6dc" /><stop offset="1" stopColor="#ffe9ad" stopOpacity="0" />
        <animate attributeName="x1" values="-30;110;110" keyTimes="0;.6;1" dur="10s" begin={`${i * 3.3}s`} repeatCount="indefinite" />
        <animate attributeName="x2" values="0;140;140" keyTimes="0;.6;1" dur="10s" begin={`${i * 3.3}s`} repeatCount="indefinite" />
      </linearGradient>))}</defs>
    {VEINS.map((d, i) => <path key={i} className={'vn v' + i} d={d} />)}
    {VEINS.slice(0, 3).map((d, i) => <path key={'s' + i} className="vs" stroke={`url(#veinGold${i})`} d={d} />)}
  </svg>
)

export default function Quiz({ t, onAdd }) {
  const qs = t('qs'), hints = t('qHints')
  const [step, setStep] = useState(0), [skin, setSkin] = useState(0)
  const [mood, setMood] = useState(null), [sel, setSel] = useState(null), wait = useRef(0), busy = useRef(false)
  const { cart } = useCart()
  const done = step >= qs.length
  const p = byId[RESULT_ID[skin]]
  useEffect(() => () => clearTimeout(wait.current), [])
  // нажали на ответ: он загорается, и через полсекунды приходит следующий вопрос (повторные нажатия не считаем)
  const choose = k => {
    if (busy.current) return
    busy.current = true
    setSel(k); setMood(k); if (step === 0) setSkin(k)
    wait.current = setTimeout(() => { busy.current = false; setSel(null); setMood(null); setStep(s => s + 1) }, 520)
  }
  const color = MOOD[done ? 0 : step][done ? skin : mood ?? 0]
  return (
    <section className="sec" id="quiz"><div className="quiz rv"><Marble />
      <div><div className="k">{t('qKick')}</div><h2>{t('qTitle')}</h2><p>{t('qText')}</p></div>
      <div className={'qbox' + (mood != null || done ? ' lit' : '')} style={{ '--qc': color }}>
        <div className="steps">{qs.map((_, k) => <i key={k} className={k <= Math.min(step, qs.length - 1) ? 'on' : ''} />)}</div>
        {!done && <div className="qstep" key={step}>
          <small className="qn">{step + 1} / {qs.length}</small>
          <h3>{qs[step][0]}</h3>
          <div className={'opts' + (sel != null ? ' wait' : '')}>{qs[step][1].map((o, k) => (
            <button key={o} className={sel === k ? 'sel' : ''} style={{ '--oc': MOOD[step][k], '--i': k }} onClick={() => choose(k)}
              onMouseEnter={() => sel == null && setMood(k)} onMouseLeave={() => sel == null && setMood(null)} onFocus={() => sel == null && setMood(k)} onBlur={() => sel == null && setMood(null)}>
              <span className={'orb' + (step === 0 ? ' s' + k : '')} aria-hidden="true">{ICON[step] && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{ICON[step][k]}</svg>}</span>
              <span className="ot"><b>{o}</b>{step === 0 && <small>{hints[k]}</small>}</span>
            </button>))}</div></div>}
        <div className={'res' + (done ? ' on' : '')}>
          {done && <>
            <img src={p.img} alt={p.name} />
            <div><div className="k">{t('qFit')}</div><h4>{p.name}</h4><p style={{ color: 'var(--muted)', fontSize: '.9rem', lineHeight: 1.55 }}>{t('qRes')[skin]}</p>
              <div style={{ marginTop: 12 }}><button className="mag gold" disabled={p.out} onClick={() => onAdd(p.id)}>{p.out ? t('soldOut') : cart[p.id] ? t('goCart') : <>{t('toCart')} · {fmt(p.price)} {t('cur')}</>}</button>
                <button className="again" onClick={() => { setStep(0); setSkin(0) }}>{t('qAgain')}</button></div></div>
          </>}
        </div>
      </div>
    </div></section>
  )
}
