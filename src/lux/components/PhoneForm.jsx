import { useEffect, useRef, useState } from 'react'
import { phoneCode, phoneName } from '../../firebase.js'

// Вход по номеру телефона: номер → код из SMS → имя (только новому покупателю).
// SMS отправляет и код проверяет Firebase, на сайте код не хранится.
const T = {
  ru: { num: 'Номер телефона', get: 'Получить код', code: 'Код из SMS', to: n => `Код отправлен на ${n}`, change: 'Изменить номер', again: 'Отправить ещё раз', wait: s => `Новый код через ${s} сек`, name: 'Как вас зовут?', save: 'Готово',
    e: { num: 'Напишите номер полностью: 9 цифр после +996.', code: 'Неверный код. Проверьте и введите ещё раз.', old: 'Код устарел. Запросите новый.', many: 'Слишком много попыток. Попробуйте позже.', off: 'SMS пока не подключены. Войдите через Google или почту.', bot: 'Проверка «я не робот» не пройдена. Попробуйте ещё раз.', net: 'Нет связи. Проверьте интернет.', name: 'Напишите имя.', other: 'Не получилось. Попробуйте ещё раз.' } },
  kg: { num: 'Телефон номери', get: 'Код алуу', code: 'SMSтеги код', to: n => `Код ${n} номерине жөнөтүлдү`, change: 'Номерди өзгөртүү', again: 'Кайра жөнөтүү', wait: s => `Жаңы код ${s} сек кийин`, name: 'Атыңыз ким?', save: 'Даяр',
    e: { num: 'Номерди толук жазыңыз: +996дан кийин 9 сан.', code: 'Код туура эмес. Кайра жазыңыз.', old: 'Коддун мөөнөтү бүттү. Жаңысын алыңыз.', many: 'Аракет өтө көп. Кийинчерээк кайталаңыз.', off: 'SMS азырынча туташкан эмес. Google же почта менен кириңиз.', bot: '«Робот эмесмин» текшерүүсү өткөн жок. Кайталаңыз.', net: 'Байланыш жок. Интернетти текшериңиз.', name: 'Атыңызды жазыңыз.', other: 'Болгон жок. Кайра аракет кылыңыз.' } },
  en: { num: 'Phone number', get: 'Get code', code: 'SMS code', to: n => `Code sent to ${n}`, change: 'Change number', again: 'Send again', wait: s => `New code in ${s} s`, name: 'What is your name?', save: 'Done',
    e: { num: 'Enter the full number: 9 digits after +996.', code: 'Wrong code. Check it and try again.', old: 'The code has expired. Request a new one.', many: 'Too many attempts. Try later.', off: 'SMS is not connected yet. Use Google or email.', bot: 'The robot check failed. Please try again.', net: 'No connection. Check the internet.', name: 'Enter your name.', other: 'Something went wrong. Try again.' } },
}
const CODE = { 'auth/invalid-phone-number': 'num', 'auth/missing-phone-number': 'num', 'auth/invalid-verification-code': 'code', 'auth/missing-code': 'code', 'auth/code-expired': 'old', 'auth/session-expired': 'old', 'auth/too-many-requests': 'many', 'auth/quota-exceeded': 'many', 'auth/operation-not-allowed': 'off', 'auth/billing-not-enabled': 'off', 'auth/captcha-check-failed': 'bot', 'auth/invalid-app-credential': 'bot', 'auth/network-request-failed': 'net' }

// вставили «+996 700…» или «0700…» — оставляем только 9 цифр самого номера
const digits = v => { let d = v.replace(/\D/g, ''); if (d.length > 9 && d.startsWith('996')) d = d.slice(3); if (d.startsWith('0')) d = d.slice(1); return d.slice(0, 9) }
const pretty = d => [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join(' ')

// флаг Кыргызстана: 40 лучей солнца и тундук
const Flag = () => <svg className="kgflag" viewBox="0 0 50 30" aria-hidden="true"><rect width="50" height="30" fill="#e8112d" /><g fill="#ffef00"><circle cx="25" cy="15" r="6" />{Array.from({ length: 40 }, (_, i) => <path key={i} d="M24.5 9.4 25 5.2l.5 4.2Z" transform={`rotate(${i * 9} 25 15)`} />)}</g><g fill="none" stroke="#e8112d" strokeWidth=".7"><circle cx="25" cy="15" r="3.9" /><path d="M21.3 14c2.4-1.6 5-1.6 7.4 0M21.3 16c2.4 1.6 5 1.6 7.4 0M23.8 11.3v7.4M26.2 11.3v7.4" /></g></svg>

export default function PhoneForm({ lang, onUser }) {
  const l = T[lang], [step, setStep] = useState('num'), [num, setNum] = useState(''), [code, setCode] = useState(''), [name, setName] = useState('')
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [left, setLeft] = useState(0)
  const box = useRef(null), confirm = useRef(null), codeRef = useRef(null), person = useRef(null), alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => { if (left <= 0) return; const id = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(id) }, [left])
  useEffect(() => { if (step === 'code') codeRef.current?.focus() }, [step])
  const full = '+996 ' + pretty(num)
  const run = async fn => { setBusy(true); setMsg(''); try { await fn() } catch (e) { if (alive.current) setMsg(l.e[CODE[e?.code] || 'other']) } if (alive.current) setBusy(false) }
  const send = () => {
    if (num.length < 9) return setMsg(l.e.num)
    run(async () => { confirm.current = await phoneCode('+996' + num, box.current, lang); setCode(''); setStep('code'); setLeft(60) })
  }
  const check = c => run(async () => {
    const u = await confirm.current.check(c)
    if (u.name) return onUser(u)
    person.current = u; setStep('name')
  })
  const type = v => { const c = v.replace(/\D/g, '').slice(0, 6); setCode(c); setMsg(''); if (c.length === 6 && !busy) check(c) }
  const done = () => { const n = name.trim(); if (!n) return setMsg(l.e.name); run(async () => { await phoneName(n); onUser({ ...person.current, name: n }) }) }
  return (
    <form className="phf" noValidate onSubmit={e => { e.preventDefault(); if (!busy) step === 'num' ? send() : step === 'name' ? done() : code.length === 6 ? check(code) : setMsg(l.e.code) }}>
      {step === 'num' && <>
        <label className="phn"><span className="phc"><Flag />+996</span><input type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="700 123 456" aria-label={l.num} value={pretty(num)} onChange={e => { setMsg(''); setNum(digits(e.target.value)) }} /></label>
      </>}
      {step === 'code' && <>
        <p className="pht">{l.to(full)}</p>
        <label className="phk">
          <input ref={codeRef} inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-label={l.code} value={code} onChange={e => type(e.target.value)} />
          {[0, 1, 2, 3, 4, 5].map(i => <i key={i} aria-hidden="true" className={(code[i] ? 'f' : '') + (i === Math.min(code.length, 5) ? ' n' : '')}>{code[i] || ''}</i>)}
        </label>
        <div className="ph2"><button type="button" onClick={() => { setStep('num'); setMsg('') }}>{l.change}</button><button type="button" disabled={left > 0 || busy} onClick={send}>{left > 0 ? l.wait(left) : l.again}</button></div>
      </>}
      {step === 'name' && <label className="phn"><input maxLength={80} autoComplete="name" autoFocus placeholder={l.name} aria-label={l.name} value={name} onChange={e => { setMsg(''); setName(e.target.value) }} /></label>}
      {msg && <p className="phe" role="alert">{msg}</p>}
      {step !== 'code' && <button className="emgo" disabled={busy}>{step === 'num' ? l.get : l.save}</button>}
      <div ref={box} />
    </form>
  )
}
