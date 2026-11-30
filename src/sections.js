// Данные для блоков «Акции», «Хиты», «Новинки», «Почему мы», «Отзывы»

// Большая рекламная карусель. img — фото справа (лучше горизонтальное), cat — какую категорию открыть по кнопке
export const promoSlides = [
  {
    img: '/photos/promo-perfume.webp', cat: 'perfume', big: '−10%', style: 'drift', timer: true,
    hint: { ru: 'Твой аромат уже ждёт тебя', kg: 'Сенин жытың сени күтүп турат', en: 'Your scent is waiting for you' },
    tag: { ru: 'Скидка недели', kg: 'Жуманын арзандатуусу', en: 'Deal of the week' },
    title: { ru: 'на аромат Petal Mist', kg: 'Petal Mist жытына', en: 'on Petal Mist' },
    text: { ru: 'Лёгкий шлейф роз. Только до воскресенья.', kg: 'Роза жыты. Жекшембиге чейин гана.', en: 'A soft trail of roses. Until Sunday only.' },
    btn: { ru: 'Выбрать аромат', kg: 'Жыт тандоо', en: 'Choose a scent' }
  },
  {
    img: '/photos/promo-makeup.jpg', pos: 'center 30%', cat: 'makeup', big: 'NEW', style: 'magazine',
    tag: { ru: 'Новая коллекция', kg: 'Жаңы коллекция', en: 'New collection' },
    title: { ru: 'Макияж в тёплых оттенках', kg: 'Жылуу түстөрдөгү макияж', en: 'Makeup in warm shades' },
    text: { ru: 'Румяна, помады и тушь нового сезона уже в каталоге.', kg: 'Жаңы сезондун румяналары, помадалары жана туштары каталогдо.', en: 'This season’s blush, lipsticks and mascara are in the catalogue.' },
    btn: { ru: 'Смотреть новинки', kg: 'Жаңыларды көрүү', en: 'See what’s new' }
  },
  {
    img: '/photos/promo-gift.jpg', cat: 'all', big: 'GIFT', style: 'light',
    script: { ru: 'Для неё', kg: 'Ал үчүн', en: 'For her' },
    tag: { ru: 'Подарок', kg: 'Белек', en: 'Gift' },
    title: { ru: 'Подарочная упаковка бесплатно', kg: 'Белек таңгагы акысыз', en: 'Free gift wrapping' },
    text: { ru: 'Красиво упакуем любой заказ от 2 000 сом и добавим открытку.', kg: '2 000 сомдон ашкан ар бир буйрутманы кооз таңгактап, открытка кошобуз.', en: 'We wrap any order over 2,000 KGS and add a greeting card.' },
    btn: { ru: 'Выбрать подарок', kg: 'Белек тандоо', en: 'Choose a gift' }
  },
  {
    img: '/photos/promo-box.jpg', cat: 'skincare', big: '0 сом', style: 'drift',
    bigI18n: { kg: '0 сом', en: '0 KGS' },
    tag: { ru: 'Доставка', kg: 'Жеткирүү', en: 'Delivery' },
    title: { ru: 'Бесплатная доставка', kg: 'Акысыз жеткирүү', en: 'Free delivery' },
    text: { ru: 'По всему Кыргызстану при заказе от 1 000 сом. По Бишкеку — за 1 день.', kg: '1 000 сомдон ашкан буйрутмага бүт Кыргызстан боюнча. Бишкек боюнча — 1 күндө.', en: 'Across Kyrgyzstan on orders over 1,000 KGS. Bishkek in 1 day.' },
    btn: { ru: 'За покупками', kg: 'Сатып алууга', en: 'Start shopping' }
  }
]

export const bestIds = [1, 8, 4, 2]      // хиты продаж
export const newIds = [9, 7, 10, 5]      // новинки

// Почему выбирают нас (иконки задаются в Sections.jsx)
export const why = [
  {
    icon: 'leaf',
    title: { ru: 'Чистый состав', kg: 'Таза курам', en: 'Clean formulas' },
    text: {
      ru: 'Без парабенов и сульфатов. Только бережные ингредиенты, которые любит кожа.',
      kg: 'Парабен жана сульфат жок. Тери жакшы көргөн аяр ингредиенттер гана.',
      en: 'No parabens or sulfates. Only gentle ingredients your skin loves.'
    }
  },
  {
    icon: 'shield',
    title: { ru: 'Проверено дерматологами', kg: 'Дерматологдор текшерген', en: 'Dermatologist tested' },
    text: {
      ru: 'Каждый продукт проходит тесты на безопасность и подходит для чувствительной кожи.',
      kg: 'Ар бир продукт коопсуздук тестинен өтөт жана сезгич териге ылайыктуу.',
      en: 'Every product is safety tested and suitable for sensitive skin.'
    }
  },
  {
    icon: 'truck',
    title: { ru: 'Быстрая доставка', kg: 'Тез жеткирүү', en: 'Fast delivery' },
    text: {
      ru: 'По Бишкеку за 1 день, по Кыргызстану за 2–4 дня. Бесплатно от 1 000 сом.',
      kg: 'Бишкек боюнча 1 күндө, Кыргызстан боюнча 2–4 күндө. 1 000 сомдон акысыз.',
      en: 'Bishkek in 1 day, across Kyrgyzstan in 2–4 days. Free from 1,000 KGS.'
    }
  },
  {
    icon: 'gift',
    title: { ru: 'Подарочная упаковка', kg: 'Белек таңгагы', en: 'Gift wrapping' },
    text: {
      ru: 'Красиво упакуем любой заказ и добавим открытку с вашими пожеланиями.',
      kg: 'Каалаган буйрутманы кооз таңгактап, каалоолоруңуз жазылган открытка кошобуз.',
      en: 'We beautifully wrap any order and add a card with your message.'
    }
  }
]

