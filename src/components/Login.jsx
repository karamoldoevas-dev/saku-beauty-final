import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Gift, Truck, Package, Apple, ArrowLeft } from 'lucide-react'

// Окно входа. Режимы:
//  promo    — приглашение после первой покупки (можно закрыть «Позже»)
//  checkout — перед оплатой: без входа заказ не подтверждается
//  account  — нажали «Профиль», но ещё не вошли
// Шаг 1: Google или Apple. Шаг 2: имя и почта для профиля.
// ВНИМАНИЕ: это ДЕМО-вход. Настоящий вход через Google/Apple требует сервер
// и регистрацию сайта у Google/Apple (OAuth). Пароль здесь не спрашивается.

const T = {
  ru: {
    promo: 'Добро пожаловать в SAKU BEAUTY ✨', promoText: 'Войдите в аккаунт, чтобы получать подарки и скидки:',
    checkout: 'Вы не вошли в аккаунт', checkoutText: 'Войдите, чтобы подтвердить заказ и следить за доставкой:',
    account: 'Войдите в профиль', accountText: 'В профиле — ваши заказы, избранное и промокоды:',
    b1: '−10% на первый заказ с промокодом SAKU10', b2: 'Бесплатная доставка от 8 000 сом', b3: 'История и статус всех заказов',
    google: 'Войти через Google', apple: 'Войти через Apple', later: 'Позже', demo: 'Демо-вход: настоящий аккаунт не используется, пароль не нужен.',
    step2: 'Ваш профиль', step2Text: 'Как вас зовут и куда присылать чеки?', name: 'Имя', email: 'Эл. почта', go: 'Создать профиль', back: 'Назад',
    badName: 'Введите имя (минимум 2 буквы)', badEmail: 'Проверьте почту', via: 'Вход через',
  },
  kg: {
    promo: 'SAKU BEAUTY’ге кош келиңиз ✨', promoText: 'Белектерди жана арзандатууларды алуу үчүн аккаунтка кириңиз:',
    checkout: 'Сиз аккаунтка кире элексиз', checkoutText: 'Буйрутманы ырастоо жана жеткирүүнү көзөмөлдөө үчүн кириңиз:',
    account: 'Профилге кириңиз', accountText: 'Профилде — буйрутмаларыңыз, тандалмалар жана промокоддор:',
    b1: 'SAKU10 промокоду менен биринчи буйрутмага −10%', b2: '8 000 сомдон акысыз жеткирүү', b3: 'Бардык буйрутмалардын тарыхы жана абалы',
    google: 'Google аркылуу кирүү', apple: 'Apple аркылуу кирүү', later: 'Кийинчерээк', demo: 'Демо-кирүү: чыныгы аккаунт колдонулбайт, сырсөз керек эмес.',
    step2: 'Сиздин профилиңиз', step2Text: 'Атыңыз ким жана чектерди кайсы почтага жөнөтөлү?', name: 'Аты', email: 'Эл. почта', go: 'Профиль түзүү', back: 'Артка',
    badName: 'Атыңызды жазыңыз (жок дегенде 2 тамга)', badEmail: 'Почтаны текшериңиз', via: 'Кирүү:',
  },
  en: {
    promo: 'Welcome to SAKU BEAUTY ✨', promoText: 'Sign in to get gifts and discounts:',
    checkout: "You're not signed in", checkoutText: 'Sign in to confirm your order and track delivery:',
    account: 'Sign in to your profile', accountText: 'Your profile keeps your orders, wishlist and promo codes:',
    b1: '−10% on your first order with code SAKU10', b2: 'Free delivery from 8,000 KGS', b3: 'History and status of all orders',
    google: 'Continue with Google', apple: 'Continue with Apple', later: 'Later', demo: 'Demo sign-in: no real account is used, no password needed.',
    step2: 'Your profile', step2Text: 'What is your name and where should we send receipts?', name: 'Name', email: 'Email', go: 'Create profile', back: 'Back',
    badName: 'Enter your name (at least 2 letters)', badEmail: 'Check your email', via: 'Signing in with',
  },
}

export default function Login({ mode, lang, onClose, onLogin }) {
  const L = T[lang]
  const [pick, setPick] = useState(null) // выбранный способ входа: google | apple
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => { if (!mode) { setPick(null); setErr('') } }, [mode])

  const title = pick ? L.step2 : mode === 'checkout' ? L.checkout : mode === 'account' ? L.account : L.promo
  const text = mode === 'checkout' ? L.checkoutText : mode === 'account' ? L.accountText : L.promoText

  const submit = e => {
    e.preventDefault()
    if (name.trim().length < 2) return setErr('badName')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErr('badEmail')
    onLogin(pick, { name: name.trim(), email: email.trim() })
  }

  return (
    <AnimatePresence>
      {mode && (
        <motion.div className="lg-bg" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="lg" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}
            initial={{ y: 40, scale: 0.95, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
            <button className="lg-x" onClick={onClose} aria-label="close"><X size={22} /></button>
            <div className="lg-photo">
              <img src="/photos/promo-box.jpg" alt="" />
              <img className="lg-logo" src="/favicon.svg" alt="SAKU BEAUTY" />
            </div>
            <div className="lg-body">
              <h3>{title}</h3>
              {!pick ? (
                <>
                  <p>{text}</p>
                  <ul className="lg-list">
                    <li><Gift size={18} /> {L.b1}</li>
                    <li><Truck size={18} /> {L.b2}</li>
                    <li><Package size={18} /> {L.b3}</li>
                  </ul>
                  <button className="lg-btn google" onClick={() => setPick('google')}><span className="g-mark">G</span> {L.google}</button>
                  <button className="lg-btn apple" onClick={() => setPick('apple')}><Apple size={19} /> {L.apple}</button>
                  {mode === 'promo' && <button className="lg-later" onClick={onClose}>{L.later}</button>}
                </>
              ) : (
                <form className="lg-form" onSubmit={submit} noValidate>
                  <p className="lg-via">{L.via} {pick === 'google' ? <><span className="g-mark sm">G</span> Google</> : <><Apple size={16} /> Apple</>}</p>
                  <p>{L.step2Text}</p>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder={L.name} aria-label={L.name} autoComplete="given-name" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={L.email} aria-label={L.email} autoComplete="email" />
                  {err && <small className="err">{L[err]}</small>}
                  <button className="lg-btn main">{L.go}</button>
                  <button type="button" className="lg-later" onClick={() => { setPick(null); setErr('') }}><ArrowLeft size={14} /> {L.back}</button>
                </form>
              )}
              <small>{L.demo}</small>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
