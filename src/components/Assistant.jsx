import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, Minus, Send, ShoppingBag } from 'lucide-react'
import { products, dict, contact } from '../data.js'
import { details } from '../details.js'

// Помощник SAKU BEAUTY.
// Это НЕ настоящая нейросеть: он ищет в вопросе ключевые слова
// и отвечает по данным с сайта (товары, состав, доставка, оплата).
// Настоящему ИИ нужен сервер и секретный ключ API — в сайт без сервера его класть нельзя.

const FREE_FROM = 8000
const SHIP = 300

// Ключевые слова на трёх языках (ищем начало слова)
const KEYS = {
  who: ['кто ты', 'ты кто', 'как тебя зовут', 'тебя зовут', 'ты бот', 'ты робот', 'ты ии', 'искусствен', 'нейросет', 'сен ким', 'атың', 'who are you', 'your name', 'are you a bot', 'are you ai', 'are you real'],
  cost: ['сколько выйдет', 'сколько будет', 'итого', 'моя корзина', 'в корзине', 'сумма заказа', 'посчитай', 'канча болот', 'себетимде', 'how much will', 'my cart', 'total'],
  hello: ['привет', 'здравств', 'салам', 'саламат', 'hello', 'hi ', 'hey'],
  delivery: ['доставк', 'достав', 'курьер', 'самовывоз', 'жеткир', 'deliver', 'shipping', 'ship'],
  pay: ['оплат', 'плат', 'карт', 'банк', 'mbank', 'o!bank', 'simbank', 'төлө', 'pay', 'card', 'bank'],
  about: ['о вас', 'кто вы', 'компан', 'бренд', 'о компании', 'когда', 'сиз ким', 'биз', 'about', 'who are', 'brand', 'company'],
  sale: ['скидк', 'акци', 'промокод', 'купон', 'арзанд', 'sale', 'discount', 'coupon', 'promo'],
  order: ['заказ', 'статус', 'буйрутма', 'order', 'status'],
  ret: ['возврат', 'вернуть', 'кайтар', 'return', 'refund'],
  dry: ['сух', 'кургак', 'dry'],
  oily: ['жирн', 'майлуу', 'oily'],
  perfume: ['дух', 'парфюм', 'аромат', 'атыр', 'жыт', 'perfume', 'parfum', 'scent', 'fragrance'],
  makeup: ['макияж', 'помад', 'туш', 'палетк', 'хайлайт', 'makeup', 'lipstick', 'mascara', 'palette'],
  body: ['тело', 'тела', 'ванн', 'дене', 'body', 'bath'],
  skincare: ['кож', 'лиц', 'крем', 'сыворот', 'тери', 'skin', 'face', 'cream', 'serum'],
  thanks: ['спасибо', 'рахмат', 'thank'],
  origin: ['стран', 'откуда', 'производ', 'привез', 'өлкө', 'кайдан', 'country', 'made in', 'where from', 'origin'],
  howUse: ['как польз', 'как приме', 'как нанос', 'как использ', 'применять', 'колдон', 'how to use', 'how do i use', 'apply'],
  ingr: ['состав', 'из чего', 'ингредиент', 'курам', 'ingredient', 'made of', 'contain'],
}
// Простые слова → конкретный товар (id из data.js)
const ALIAS = {
  1: ['сыворот', 'serum'],
  2: ['ночной крем', 'night cream', 'түнкү крем'],
  3: ['молочко', 'cleansing', 'тазалоо'],
  4: ['помад', 'lipstick', 'эрин'],
  5: ['палетк', 'тени', 'румян', 'palette', 'blush'],
  6: ['туш', 'mascara'],
  7: ['хайлайт', 'highlighter'],
  10: ['мист', 'спрей', 'mist'],
  11: ['баттер', 'масло для тела', 'butter'],
  12: ['масло для ванн', 'bath oil'],
}
const has = (text, k) => KEYS[k].some(w => text.includes(w))

// Тексты ответов
const A = {
  ru: {
    who: 'Я Лина 👩‍💼 — виртуальная помощница поддержки SAKU BEAUTY (демо-версия). Знаю все наши товары, состав, цены и скидки, помогу с доставкой, оплатой и заказами и посчитаю сумму вашей корзины.',
    intro: { hi: 'Здравствуйте{name}! 👋 Я Лина, виртуальная помощница поддержки SAKU BEAUTY.', none: 'За последний месяц вы у нас ничего не заказывали — давайте я помогу подобрать что-нибудь красивое? 🌸', last: 'Ваш последний заказ {no} от {date} на {sum} — оплачен ✓. Если есть вопрос по нему, напишите.', ask: 'Могу рассказать о составе и применении, о доставке и оплате или посчитать вашу корзину. Чем помочь?' },
    cartEmpty: 'Ваша корзина пока пуста. Давайте я подберу что-нибудь? Например, напишите «что для сухой кожи» 🌸',
    cartSum: 'В вашей корзине {n} шт. на {sum}. Доставка: {ship}. Итого примерно: {total}. С промокодом SAKU10 будет ещё на 10% дешевле 🎁',
    free: 'бесплатно',
    price: 'Цена',
    delivery: `Доставка курьером по Бишкеку — ${SHIP} сом. От ${FREE_FROM.toLocaleString('ru-RU')} сом доставка бесплатная. Самовывоз — всегда бесплатно 🚚`,
    pay: 'Можно оплатить через MBank, O!Bank, Simbank или банковской картой. Это демо-оплата: настоящие деньги не списываются 💳',
    sale: 'Сейчас действует промокод SAKU10 — скидка 10%. Введите его в корзине в поле «Промокод» 🎁',
    order: 'Все ваши заказы есть в корзине → кнопка «Мои заказы». Там видно номер заказа, дату и сумму 📦',
    ret: 'Неоткрытый товар можно вернуть в течение 14 дней. Напишите нам: {email}',
    hello: 'Здравствуйте! Чем могу помочь? 🌸',
    thanks: 'Пожалуйста! Обращайтесь в любое время 🌸',
    dry: 'Для сухой кожи советую эти средства — они хорошо увлажняют:',
    oily: 'Для жирной кожи подойдут лёгкие текстуры:',
    cat: 'Вот что у нас есть в этой категории:',
    ing: 'Состав',
    vol: 'Объём',
    use: 'Как применять',
    add: 'В корзину',
    origin: 'SAKU BEAUTY — интернет-магазин косметики из Бишкека. Страна производства указана на упаковке каждого товара. Если нужно точно, напишите нам: {email}, ответим в течение дня 🌸',
    unknown: 'Я пока учусь и не нашла ответ 🙂 Спросите о товарах, доставке, оплате или промокоде. А ещё можно написать нам: {email}. Вот наши хиты:',
  },
  kg: {
    who: 'Мен Лина 👩‍💼 — SAKU BEAUTY колдоо кызматынын виртуалдык жардамчысымын (демо-версия). Бардык товарларды, курамын, баасын билем, жеткирүү, төлөм жана буйрутмалар боюнча жардам берем.',
    intro: { hi: 'Саламатсызбы{name}! 👋 Мен Лина, SAKU BEAUTY колдоо кызматынын виртуалдык жардамчысымын.', none: 'Акыркы айда сиз бизден эч нерсе буйрутма кылган жоксуз — кооз бир нерсе тандап берейинби? 🌸', last: 'Акыркы буйрутмаңыз {no}, {date}, {sum} — төлөнгөн ✓. Ал боюнча суроо болсо, жазыңыз.', ask: 'Курамы, колдонулушу, жеткирүү, төлөм тууралуу айтып же себетиңизди эсептеп берем. Эмне жардам керек?' },
    cartEmpty: 'Себетиңиз азырынча бош. Бир нерсе тандап берейинби? Мисалы, «кургак тери үчүн эмне» деп жазыңыз 🌸',
    cartSum: 'Себетиңизде {n} даана, {sum}. Жеткирүү: {ship}. Жалпы болжол менен: {total}. SAKU10 промокоду менен дагы 10% арзан 🎁',
    free: 'акысыз',
    price: 'Баасы',
    delivery: `Бишкек боюнча курьер менен жеткирүү — ${SHIP} сом. ${FREE_FROM.toLocaleString('ru-RU')} сомдон баштап акысыз. Өзү алып кетүү — дайыма акысыз 🚚`,
    pay: 'MBank, O!Bank, Simbank же банк картасы менен төлөсө болот. Бул демо-төлөм: чыныгы акча алынбайт 💳',
    sale: 'Азыр SAKU10 промокоду иштейт — 10% арзандатуу. Аны себеттеги «Промокод» талаасына жазыңыз 🎁',
    order: 'Бардык буйрутмаларыңыз себетте → «Менин буйрутмаларым» баскычы 📦',
    ret: 'Ачылбаган товарды 14 күндүн ичинде кайтарса болот. Бизге жазыңыз: {email}',
    hello: 'Саламатсызбы! Кантип жардам берейин? 🌸',
    thanks: 'Эч нерсе эмес! Каалаган убакта кайрылыңыз 🌸',
    dry: 'Кургак тери үчүн бул каражаттарды сунуштайм:',
    oily: 'Майлуу тери үчүн жеңил текстуралар ылайыктуу:',
    cat: 'Бул категорияда бизде бар:',
    ing: 'Курамы',
    vol: 'Көлөмү',
    use: 'Кантип колдонуу',
    add: 'Себетке',
    origin: 'SAKU BEAUTY — Бишкектеги косметика интернет-дүкөнү. Өндүрүлгөн өлкөсү ар бир товардын таңгагында жазылган. Так билүү үчүн бизге жазыңыз: {email} 🌸',
    unknown: 'Мен азыр үйрөнүп жатам жана жооп таппадым 🙂 Товарлар, жеткирүү, төлөм же промокод тууралуу сураңыз. Бизге жазсаңыз да болот: {email}. Биздин хиттер:',
  },
  en: {
    who: "I'm Lina 👩‍💼 — SAKU BEAUTY's virtual support assistant (demo version). I know all our products, ingredients, prices and discounts, and I can help with delivery, payment and your orders.",
    intro: { hi: "Hello{name}! 👋 I'm Lina, SAKU BEAUTY's virtual support assistant.", none: "You haven't ordered anything from us in the last month — shall I help you pick something lovely? 🌸", last: 'Your last order {no} from {date} for {sum} is paid ✓. Ask me if you have any questions about it.', ask: 'I can tell you about ingredients and use, delivery and payment, or total up your cart. How can I help?' },
    cartEmpty: 'Your cart is empty for now. Shall I pick something for you? Try “what for dry skin” 🌸',
    cartSum: 'Your cart has {n} item(s) for {sum}. Delivery: {ship}. Estimated total: {total}. Code SAKU10 takes off another 10% 🎁',
    free: 'free',
    price: 'Price',
    delivery: `Courier delivery in Bishkek is ${SHIP} KGS. Orders from ${FREE_FROM.toLocaleString('ru-RU')} KGS ship free. Pickup is always free 🚚`,
    pay: 'You can pay with MBank, O!Bank, Simbank or a bank card. This is a demo payment: no real money is charged 💳',
    sale: 'Use promo code SAKU10 for 10% off. Enter it in the cart under “Promo code” 🎁',
    order: 'All your orders are in the cart → “My orders”. You can see the order number, date and total there 📦',
    ret: 'Unopened products can be returned within 14 days. Write to us: {email}',
    hello: 'Hi! How can I help? 🌸',
    thanks: "You're welcome! Ask me anytime 🌸",
    dry: 'For dry skin I recommend these — they hydrate well:',
    oily: 'For oily skin, light textures work best:',
    cat: "Here's what we have in this category:",
    ing: 'Ingredients',
    vol: 'Size',
    use: 'How to use',
    add: 'Add to cart',
    origin: 'SAKU BEAUTY is an online beauty store from Bishkek. The country of origin is printed on each package. For exact details, email us: {email} 🌸',
    unknown: "I'm still learning and couldn't find an answer 🙂 Ask about products, delivery, payment or promo codes. You can also email us: {email}. Here are our bestsellers:",
  },
}

const cur = (n, lang) => n.toLocaleString('ru-RU') + ' ' + dict[lang].cur

// Находит ответ на вопрос: текст + (иногда) карточки товаров
function answer(question, lang, cart = { n: 0, sum: 0 }) {
  const q = ' ' + question.toLowerCase() + ' '
  const a = A[lang]
  // 1) вопрос про конкретный товар? ищем по названию или по слову («помада», «тушь»…)
  const alias = Object.entries(ALIAS).find(([, words]) => words.some(w => q.includes(w)))
  const found = products.find(p => q.includes(p.name.toLowerCase()) ||
    p.name.toLowerCase().split(' ').filter(w => w.length >= 5).some(w => q.includes(w))) ||
    (alias && products.find(p => p.id === Number(alias[0])))
  if (found) {
    const d = details[found.id]
    const head = found.name + ' — ' + found.d[lang] + '.\n' + a.price + ': ' + cur(found.price, lang)
    // что именно спросили: страна? состав? как пользоваться? — отвечаем на это
    if (d && has(q, 'ingr')) return { text: head + `\n${a.ing}: ${d.ing[lang]}.`, items: [found] }
    if (d && has(q, 'howUse')) return { text: head + `\n${a.use}: ${d.use[lang]}`, items: [found] }
    if (has(q, 'origin')) return { text: head + '\n' + a.origin, items: [found] }
    let text = head
    if (d) text += `\n${d.long[lang]}\n${a.ing}: ${d.ing[lang]}.\n${a.vol}: ${d.vol}.\n${a.use}: ${d.use[lang]}`
    return { text, items: [found] }
  }
  if (has(q, 'origin')) return { text: a.origin }
  if (has(q, 'who')) return { text: a.who }
  if (has(q, 'cost')) {
    if (!cart.n) return { text: a.cartEmpty }
    const ship = cart.sum >= FREE_FROM ? 0 : SHIP
    return { text: a.cartSum.replace('{n}', cart.n).replace('{sum}', cur(cart.sum, lang)).replace('{ship}', ship ? cur(ship, lang) : a.free).replace('{total}', cur(cart.sum + ship, lang)) }
  }
  if (has(q, 'thanks')) return { text: a.thanks }
  if (has(q, 'delivery')) return { text: a.delivery }
  if (has(q, 'pay')) return { text: a.pay }
  if (has(q, 'sale')) return { text: a.sale }
  if (has(q, 'ret')) return { text: a.ret }
  if (has(q, 'order')) return { text: a.order }
  if (has(q, 'about')) return { text: dict[lang].storyText }
  if (has(q, 'dry')) return { text: a.dry, items: products.filter(p => [1, 2, 11].includes(p.id)) }
  if (has(q, 'oily')) return { text: a.oily, items: products.filter(p => [1, 3].includes(p.id)) }
  for (const c of ['perfume', 'makeup', 'body', 'skincare']) {
    if (has(q, c)) return { text: a.cat, items: products.filter(p => p.cat === c) }
  }
  if (has(q, 'hello')) return { text: a.hello }
  return { text: a.unknown, items: [...products].sort((x, y) => y.rating - x.rating).slice(0, 2) }
}

const QUICK = {
  ru: ['Доставка', 'Оплата', 'Что для сухой кожи?', 'Промокод', 'О компании'],
  kg: ['Жеткирүү', 'Төлөм', 'Кургак тери үчүн эмне?', 'Промокод', 'Биз тууралуу'],
  en: ['Delivery', 'Payment', 'What for dry skin?', 'Promo code', 'About you'],
}

// Личное приветствие: по имени и по заказам за последний месяц
function greeting(lang, user) {
  const I = A[lang].intro
  const name = user?.name ? ', ' + user.name.split(' ')[0] : ''
  let orders = []
  try { orders = JSON.parse(localStorage.getItem('saku-orders-kgs') || '[]') } catch { /* ignore */ }
  const monthAgo = Date.now() - 30 * 864e5
  const recent = orders.filter(o => !o.ts || o.ts > monthAgo)
  const last = recent[0]
  const mid = last ? I.last.replace('{no}', last.no).replace('{date}', last.date.split(',')[0]).replace('{sum}', cur(last.total, lang)) : I.none
  return I.hi.replace('{name}', name) + '\n' + mid + '\n' + I.ask
}

export default function Assistant({ lang, t, money, onOpen, onAdd, cart, user }) {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef(null)
  const body = useRef(null)

  // новые сообщения — прокручиваем только окно чата (не всю страницу)
  useEffect(() => { const b = body.current; if (b) b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }) }, [msgs, typing, open])

  // чат — отдельная страница на весь экран: сайт под ней не прокручивается
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])

  // клиент закончил разговор и листает товары → окно чата само красиво сворачивается в кнопку
  useEffect(() => {
    if (!open) return
    const start = window.scrollY
    const onScroll = () => { if (Math.abs(window.scrollY - start) > 160) setOpen(false) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [open])

  const ask = q => {
    const v = q.trim()
    if (!v || typing) return
    setMsgs(m => [...m, { from: 'me', text: v }])
    setText('')
    setTyping(true)
    // маленькая пауза, как будто помощник «думает»
    setTimeout(() => { setMsgs(m => [...m, { from: 'bot', ...answer(v, lang, cart) }]); setTyping(false) }, 700)
  }

  // открыли чат впервые — ИИ сам здоровается и предлагает помощь
  useEffect(() => {
    if (!open || msgs.length) return
    setTyping(true)
    const id = setTimeout(() => { setMsgs([{ from: 'bot', text: greeting(lang, user) }]); setTyping(false) }, 900)
    return () => clearTimeout(id)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button className="ask-btn" onClick={() => setOpen(true)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            <MessageCircle size={20} /> <span>{t('askTitle')}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section className="ask" role="dialog" aria-label={t('askTitle')} style={{ transformOrigin: 'bottom right' }}
            initial={{ opacity: 0, scale: 0.4, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.2, y: 60, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
            <header className="ask-head">
              <div className="ask-name"><span className="ask-ava">Л</span><span><b>{lang === 'en' ? 'Lina' : 'Лина'}</b><small><i className="ask-dot" /> {lang === 'en' ? 'SAKU BEAUTY support · online' : lang === 'kg' ? 'SAKU BEAUTY колдоо · онлайн' : 'Поддержка SAKU BEAUTY · онлайн'}</small></span></div>
              <button className="ask-min" onClick={() => setOpen(false)} aria-label={t('close')}><Minus size={20} /></button>
            </header>

            <div className="ask-body" ref={body}>

              {msgs.map((m, i) => (
                <div key={i} className={'msg ' + m.from}>
                  <p>{m.text.split('{email}').join(contact.email)}</p>
                  {m.items && (
                    <div className="msg-items">
                      {m.items.map(p => (
                        <div className="msg-card" key={p.id}>
                          <button className="msg-open" onClick={() => { setOpen(false); onOpen(p) }}><img src={p.img} alt="" /><span><b>{p.name}</b>{money(p.price)}</span></button>
                          <button className="msg-add" onClick={() => { setOpen(false); onAdd(p.id) }} aria-label={A[lang].add + ': ' + p.name}><ShoppingBag size={16} /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {typing && <div className="msg bot typing"><span /><span /><span /></div>}
              <div ref={end} />
            </div>

            <small className="ask-note">{t('askNote')}</small>
            <div className="ask-quick">
              {QUICK[lang].map(q => <button key={q} onClick={() => ask(q)}>{q}</button>)}
            </div>
            <form className="ask-form" onSubmit={e => { e.preventDefault(); ask(text) }}>
              <input value={text} onChange={e => setText(e.target.value)} placeholder={t('askPh')} aria-label={t('askPh')} />
              <button aria-label={t('askSend')} disabled={!text.trim()}><Send size={18} /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
