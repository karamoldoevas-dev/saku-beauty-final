// Отзывы для окна каждого товара (демо-данные учебного проекта).
// У каждого товара 3 отзыва: имя, город, оценка, дата и текст на 3 языках.
// Тексты зависят от категории, а {p} заменяется на название товара.

const people = [
  { ru: 'Айпери', kg: 'Айпери', en: 'Aiperi', city: { ru: 'Бишкек', kg: 'Бишкек', en: 'Bishkek' } },
  { ru: 'Нурай', kg: 'Нурай', en: 'Nurai', city: { ru: 'Ош', kg: 'Ош', en: 'Osh' } },
  { ru: 'Алина', kg: 'Алина', en: 'Alina', city: { ru: 'Бишкек', kg: 'Бишкек', en: 'Bishkek' } },
  { ru: 'Жибек', kg: 'Жибек', en: 'Jibek', city: { ru: 'Каракол', kg: 'Каракол', en: 'Karakol' } },
  { ru: 'Камила', kg: 'Камила', en: 'Kamila', city: { ru: 'Токмок', kg: 'Токмок', en: 'Tokmok' } },
  { ru: 'Бегимай', kg: 'Бегимай', en: 'Begimai', city: { ru: 'Талас', kg: 'Талас', en: 'Talas' } },
  { ru: 'Диана', kg: 'Диана', en: 'Diana', city: { ru: 'Бишкек', kg: 'Бишкек', en: 'Bishkek' } },
  { ru: 'Асель', kg: 'Асель', en: 'Assel', city: { ru: 'Нарын', kg: 'Нарын', en: 'Naryn' } },
]

const texts = {
  skincare: [
    { ru: '{p} — моя находка! Кожа мягкая и увлажнённая весь день.', kg: '{p} — менин табылгам! Терим күнү бою жумшак жана нымдуу.', en: '{p} is my find! Skin stays soft and hydrated all day.' },
    { ru: 'Пользуюсь три недели, тон лица стал ровнее. Беру ещё.', kg: 'Үч жумадан бери колдоном, бет түсүм тегизделди. Дагы алам.', en: 'Using it for three weeks, my skin tone is more even. Buying again.' },
    { ru: 'Лёгкая текстура, приятный запах, быстро впитывается.', kg: 'Жеңил текстура, жагымдуу жыт, тез сиңет.', en: 'Light texture, lovely scent, absorbs quickly.' },
  ],
  makeup: [
    { ru: '{p} держится весь день, даже после обеда не надо поправлять.', kg: '{p} күнү бою турат, түштөн кийин да оңдоонун кереги жок.', en: '{p} lasts all day, no touch-ups even after lunch.' },
    { ru: 'Очень красивый оттенок, на фото и вживую одинаково.', kg: 'Абдан кооз түс, сүрөттө да, чынында да бирдей.', en: 'Beautiful shade, looks the same in photos and in real life.' },
    { ru: 'Упаковка стильная, подарила сестре — она в восторге.', kg: 'Таңгагы кооз, эжеме белек кылдым — абдан сүйүндү.', en: 'Stylish packaging, gave it to my sister — she loves it.' },
  ],
  perfume: [
    { ru: '{p} — нежный и стойкий аромат, слышу его до вечера.', kg: '{p} — назик жана туруктуу жыт, кечке чейин сезилет.', en: '{p} is soft and long-lasting, I can smell it until evening.' },
    { ru: 'Получаю комплименты каждый раз, когда наношу.', kg: 'Ар сапар себинген сайын мактоо угам.', en: 'I get compliments every time I wear it.' },
    { ru: 'Доставили на следующий день, флакон очень красивый.', kg: 'Эртеси күнү жеткирип беришти, флакону абдан кооз.', en: 'Delivered the next day, the bottle is gorgeous.' },
  ],
  body: [
    { ru: 'После {p} кожа как шёлк, запах лёгкий и не мешает духам.', kg: '{p} кийин терим жибектей, жыты жеңил, атырга тоскоол болбойт.', en: 'After {p} my skin feels like silk, the scent is light.' },
    { ru: 'Хватает надолго, пользуюсь каждый вечер.', kg: 'Узакка жетет, ар кечте колдоном.', en: 'Lasts a long time, I use it every evening.' },
    { ru: 'Хорошее качество за свою цену, рекомендую.', kg: 'Баасына жараша сапаты жакшы, сунуштайм.', en: 'Good quality for the price, I recommend it.' },
  ],
}

// Детерминированно (одинаково при каждом открытии) собираем 3 отзыва для товара
export function productReviews(p) {
  const list = texts[p.cat] || texts.skincare
  return [0, 1, 2].map(i => {
    const who = people[(p.id * 3 + i) % people.length]
    const day = 2 + ((p.id * 5 + i * 9) % 26)            // от 2 до 27 дней назад
    const date = new Date(2026, 10, 14 - day, 9 + ((p.id + i * 4) % 12), (p.id * 7 + i * 13) % 60)
    return { who, rating: i === 2 && p.rating < 4.7 ? 4 : 5, date, text: list[i] }
  })
}

// Дата и время отзыва на нужном языке: «12 ноября 2026, 14:32»
export const fmtDate = (d, lang) => new Date(d).toLocaleString(lang === 'en' ? 'en-GB' : lang === 'kg' ? 'ky-KG' : 'ru-RU',
  { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
