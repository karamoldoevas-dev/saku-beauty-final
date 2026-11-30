// Тексты нового дизайна на трёх языках: русский, кыргызский, английский.
// Названия категорий и описания товаров берём из старого словаря (src/data.js), чтобы не дублировать.
import { dict } from '../data.js'
import { SHOP } from './i18n-shop.js'
import { MORE } from './i18n-more.js'
import { CART } from './i18n-cart.jsx'

export const L = {
  ru: {
    openMenu: 'Открыть меню', closeMenu: 'Закрыть меню', theme: 'День или ночь',
    home: 'Главная', catalog: 'Каталог', reviews: 'Отзывы', cart: 'Корзина', profile: 'Профиль', signIn: 'Войти',
    wish: 'Избранное', city: 'Бишкек', sale: 'Распродажа', saleW: 'Скидки', soldOut: 'Нет в наличии', fresh: 'Новинка', pOr: 'или', pMail: 'Войти по почте', fPay: 'Способы оплаты', rvWait: 'Ждём ваш отзыв', rvLeave: 'Оставить отзыв', saleUp: 'Скидки до −{p}%', all: 'Весь каталог', hits: 'Хиты продаж', quiz: 'Подобрать уход',
    delivery: 'Доставка и оплата', returns: 'Возврат и обмен', privacy: 'Конфиденциальность', about: 'О нас', contacts: 'Контакты', lang: 'Язык',
    look: 'Ищу', lookWords: ['сыворотку', 'помаду', 'аромат', 'крем для лица', 'масло для тела', 'хайлайтер'],
    search: 'Поиск товаров', go: 'Искать', often: 'Часто ищут', week: 'Хиты недели', found: 'Найдено', showAll: n => `Показать все ${n} в каталоге`,
    nothing: 'Ничего не нашлось. Попробуйте «крем» или «помада».', chips: ['сыворотка', 'помада', 'аромат', 'крем', 'для тела'],
    welcome: 'Добро пожаловать в', signInShort: 'войти', ask: 'Что ищем сегодня?', askName: n => `${n}, что ищем сегодня?`, aroma: 'Аромат',
    saleLeft: 'Скидки до −{p}% ещё', d: 'д',
    h1a: 'Красота в каждой', h1b: 'детали',
    heroText: 'SAKU BEAUTY — интернет-магазин косметики в Бишкеке, где каждое средство сначала пробуем сами. Уход, макияж и ароматы с честным составом, понятными ценами и бережной доставкой: по Бишкеку — на следующий день, по всему Кыргызстану — за 2–4 дня. Бесплатно от 1 000 сом.',
    seeAll: 'Смотреть коллекцию', pickCare: 'Подобрать уход за 30 сек',
    tProducts: 'проверенных средств', tRating: 'средняя оценка', tDay: '1 день', tDelivery: 'доставка по Бишкеку',
    hk: ['Выбор недели', 'Хит продаж', 'Любимый оттенок', 'Новинка ухода'], today: 'Сегодня', toCart: 'В корзину',
    hello: ['Доброй ночи', 'Доброе утро', 'Добрый день', 'Добрый вечер'],
  },
  kg: {
    openMenu: 'Менюну ачуу', closeMenu: 'Менюну жабуу', theme: 'Күндүз же түн',
    home: 'Башкы бет', catalog: 'Каталог', reviews: 'Пикирлер', cart: 'Себет', profile: 'Профиль', signIn: 'Кирүү',
    wish: 'Тандалмалар', city: 'Бишкек', sale: 'Арзандатуу', saleW: 'Арзандатуу', soldOut: 'Сатыкта жок', fresh: 'Жаңы', pOr: 'же', pMail: 'Почта менен кирүү', fPay: 'Төлөм ыкмалары', rvWait: 'Пикириңизди күтөбүз', rvLeave: 'Пикир калтыруу', saleUp: '−{p}% чейин', all: 'Бардык каталог', hits: 'Эң көп сатылгандар', quiz: 'Күтүм тандоо',
    delivery: 'Жеткирүү жана төлөм', returns: 'Кайтаруу жана алмаштыруу', privacy: 'Купуялык', about: 'Биз жөнүндө', contacts: 'Байланыш', lang: 'Тил',
    look: 'Издейм:', lookWords: ['сыворотка', 'помада', 'жыпар', 'бет үчүн крем', 'дене майы', 'хайлайтер'],
    search: 'Товар издөө', go: 'Издөө', often: 'Көп изделет', week: 'Аптанын хиттери', found: 'Табылды', showAll: n => `Каталогдо баарын көрүү (${n})`,
    nothing: 'Эч нерсе табылган жок. «крем» же «помада» деп жазып көрүңүз.', chips: ['сыворотка', 'помада', 'жыпар', 'крем', 'дене үчүн'],
    welcome: 'Кош келиңиз:', signInShort: 'кирүү', ask: 'Бүгүн эмне издейбиз?', askName: n => `${n}, бүгүн эмне издейбиз?`, aroma: 'Жыпар',
    saleLeft: 'Арзандатуулар −{p}% чейин, калды', d: 'к',
    h1a: 'Ар бир деталда', h1b: 'сулуулук',
    heroText: 'SAKU BEAUTY — Бишкектеги косметика дүкөнү: ар бир каражатты адегенде өзүбүз сынап көрөбүз. Таза курамы, түшүнүктүү баасы жана кылдат жеткирүүсү бар күтүм, макияж жана жыпарлар: Бишкекке — эртеси күнү, Кыргызстан боюнча — 2–4 күндө. 1 000 сомдон баштап акысыз.',
    seeAll: 'Коллекцияны көрүү', pickCare: '30 секундда күтүм тандоо',
    tProducts: 'текшерилген каражат', tRating: 'орточо баа', tDay: '1 күн', tDelivery: 'Бишкекке жеткирүү',
    hk: ['Аптанын тандоосу', 'Хит', 'Сүйүктүү түс', 'Жаңы күтүм'], today: 'Бүгүн', toCart: 'Себетке',
    hello: ['Кайырлуу түн', 'Кутман таң', 'Кутман күн', 'Кутман кеч'],
  },
  en: {
    openMenu: 'Open menu', closeMenu: 'Close menu', theme: 'Day or night',
    home: 'Home', catalog: 'Catalog', reviews: 'Reviews', cart: 'Cart', profile: 'Profile', signIn: 'Sign in',
    wish: 'Wishlist', city: 'Bishkek', sale: 'Sale', saleW: 'Sale', soldOut: 'Out of stock', fresh: 'New', pOr: 'or', pMail: 'Continue with email', fPay: 'Payment methods', rvWait: 'We’d love your review', rvLeave: 'Leave a review', saleUp: 'Sale up to −{p}%', all: 'All products', hits: 'Best sellers', quiz: 'Find my care',
    delivery: 'Delivery and payment', returns: 'Returns and exchange', privacy: 'Privacy', about: 'About us', contacts: 'Contacts', lang: 'Language',
    look: 'Looking for', lookWords: ['a serum', 'lipstick', 'a fragrance', 'face cream', 'body oil', 'highlighter'],
    search: 'Search products', go: 'Search', often: 'Popular searches', week: 'Best of the week', found: 'Found', showAll: n => `Show all ${n} in the catalog`,
    nothing: 'Nothing found. Try “cream” or “lipstick”.', chips: ['serum', 'lipstick', 'fragrance', 'cream', 'body'],
    welcome: 'Welcome to', signInShort: 'sign in', ask: 'What are we looking for today?', askName: n => `${n}, what are we looking for today?`, aroma: 'Fragrance',
    saleLeft: 'Sale up to −{p}%, ends in', d: 'd',
    h1a: 'Beauty in every', h1b: 'detail',
    heroText: 'SAKU BEAUTY is a Bishkek beauty store where we test every product ourselves first. Skincare, makeup and fragrances with honest ingredients, clear prices and careful delivery: next day in Bishkek, 2–4 days across Kyrgyzstan. Free from 1,000 KGS.',
    seeAll: 'Shop the collection', pickCare: 'Find my care in 30 sec',
    tProducts: 'tested products', tRating: 'average rating', tDay: '1 day', tDelivery: 'delivery in Bishkek',
    hk: ['Pick of the week', 'Best seller', 'Favourite shade', 'New in care'], today: 'Today', toCart: 'Add to cart',
    hello: ['Good night', 'Good morning', 'Good afternoon', 'Good evening'],
  },
}

// tr('ключ') — сначала новые тексты, потом старый словарь сайта (категории, валюта и т.д.)
export const makeT = lang => k => L[lang]?.[k] ?? SHOP[lang]?.[k] ?? MORE[lang]?.[k] ?? CART[lang]?.[k] ?? dict[lang]?.[k] ?? L.ru[k] ?? SHOP.ru[k] ?? MORE.ru[k] ?? CART.ru[k] ?? dict.ru[k] ?? k

// приветствие по времени суток: ночь (до 5), утро (до 12), день (до 17), вечер (до 23)
export const hello = lang => {
  const h = new Date().getHours()
  const i = h < 5 ? 0 : h < 12 ? 1 : h < 17 ? 2 : h < 23 ? 3 : 0
  return L[lang].hello[i]
}
