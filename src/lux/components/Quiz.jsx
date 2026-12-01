import { useState } from 'react'
import { byId, fmt } from '../store.js'
import { useCart } from '../cart.js'

// Подбор ухода за 30 секунд: три вопроса → подходящее средство с кнопкой «В корзину».
// Результат зависит от типа кожи (первый вопрос): сухая → ночной крем, жирная → очищающее молочко,
// комбинированная и чувствительная → сыворотка с розовой водой.
const RESULT_ID = [2, 3, 1, 1]

export default function Quiz({ t, onAdd }) {
  const qs = t('qs')
  const [step, setStep] = useState(0), [skin, setSkin] = useState(0)
  const { cart } = useCart()
  const done = step >= qs.length
  const p = byId[RESULT_ID[skin]]
  return (
    <section className="sec" id="quiz"><div className="quiz rv">
      <div><div className="k">{t('qKick')}</div><h2>{t('qTitle')}</h2><p>{t('qText')}</p></div>
      <div className="qbox">
        <div className="steps">{qs.map((_, k) => <i key={k} className={k <= Math.min(step, qs.length - 1) ? 'on' : ''} />)}</div>
        {!done && <div><h3>{qs[step][0]}</h3>
          <div className="opts">{qs[step][1].map((o, k) => <button key={o} onClick={() => { if (step === 0) setSkin(k); setStep(s => s + 1) }}>{o}</button>)}</div></div>}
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
