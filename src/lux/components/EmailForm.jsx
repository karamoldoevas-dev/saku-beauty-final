import { useState } from 'react'
import { emailSignIn, emailSignUp, emailReset } from '../../firebase.js'

// Вход и регистрация по почте (Firebase Authentication). Пароль на сайте не хранится — его проверяет Google Firebase.
const T = {
  ru: { in: 'Вход', up: 'Регистрация', name: 'Имя', mail: 'Почта', pass: 'Пароль, от 6 символов', goIn: 'Войти', goUp: 'Создать аккаунт', forgot: 'Забыли пароль?', sent: 'Если такой аккаунт есть, письмо для смены пароля отправлено.',
    e: { bad: 'Проверьте почту и пароль.', name: 'Напишите имя.', used: 'Эта почта уже зарегистрирована. Войдите.', weak: 'Пароль слишком простой, нужно от 6 символов.', many: 'Слишком много попыток. Подождите немного.', off: 'Вход по почте пока не включён в настройках магазина. Войдите через Google.', net: 'Нет связи. Проверьте интернет.', other: 'Не получилось. Попробуйте ещё раз.' } },
  kg: { in: 'Кирүү', up: 'Катталуу', name: 'Аты', mail: 'Почта', pass: 'Сырсөз, 6 белгиден', goIn: 'Кирүү', goUp: 'Аккаунт ачуу', forgot: 'Сырсөздү унуттуңузбу?', sent: 'Мындай аккаунт болсо, сырсөздү алмаштыруу каты жөнөтүлдү.',
    e: { bad: 'Почтаны жана сырсөздү текшериңиз.', name: 'Атыңызды жазыңыз.', used: 'Бул почта катталган. Кириңиз.', weak: 'Сырсөз өтө жөнөкөй, 6 белгиден болсун.', many: 'Аракет өтө көп. Бир аз күтүңүз.', off: 'Почта аркылуу кирүү азырынча күйгүзүлгөн эмес. Google аркылуу кириңиз.', net: 'Байланыш жок. Интернетти текшериңиз.', other: 'Болгон жок. Кайра аракет кылыңыз.' } },
  en: { in: 'Sign in', up: 'Register', name: 'Name', mail: 'Email', pass: 'Password, 6+ characters', goIn: 'Sign in', goUp: 'Create account', forgot: 'Forgot password?', sent: 'If this account exists, a reset email has been sent.',
    e: { bad: 'Check your email and password.', name: 'Enter your name.', used: 'This email is already registered. Sign in.', weak: 'The password is too weak, use 6+ characters.', many: 'Too many attempts. Wait a little.', off: 'Email sign-in is not enabled yet. Use Google.', net: 'No connection. Check the internet.', other: 'Something went wrong. Try again.' } },
}
const CODE = { 'auth/invalid-credential': 'bad', 'auth/wrong-password': 'bad', 'auth/user-not-found': 'bad', 'auth/invalid-email': 'bad', 'auth/email-already-in-use': 'used', 'auth/weak-password': 'weak', 'auth/too-many-requests': 'many', 'auth/operation-not-allowed': 'off', 'auth/network-request-failed': 'net' }

export default function EmailForm({ lang, onUser }) {
  const l = T[lang], [up, setUp] = useState(false), [f, setF] = useState({ name: '', mail: '', pass: '' }), [msg, setMsg] = useState(''), [ok, setOk] = useState(false), [busy, setBusy] = useState(false)
  const set = k => e => { setMsg(''); setF(x => ({ ...x, [k]: e.target.value })) }
  const say = (m, good = false) => { setOk(good); setMsg(m) }
  const run = async fn => { setBusy(true); try { await fn() } catch (e) { say(l.e[CODE[e?.code] || 'other']) } setBusy(false) }
  const go = e => {
    e.preventDefault()
    const mail = f.mail.trim(), name = f.name.trim()
    if (up && !name) return say(l.e.name)
    if (!/^\S+@\S+\.\S+$/.test(mail) || f.pass.length < 6) return say(l.e.bad)
    run(async () => { const u = up ? await emailSignUp(name.slice(0, 80), mail, f.pass) : await emailSignIn(mail, f.pass); setF({ name: '', mail: '', pass: '' }); onUser(u) })
  }
  const reset = () => { const mail = f.mail.trim(); if (!/^\S+@\S+\.\S+$/.test(mail)) return say(l.e.bad); run(async () => { try { await emailReset(mail) } catch (e) { if (e?.code !== 'auth/user-not-found') throw e } say(l.sent, true) }) }
  return (
    <form className="emf" onSubmit={go} noValidate>
      <div className="emt" role="tablist">{[false, true].map(x => <button key={String(x)} type="button" role="tab" aria-selected={up === x} className={up === x ? 'on' : ''} onClick={() => { setUp(x); setMsg('') }}>{x ? l.up : l.in}</button>)}</div>
      {up && <input value={f.name} maxLength={80} autoComplete="name" placeholder={l.name} aria-label={l.name} onChange={set('name')} />}
      <input type="email" value={f.mail} autoComplete="email" placeholder={l.mail} aria-label={l.mail} onChange={set('mail')} />
      <input type="password" value={f.pass} autoComplete={up ? 'new-password' : 'current-password'} placeholder={l.pass} aria-label={l.pass} onChange={set('pass')} />
      {msg && <p className={ok ? 'ok' : ''} role="alert">{msg}</p>}
      <button className="emgo" disabled={busy}>{up ? l.goUp : l.goIn}</button>
      {!up && <button type="button" className="emf2" onClick={reset} disabled={busy}>{l.forgot}</button>}
    </form>
  )
}
