import { extra2, fun2 } from './catalog2.js'
// Дополнительные данные товаров для витрины в стиле маркетплейса:
// old — старая цена (если есть скидка), rev — число оценок, days — через сколько дней доставка.
// Скидки сейчас: тушь −50%, сыворотка −20%, Petal Mist −10%.
export const extra = {
  1: { old: 1619, rev: 656, days: 1 },
  2: { rev: 412, days: 2 },
  3: { rev: 238, days: 1, good: true },
  4: { rev: 905, days: 1, good: true },
  5: { rev: 187, days: 3 },
  6: { old: 619, rev: 1204, days: 1 },
  7: { rev: 96, days: 3 },
  8: { rev: 341, days: 2 },
  9: { rev: 158, days: 2 },
  10: { old: 1099, rev: 77, days: 1 },
  11: { rev: 264, days: 2, good: true },
  12: { rev: 131, days: 3 },
}

// Забавные подписи на акционных карточках (крупно, чтобы клиент читал) — на 3 языках
export const fun = {
  1: { ru: 'Сияющая кожа со скидкой — не упусти', kg: 'Жаркыраган тери арзандатуу менен — үлгүрүп кал', en: 'Glowing skin on sale — don’t miss it' },
  6: { ru: 'Ресницы «вау» — дешевле, чем кажется', kg: '«Вау» кирпиктер — ойлогондон арзан', en: 'Wow lashes — cheaper than you think' },
  8: { ru: 'Успей, пока аромат не ушёл к другой', kg: 'Бул жыт башкага кете электе үлгүр', en: 'Grab it before this scent finds someone else' },
  9: { ru: 'Вечер, который запомнят, — со скидкой', kg: 'Эсте кала турган кеч — арзандатуу менен', en: 'An evening to remember — now on sale' },
  10: { ru: 'Лёгкий шлейф роз — теперь доступнее', kg: 'Роза жыты — эми арзаныраак', en: 'A soft trail of roses — now for less' },
}

// новые товары из catalog2.js (оценки, доставка, скидки и подписи)
Object.assign(extra, extra2)
Object.assign(fun, fun2)

// скидка в процентах: (старая − новая) / старая
export const off = p => (extra[p.id]?.old ? Math.round((1 - p.price / extra[p.id].old) * 100) : 0)

// «Завтра», «Послезавтра» или дата
export function when(days, lang) {
  if (days === 1) return W[lang].tomorrow
  if (days === 2) return W[lang].after
  const d = new Date(Date.now() + days * 864e5)
  return d.toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'kg' ? 'ky-KG' : 'ru-RU', { day: 'numeric', month: 'long' })
}

// подписи для фильтров и карточек
export const W = {
  ru: {
    tomorrow: 'Завтра', after: 'Послезавтра', reviews: 'оценок', city: 'Бишкек', sale: 'Распродажа',
    sort: ['По популярности', 'Сначала дешевле', 'Сначала дороже', 'По рейтингу', 'По скидке'],
    price: ['Цена', 'До 700 сом', '700 – 1 500 сом', 'От 1 500 сом'],
    days: ['Срок доставки', 'Завтра', 'До 2 дней'],
    bf: 'Чёрная пятница', good: 'Хорошая цена',
    home: 'Главная', catalog: 'Каталог', cart: 'Корзина', wish: 'Избранное', account: 'Профиль',
  },
  kg: {
    tomorrow: 'Эртең', after: 'Бүрсүгүнү', reviews: 'баа', city: 'Бишкек', sale: 'Арзандатуу',
    sort: ['Популярдуулук боюнча', 'Арзаны биринчи', 'Кымбаты биринчи', 'Рейтинг боюнча', 'Арзандатуу боюнча'],
    price: ['Баасы', '700 сомго чейин', '700 – 1 500 сом', '1 500 сомдон'],
    days: ['Жеткирүү мөөнөтү', 'Эртең', '2 күнгө чейин'],
    bf: 'Кара жума', good: 'Жакшы баа',
    home: 'Башкы', catalog: 'Каталог', cart: 'Себет', wish: 'Тандалма', account: 'Профиль',
  },
  en: {
    tomorrow: 'Tomorrow', after: 'In 2 days', reviews: 'ratings', city: 'Bishkek', sale: 'Sale',
    sort: ['Most popular', 'Price: low to high', 'Price: high to low', 'Top rated', 'Biggest discount'],
    price: ['Price', 'Under 700', '700 – 1,500', 'Over 1,500'],
    days: ['Delivery time', 'Tomorrow', 'Within 2 days'],
    bf: 'Black Friday', good: 'Good price',
    home: 'Home', catalog: 'Catalog', cart: 'Cart', wish: 'Wishlist', account: 'Profile',
  },
}
