// Запасной «мозг» Лины: ответы по ключевым словам из данных сайта. Основной — нейросеть (api/lina.js).
// Отсюда отвечаем, когда нейросеть недоступна, и всегда — на вопросы о корзине и заказе (их в нейросеть не отправляем). Цены, скидки и наличие — живые, те же, что на карточках.
import { PRODUCTS, byId, fmt, saleOn, saleLeft, activePromos } from './store.js'

const FREE_FROM = 1000, SHIP = 300
export const PHONE = '+996 708 072 558', WA = 'https://wa.me/996708072558'

// Ключевые слова на трёх языках (начало слова)
const KEYS = {
  who: ['кто ты', 'ты кто', 'как тебя зовут', 'ты бот', 'ты робот', 'ты ии', 'искусствен', 'нейросет', 'сен ким', 'атың ким', 'who are you', 'your name', 'are you a bot', 'are you ai', 'are you real'],
  cost: ['сколько выйдет', 'сколько будет', 'итого', 'моя корзин', 'в корзине', 'сумма заказа', 'посчитай', 'канча болот', 'себетим', 'how much will', 'my cart', 'total'],
  hello: ['привет', 'здравств', 'салам', 'саламат', 'hello', 'hi ', 'hey', 'добрый'],
  order: ['мой заказ', 'мои заказ', 'где заказ', 'статус', 'буйрутма', 'заказым', 'my order', 'status'],
  ret: ['возврат', 'вернуть', 'обмен', 'кайтар', 'return', 'refund'],
  delivery: ['доставк', 'достав', 'курьер', 'привез', 'жеткир', 'deliver', 'shipping'],
  pay: ['оплат', 'плати', 'банк', 'картой', 'наличн', 'mbank', 'optima', 'элкарт', 'төлө', 'накталай', ' pay', 'payment', 'cash'],
  sale: ['скидк', 'акци', 'промокод', 'купон', 'арзанд', 'sale', 'discount', 'coupon', 'promo'],
  human: ['оператор', 'человек', 'позвон', 'телефон', 'связаться', 'контакт', 'whatsapp', 'ватсап', 'байланыш', 'operator', 'human', 'phone', 'contact'],
  origin: ['страна', 'откуда', 'производ', 'өлкө', 'кайдан', 'country', 'made in', 'origin'],
  howUse: ['как польз', 'как приме', 'как нанос', 'как использ', 'применя', 'колдон', 'how to use', 'how do i use', 'apply'],
  ingr: ['состав', 'из чего', 'ингредиент', 'курам', 'ingredient', 'made of', 'contain'],
  dry: ['сух', 'кургак', 'dry'],
  oily: ['жирн', 'майлуу', 'oily'],
  about: ['о вас', 'кто вы', 'о компан', 'о магазин', 'сиз ким', 'биз туурал', 'about you', 'about the', 'company'],
  thanks: ['спасибо', 'рахмат', 'thank'],
  perfume: ['дух', 'парфюм', 'аромат', 'атыр', 'жыт', 'perfume', 'scent', 'fragrance'],
  makeup: ['макияж', 'makeup', 'косметик'],
  body: ['тело', 'тела', 'ванн', 'дене', 'body', 'bath'],
  skincare: ['кож', 'лиц', 'крем', 'тери', 'skin', 'face', 'cream'],
}
const has = (q, k) => KEYS[k].some(w => q.includes(w))

// Простые слова → товар; сначала проверяем самые длинные, чтобы «масло для губ» не попало в «масло»
const ALIAS = [['ночной крем', 2], ['night cream', 2], ['түнкү крем', 2], ['молочко', 3], ['cleansing milk', 3], ['помад', 4], ['lipstick', 4], ['румян', 5], ['blush', 5],
  ['туш', 6], ['mascara', 6], ['хайлайт', 7], ['highlighter', 7], ['баттер', 11], ['butter', 11], ['масло для ванн', 12], ['bath oil', 12], ['тоник', 13], ['toner', 13], ['пенк', 14], ['foam', 14],
  ['витамин', 15], ['vitamin', 15], ['гиалурон', 16], ['крем для глаз', 17], ['вокруг глаз', 17], ['eye cream', 17], ['маск', 18], ['глин', 18], ['mask', 18], ['spf', 19], ['от солнца', 19], ['sunscreen', 19],
  ['тональн', 20], ['foundation', 20], ['консилер', 21], ['concealer', 21], ['масло для губ', 22], ['lip oil', 22], ['карандаш', 23], ['brow', 23], ['тени', 24], ['eyeshadow', 24], ['пудр', 25], ['powder', 25],
  ['скраб', 33], ['scrub', 33], ['гель для душа', 34], ['shower gel', 34], ['лосьон', 35], ['lotion', 35], ['крем для рук', 36], ['hand cream', 36], ['бальзам', 37], ['lip balm', 37], ['кокос', 38], ['coconut', 38],
  ['соль', 39], ['bath salt', 39], ['сыворот', 1], ['serum', 1]].sort((a, b) => b[0].length - a[0].length)
// слова из названий, которые есть у многих товаров, — по ним одного товара не узнать
const COMMON = ['cream', 'serum', 'parfum', 'lotion', 'powder', 'velvet', 'beauty', 'peony', 'vanilla', 'toilette']
function find(q) {
  const full = PRODUCTS.find(p => q.includes(p.name.toLowerCase()))
  if (full) return full
  // два слова из названия — точно этот товар; одно — только если оно редкое
  const best = PRODUCTS.map(p => { const w = p.name.toLowerCase().split(' ').filter(x => x.length >= 3 && x !== 'eau' && q.includes(x)); return [p, w.length + (w.some(x => x.length >= 5 && !COMMON.includes(x)) ? 0.5 : 0)] }).sort((a, b) => b[1] - a[1])[0]
  if (best[1] >= 2) return best[0]
  const al = ALIAS.find(([w]) => q.includes(w))
  if (al) return byId[al[1]]
  return best[1] >= 1.5 ? best[0] : null
}

export const A = {
  ru: {
    title: 'Есть вопрос?', name: 'Лина', sub: 'автопомощница, не человек', ai: 'ИИ-помощница, нейросеть Gemini', aiNote: 'Отвечает нейросеть и может ошибаться. Не пишите личные данные.', ph: 'Спросите о товаре, доставке, оплате', send: 'Отправить', close: 'Свернуть', add: 'В корзину', out: 'Нет в наличии',
    note: 'Отвечает автоматически по данным сайта.', wa: 'Написать человеку в WhatsApp',
    hi: n => `Здравствуйте${n}! Я Лина, автоматическая помощница SAKU BEAUTY.`, ask: 'Расскажу о составе и применении, скидках, доставке и оплате, посчитаю корзину.', last: (no, st) => `Ваш последний заказ ${no}: ${st}.`,
    steps: ['принят', 'собираем', 'в пути', 'доставлен'],
    who: 'Я Лина, автоматическая помощница магазина. Я не человек и не нейросеть: ищу ответ по ключевым словам в данных сайта.',
    empty: 'Ваша корзина пока пуста. Напишите, например: «Что для сухой кожи?»', cart: (n, s, d, t) => `В корзине ${n} шт. на ${s}. Доставка: ${d}. Итого: ${t}.`, free: 'бесплатно',
    price: 'Цена', was: 'было', ing: 'Состав', use: 'Как применять', vol: 'Объём',
    delivery: `Курьер по Бишкеку — ${SHIP} сом, при заказе от 1 000 сом бесплатно. По Бишкеку привозим на следующий день, по Кыргызстану — за 2–4 дня.`,
    pay: 'MBank, Optima Bank, Элкарт, Visa или Mastercard, наличные курьеру. Сейчас оплата на сайте демонстрационная: деньги не списываются.',
    sale: d => `Сейчас действуют скидки, до конца осталось ${d}`, nosale: 'Акции сейчас нет.', promo: p => `Есть промокод ${p.code}: минус ${p.off}%, введите его при оформлении.`, day: n => `${n} дн.`, hour: n => `${n} ч.`,
    order: 'Заказы и их статус: «Профиль» → «Мои заказы».', noorder: 'Заказов на этом устройстве пока нет. Когда оформите, они появятся в «Профиль» → «Мои заказы».',
    ret: 'Неоткрытый товар можно вернуть в течение 14 дней. Напишите нам в WhatsApp, подскажем как.', human: `Телефон, WhatsApp и Telegram: ${PHONE}, ежедневно с 9:00 до 21:00.`,
    origin: 'Страна производства указана на упаковке. Если важно знать заранее, напишите нам в WhatsApp.', about: 'SAKU BEAUTY — интернет-магазин косметики, парфюмерии и ухода из Бишкека. Доставляем по всему Кыргызстану.',
    hello: 'Здравствуйте! Чем помочь?', thanks: 'Пожалуйста! Обращайтесь.', dry: 'Для сухой кожи посмотрите эти средства:', oily: 'Для жирной кожи посмотрите эти средства:', cat: 'Вот что есть в этой категории:',
    unknown: 'Не нашла ответа. Спросите о товаре, доставке, оплате или скидках, а на сложный вопрос ответит человек в WhatsApp.', quick: ['Скидки', 'Доставка', 'Оплата', 'Что для сухой кожи?', 'Моя корзина'],
  },
  kg: {
    title: 'Суроо барбы?', name: 'Лина', sub: 'автоматтык жардамчы, адам эмес', ai: 'ЖИ-жардамчы, Gemini нейросети', aiNote: 'Нейросеть жооп берет, жаңылышы мүмкүн. Жеке маалымат жазбаңыз.', ph: 'Товар, жеткирүү, төлөм тууралуу сураңыз', send: 'Жөнөтүү', close: 'Жабуу', add: 'Себетке', out: 'Сатыкта жок',
    note: 'Сайттагы маалымат боюнча автоматтык жооп берет.', wa: 'WhatsApp аркылуу адамга жазуу',
    hi: n => `Саламатсызбы${n}! Мен Лина, SAKU BEAUTYнин автоматтык жардамчысымын.`, ask: 'Курамы, колдонулушу, арзандатуу, жеткирүү жана төлөм тууралуу айтам, себетиңизди эсептейм.', last: (no, st) => `Акыркы заказыңыз ${no}: ${st}.`,
    steps: ['кабыл алынды', 'чогултулууда', 'жолдо', 'жеткирилди'],
    who: 'Мен Лина, дүкөндүн автоматтык жардамчысымын. Мен адам да, нейросеть да эмесмин: жоопту сайттагы маалыматтан ачкыч сөздөр боюнча издейм.',
    empty: 'Себетиңиз азырынча бош. Мисалы: «Кургак тери үчүн эмне?» деп жазыңыз.', cart: (n, s, d, t) => `Себетте ${n} даана, ${s}. Жеткирүү: ${d}. Жалпы: ${t}.`, free: 'акысыз',
    price: 'Баасы', was: 'мурда', ing: 'Курамы', use: 'Кантип колдонуу', vol: 'Көлөмү',
    delivery: `Бишкек боюнча курьер — ${SHIP} сом, 1 000 сомдон баштап акысыз. Бишкекке эртеси күнү, Кыргызстан боюнча 2–4 күндө жеткиребиз.`,
    pay: 'MBank, Optima Bank, Элкарт, Visa же Mastercard, курьерге накталай. Азыр сайттагы төлөм демо: акча алынбайт.',
    sale: d => `Азыр арзандатуу бар, аягына ${d} калды.`, nosale: 'Азыр акция жок.', promo: p => `${p.code} промокоду иштейт: −${p.off}%, заказда жазыңыз.`, day: n => `${n} күн`, hour: n => `${n} саат`,
    order: 'Заказдар жана алардын абалы: «Профиль» → «Менин заказдарым».', noorder: 'Бул түзмөктө азырынча заказ жок. Заказ бергенден кийин «Профиль» → «Менин заказдарым» бөлүмүндө чыгат.',
    ret: 'Ачылбаган товарды 14 күндүн ичинде кайтарса болот. WhatsApp аркылуу жазыңыз, айтып беребиз.', human: `Телефон, WhatsApp жана Telegram: ${PHONE}, күн сайын 9:00–21:00.`,
    origin: 'Өндүрүлгөн өлкөсү таңгагында жазылган. Алдын ала билүү үчүн WhatsApp аркылуу жазыңыз.', about: 'SAKU BEAUTY — Бишкектеги косметика, атыр жана күтүм интернет-дүкөнү. Бүт Кыргызстан боюнча жеткиребиз.',
    hello: 'Саламатсызбы! Кантип жардам берейин?', thanks: 'Эч нерсе эмес! Кайрылып туруңуз.', dry: 'Кургак тери үчүн бул каражаттарды көрүңүз:', oily: 'Майлуу тери үчүн бул каражаттарды көрүңүз:', cat: 'Бул категорияда бар:',
    unknown: 'Жооп таппадым. Товар, жеткирүү, төлөм же арзандатуу тууралуу сураңыз, татаал суроого WhatsAppта адам жооп берет.', quick: ['Арзандатуу', 'Жеткирүү', 'Төлөм', 'Кургак тери үчүн эмне?', 'Себетим'],
  },
  en: {
    title: 'Have a question?', name: 'Lina', sub: 'automatic helper, not a person', ai: 'AI assistant, Gemini model', aiNote: 'Answers come from an AI and may be wrong. Don’t share personal data.', ph: 'Ask about a product, delivery, payment', send: 'Send', close: 'Minimise', add: 'Add to cart', out: 'Out of stock',
    note: 'Answers automatically from the site data.', wa: 'Message a person on WhatsApp',
    hi: n => `Hello${n}! I’m Lina, the automatic helper of SAKU BEAUTY.`, ask: 'I can tell you about ingredients and use, discounts, delivery and payment, or total up your cart.', last: (no, st) => `Your last order ${no}: ${st}.`,
    steps: ['accepted', 'being packed', 'on the way', 'delivered'],
    who: 'I’m Lina, the store’s automatic helper. I’m neither a person nor an AI model: I look up answers in the site data by keywords.',
    empty: 'Your cart is empty for now. Try “What for dry skin?”', cart: (n, s, d, t) => `Your cart has ${n} item(s) for ${s}. Delivery: ${d}. Total: ${t}.`, free: 'free',
    price: 'Price', was: 'was', ing: 'Ingredients', use: 'How to use', vol: 'Size',
    delivery: `Courier in Bishkek is ${SHIP} KGS, free from 1,000 KGS. Next day in Bishkek, 2–4 days across Kyrgyzstan.`,
    pay: 'MBank, Optima Bank, Elcart, Visa or Mastercard, or cash to the courier. Payment on the site is a demo for now: no money is charged.',
    sale: d => `There are discounts now, ${d} left.`, nosale: 'No sale right now.', promo: p => `Code ${p.code} gives ${p.off}% off at checkout.`, day: n => `${n} d`, hour: n => `${n} h`,
    order: 'Your orders and their status: “Profile” → “My orders”.', noorder: 'No orders on this device yet. Once you order, they appear in “Profile” → “My orders”.',
    ret: 'Unopened products can be returned within 14 days. Message us on WhatsApp and we will explain how.', human: `Phone, WhatsApp and Telegram: ${PHONE}, daily 9:00–21:00.`,
    origin: 'The country of origin is printed on the package. To know in advance, message us on WhatsApp.', about: 'SAKU BEAUTY is an online store of makeup, fragrance and care from Bishkek. We deliver across Kyrgyzstan.',
    hello: 'Hello! How can I help?', thanks: 'You’re welcome!', dry: 'For dry skin, have a look at these:', oily: 'For oily skin, have a look at these:', cat: 'Here is what we have in this category:',
    unknown: 'I couldn’t find an answer. Ask about a product, delivery, payment or discounts; a person on WhatsApp can help with harder questions.', quick: ['Discounts', 'Delivery', 'Payment', 'What for dry skin?', 'My cart'],
  },
}

export const greeting = (lang, user, order) => {
  const a = A[lang], n = user?.name ? ', ' + user.name.split(' ')[0] : ''
  return [a.hi(n), order ? a.last(order.no, a.steps[order.step || 0]) : '', a.ask].filter(Boolean).join('\n')
}

// Вопрос о своей корзине, заказе или «кто ты» без нейросети — отвечает только сайт
export const isPrivate = q => { const x = ' ' + q.toLowerCase() + ' '; return has(x, 'cost') || has(x, 'order') }

// Спрашивает нейросеть через нашу серверную функцию; null — не получилось, отвечаем по ключевым словам
export async function askAI(q, lang, history) {
  try {
    const r = await fetch('/api/lina', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, lang, history: history.map(m => ({ from: m.from, text: m.text.slice(0, 300) })) }), signal: AbortSignal.timeout(20000) })
    if (!r.ok) return null
    const a = await r.json()
    return a?.text ? { text: a.text, items: (a.items || []).map(i => byId[i]).filter(Boolean), ai: true } : null
  } catch { return null }
}
export const aiReady = () => fetch('/api/lina').then(r => r.json()).then(a => a.ai === true).catch(() => false)

// Находит ответ: text — текст, items — карточки товаров, wa — показать кнопку WhatsApp
export function answer(question, { lang, cart, order, cur }) {
  const q = ' ' + question.toLowerCase().replace(/ё/g, 'е') + ' ', a = A[lang], pr = activePromos()[0], plus = pr ? ' ' + a.promo(pr) : '', som = n => `${fmt(n)} ${cur}`
  if (has(q, 'who')) return { text: a.who }
  if (has(q, 'cost')) {
    if (!cart.n) return { text: a.empty }
    const ship = cart.sum >= FREE_FROM ? 0 : SHIP
    return { text: a.cart(cart.n, som(cart.sum), ship ? som(ship) : a.free, som(cart.sum + ship)) + plus }
  }
  const p = find(q)
  if (p) {
    const d = p.info, head = `${p.name} — ${p.d[lang]}.\n${a.price}: ${som(p.price)}${p.old ? ` (${a.was} ${som(p.old)})` : ''}${p.out ? ` · ${a.out}` : ''}`
    if (d && has(q, 'ingr')) return { text: `${head}\n${a.ing}: ${d.ing?.[lang]}`, items: [p] }
    if (d && has(q, 'howUse')) return { text: `${head}\n${a.use}: ${d.use[lang]}`, items: [p] }
    if (has(q, 'origin')) return { text: `${p.name}. ${a.origin}`, items: [p], wa: true }
    return { text: d ? `${head}\n${d.long[lang]}\n${a.vol}: ${d.vol}` : head, items: [p] }
  }
  if (has(q, 'thanks')) return { text: a.thanks }
  if (has(q, 'human')) return { text: a.human, wa: true }
  if (has(q, 'ret')) return { text: a.ret, wa: true }
  if (has(q, 'sale')) {
    if (!saleOn()) return { text: a.nosale + plus }
    const h = Math.floor(saleLeft() / 36e5)
    return { text: a.sale(h >= 24 ? a.day(Math.floor(h / 24)) : a.hour(Math.max(1, h))) + plus, items: PRODUCTS.filter(x => x.old).sort((x, y) => y.old / y.price - x.old / x.price).slice(0, 4) }
  }
  if (has(q, 'order')) return { text: order ? `${a.last(order.no, a.steps[order.step || 0])} ${a.order}` : a.noorder }
  if (has(q, 'delivery')) return { text: a.delivery }
  if (has(q, 'pay')) return { text: a.pay }
  if (has(q, 'origin')) return { text: a.origin, wa: true }
  if (has(q, 'about')) return { text: a.about }
  if (has(q, 'dry')) return { text: a.dry, items: [2, 16, 11].map(i => byId[i]) }
  if (has(q, 'oily')) return { text: a.oily, items: [3, 18].map(i => byId[i]) }
  for (const c of ['perfume', 'makeup', 'body', 'skincare']) if (has(q, c)) return { text: a.cat, items: PRODUCTS.filter(x => x.cat === c).sort((x, y) => y.rating - x.rating).slice(0, 4) }
  if (has(q, 'hello')) return { text: a.hello }
  return { text: a.unknown, wa: true }
}
