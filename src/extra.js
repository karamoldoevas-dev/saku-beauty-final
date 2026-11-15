// Дополнительные данные товаров для витрины в стиле маркетплейса:
// old — старая цена (если есть скидка), rev — число оценок, days — через сколько дней доставка.
// Скидка −20% на парфюмерию совпадает с баннером в карусели акций.
export const extra = {
  1: { old: 7490, rev: 656, days: 1 },
  2: { rev: 412, days: 2 },
  3: { rev: 238, days: 1, good: true },
  4: { rev: 905, days: 1, good: true },
  5: { rev: 187, days: 3 },
  6: { old: 3290, rev: 1204, days: 1 },
  7: { rev: 96, days: 3 },
  8: { old: 13100, rev: 341, days: 2 },
  9: { old: 14900, rev: 158, days: 2 },
  10: { old: 4990, rev: 77, days: 1 },
  11: { rev: 264, days: 2, good: true },
  12: { rev: 131, days: 3 },
}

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
    price: ['Цена', 'До 3 000 сом', '3 000 – 6 000 сом', 'От 6 000 сом'],
    days: ['Срок доставки', 'Завтра', 'До 2 дней'],
    bf: 'Чёрная пятница', good: 'Хорошая цена', strip: ['🖤 Чёрная пятница: −20% на парфюм', '🚚 Бесплатная доставка от 8 000 сом', '🎁 Промокод SAKU10 — ещё −10%', '🌸 Новинки макияжа уже в магазине'],
    home: 'Главная', catalog: 'Каталог', cart: 'Корзина', wish: 'Избранное', account: 'Профиль',
  },
  kg: {
    tomorrow: 'Эртең', after: 'Бүрсүгүнү', reviews: 'баа', city: 'Бишкек', sale: 'Арзандатуу',
    sort: ['Популярдуулук боюнча', 'Арзаны биринчи', 'Кымбаты биринчи', 'Рейтинг боюнча', 'Арзандатуу боюнча'],
    price: ['Баасы', '3 000 сомго чейин', '3 000 – 6 000 сом', '6 000 сомдон'],
    days: ['Жеткирүү мөөнөтү', 'Эртең', '2 күнгө чейин'],
    bf: 'Кара жума', good: 'Жакшы баа', strip: ['🖤 Кара жума: атырга −20%', '🚚 8 000 сомдон акысыз жеткирүү', '🎁 SAKU10 промокоду — дагы −10%', '🌸 Макияждын жаңылыктары дүкөндө'],
    home: 'Башкы', catalog: 'Каталог', cart: 'Себет', wish: 'Тандалма', account: 'Профиль',
  },
  en: {
    tomorrow: 'Tomorrow', after: 'In 2 days', reviews: 'ratings', city: 'Bishkek', sale: 'Sale',
    sort: ['Most popular', 'Price: low to high', 'Price: high to low', 'Top rated', 'Biggest discount'],
    price: ['Price', 'Under 3,000', '3,000 – 6,000', 'Over 6,000'],
    days: ['Delivery time', 'Tomorrow', 'Within 2 days'],
    bf: 'Black Friday', good: 'Good price', strip: ['🖤 Black Friday: −20% on perfume', '🚚 Free delivery from 8,000 KGS', '🎁 Code SAKU10 — extra −10%', '🌸 New makeup is in the shop'],
    home: 'Home', catalog: 'Catalog', cart: 'Cart', wish: 'Wishlist', account: 'Profile',
  },
}
