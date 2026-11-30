// Тексты информационных страниц из подвала сайта (футера): О нас, Доставка и оплата,
// Возврат, Конфиденциальность, Пользовательское соглашение — на 3 языках.
// Каждая страница: title (заголовок) и blocks — список разделов { h: подзаголовок, p: [абзацы] }.
// Цифры (300 сом, 1 000 сом, 14 дней) совпадают с корзиной и помощником Линой.

export const UPDATED = '2026-11-26' // дата последнего обновления правил

export const pages = {
  about: {
    ru: {
      title: 'О нас',
      blocks: [
        { h: 'SAKU BEAUTY', p: ['Мы — интернет-магазин косметики, парфюмерии и средств ухода из Бишкека. Отбираем средства, которыми пользуемся сами: уход за кожей, макияж, ароматы и уход за телом.'] },
        { h: 'Наши принципы', p: ['Честные цены и понятные скидки — старая и новая цена всегда видны на карточке.', 'Подробный состав и способ применения у каждого товара.', 'Только проверенные отзывы покупателей: каждый отзыв проходит модерацию.'] },
        { h: 'Где мы работаем', p: ['Доставляем по Бишкеку и в другие города Кыргызстана. Выберите свой город в шапке сайта — мы покажем срок доставки.'] },
      ],
    },
    kg: {
      title: 'Биз жөнүндө',
      blocks: [
        { h: 'SAKU BEAUTY', p: ['Биз Бишкектеги косметика, атыр жана кам көрүү каражаттарынын интернет-дүкөнүбүз. Өзүбүз колдонгон каражаттарды тандайбыз: тери күтүмү, макияж, жыттар жана денеге кам көрүү.'] },
        { h: 'Биздин принциптер', p: ['Адилет баалар жана түшүнүктүү арзандатуулар — эски жана жаңы баа карточкада дайыма көрүнөт.', 'Ар бир товардын курамы жана колдонуу ыкмасы толук жазылган.', 'Сатып алуучулардын текшерилген пикирлери гана: ар бир пикир модерациядан өтөт.'] },
        { h: 'Кайда иштейбиз', p: ['Бишкек жана Кыргызстандын башка шаарлары боюнча жеткиребиз. Сайттын башында шаарыңызды тандаңыз — жеткирүү мөөнөтүн көрсөтөбүз.'] },
      ],
    },
    en: {
      title: 'About us',
      blocks: [
        { h: 'SAKU BEAUTY', p: ['We are an online beauty store from Bishkek selling skincare, makeup, fragrance and body care. We stock products we use ourselves.'] },
        { h: 'Our principles', p: ['Fair prices and clear discounts: the old and new price are always shown on the card.', 'Full ingredients and directions for every product.', 'Only verified customer reviews: every review is moderated.'] },
        { h: 'Where we deliver', p: ['We deliver across Bishkek and to other cities of Kyrgyzstan. Pick your city at the top of the site to see the delivery time.'] },
      ],
    },
  },

  delivery: {
    ru: {
      title: 'Доставка и оплата',
      blocks: [
        { h: 'Доставка курьером', p: ['По Бишкеку — 300 сом. При заказе от 1 000 сом доставка бесплатная.', 'Срок доставки указан на кнопке каждого товара: «Завтра», «Послезавтра» или дата.'] },
        { h: 'Самовывоз', p: ['Самовывоз всегда бесплатный. Мы сообщим, когда заказ будет готов.'] },
        { h: 'Способы оплаты', p: ['MBank, Optima Bank, Элкарт, карта Visa или Mastercard при оформлении заказа — или наличными курьеру при получении.', 'После оплаты вы получите электронный чек — он сохраняется в «Профиле» → «Мои заказы».'] },
        { h: 'Промокоды', p: ['Промокод вводится в корзине в поле «Промокод». Если промокод действует, он показан внизу сайта.'] },
      ],
    },
    kg: {
      title: 'Жеткирүү жана төлөм',
      blocks: [
        { h: 'Курьер менен жеткирүү', p: ['Бишкек боюнча — 300 сом. 1 000 сомдон ашкан заказга жеткирүү акысыз.', 'Жеткирүү мөөнөтү ар бир товардын баскычында жазылган: «Эртең», «Бүрсүгүнү» же күнү.'] },
        { h: 'Өзү алып кетүү', p: ['Өзү алып кетүү дайыма акысыз. Заказ даяр болгондо билдиребиз.'] },
        { h: 'Төлөм ыкмалары', p: ['MBank, Optima Bank, Элкарт, Visa же Mastercard картасы менен — же алганда курьерге накталай.', 'Төлөгөндөн кийин электрондук чек аласыз — ал «Профиль» → «Менин заказдарым» бөлүмүндө сакталат.'] },
        { h: 'Промокоддор', p: ['Промокод себеттеги «Промокод» талаасына жазылат. Промокод иштесе, ал сайттын ылдый жагында көрсөтүлөт.'] },
      ],
    },
    en: {
      title: 'Delivery and payment',
      blocks: [
        { h: 'Courier delivery', p: ['Within Bishkek: 300 KGS. Orders from 1,000 KGS ship free.', 'The delivery date is shown on each product button: “Tomorrow”, “In 2 days” or a date.'] },
        { h: 'Pickup', p: ['Pickup is always free. We will let you know when your order is ready.'] },
        { h: 'Payment methods', p: ['MBank, Optima Bank, Elcart, a Visa or Mastercard card at checkout — or cash to the courier on delivery.', 'After payment you get an e-receipt, saved under “Profile” → “My orders”.'] },
        { h: 'Promo codes', p: ['Enter a promo code in the cart under “Promo code”. If a promo code is active, it is shown at the bottom of the site.'] },
      ],
    },
  },

  returns: {
    ru: {
      title: 'Возврат и обмен',
      blocks: [
        { h: 'Сроки', p: ['Невскрытый товар в оригинальной упаковке можно вернуть или обменять в течение 14 дней с момента получения.'] },
        { h: 'Как оформить возврат', p: ['Напишите нам на почту или в WhatsApp: номер заказа, товар и причину возврата.', 'Деньги возвращаются тем же способом, которым была сделана оплата.'] },
        { h: 'Если товар с браком', p: ['Если товар пришёл повреждённым или с браком, мы заменим его или вернём деньги, даже если упаковка вскрыта. Приложите фото к сообщению.'] },
      ],
    },
    kg: {
      title: 'Кайтаруу жана алмаштыруу',
      blocks: [
        { h: 'Мөөнөтү', p: ['Ачылбаган товарды оригиналдуу таңгагында алгандан кийин 14 күндүн ичинде кайтарып же алмаштырсаңыз болот.'] },
        { h: 'Кантип кайтаруу керек', p: ['Почтага же WhatsAppка жазыңыз: заказдын номери, товар жана себеби.', 'Акча төлөнгөн ыкма менен кайтарылат.'] },
        { h: 'Товар бузук болсо', p: ['Товар бузулуп же кемчилиги менен келсе, таңгагы ачылса да алмаштырып же акчаңызды кайтарабыз. Билдирүүгө сүрөт тиркеңиз.'] },
      ],
    },
    en: {
      title: 'Returns and exchanges',
      blocks: [
        { h: 'Time limit', p: ['Unopened products in their original packaging can be returned or exchanged within 14 days of delivery.'] },
        { h: 'How to return', p: ['Email or WhatsApp us with your order number, the product and the reason.', 'Refunds go back to the original payment method.'] },
        { h: 'Damaged items', p: ['If an item arrives damaged or faulty, we will replace it or refund you even if it has been opened. Please attach a photo.'] },
      ],
    },
  },

  privacy: {
    ru: {
      title: 'Политика конфиденциальности',
      blocks: [
        { h: 'Какие данные мы собираем', p: ['При входе через Google: имя, адрес почты и фото профиля.', 'При заказе: имя, телефон, город и адрес доставки, состав заказа.', 'При брони: имя, телефон и выбранный товар.', 'При регистрации по почте: имя и почта. Пароль хранит сервис Google Firebase, магазин его не видит.', 'В браузере (localStorage) хранятся корзина, избранное, язык и выбранный город — они остаются на вашем устройстве.'] },
        { h: 'Зачем они нужны', p: ['Чтобы оформить и доставить заказ, показать историю покупок и связаться с вами по заказу.', 'Мы не продаём и не передаём ваши данные третьим лицам, кроме случаев, когда это нужно для доставки или оплаты (курьер, банк).'] },
        { h: 'Помощница Лина', p: ['На вопросы в чате отвечает нейросеть Google Gemini: текст вопроса обрабатывает Google и может использовать его для улучшения своих сервисов. Имя, телефон, корзину и заказы мы в неё не передаём. Пожалуйста, не пишите в чат личные данные.'] },
        { h: 'Оплата', p: ['Данные банковских карт обрабатывает банк. Наш сайт их не хранит.'] },
        { h: 'Ваши права', p: ['Вы можете попросить показать, исправить или удалить ваши данные — напишите нам на почту. Выйти из аккаунта можно в любой момент в «Профиле».', 'Обработка данных ведётся в соответствии с Законом Кыргызской Республики «Об информации персонального характера».'] },
      ],
    },
    kg: {
      title: 'Купуялык саясаты',
      blocks: [
        { h: 'Кандай маалыматтарды чогултабыз', p: ['Google аркылуу киргенде: аты-жөнү, почтасы жана профиль сүрөтү.', 'Заказ бергенде: аты, телефону, шаары жана дареги, заказдын курамы.', 'Брондогондо: аты, телефону жана тандалган товар.', 'Почта аркылуу катталганда: аты жана почтасы. Сырсөздү Google Firebase сактайт, дүкөн аны көрбөйт.', 'Браузерде (localStorage) себет, тандалмалар, тил жана шаар сакталат — алар сиздин түзмөгүңүздө калат.'] },
        { h: 'Эмне үчүн керек', p: ['Заказды тариздеп жеткирүү, сатып алуулардын тарыхын көрсөтүү жана заказ боюнча байланышуу үчүн.', 'Маалыматтарыңызды сатпайбыз жана үчүнчү жакка бербейбиз, жеткирүү же төлөм үчүн керек болгон учурлардан тышкары (курьер, банк).'] },
        { h: 'Лина жардамчы', p: ['Чаттагы суроолорго Google Gemini нейросети жооп берет: суроонун текстин Google иштетет жана өз кызматтарын жакшыртуу үчүн колдонушу мүмкүн. Атыңызды, телефонду, себетти жана заказдарды ага бербейбиз. Чатка жеке маалымат жазбаңыз.'] },
        { h: 'Төлөм', p: ['Банк карталарынын маалыматтарын банк иштетет. Биздин сайт аларды сактабайт.'] },
        { h: 'Сиздин укуктарыңыз', p: ['Маалыматтарыңызды көрсөтүүнү, оңдоону же өчүрүүнү сурансаңыз болот — почтага жазыңыз. Аккаунттан каалаган убакта «Профилде» чыксаңыз болот.', 'Маалыматтар Кыргыз Республикасынын «Жеке мүнөздөгү маалымат жөнүндө» Мыйзамына ылайык иштетилет.'] },
      ],
    },
    en: {
      title: 'Privacy policy',
      blocks: [
        { h: 'What we collect', p: ['When you sign in with Google: your name, email address and profile photo.', 'When you order: your name, phone, city, delivery address and order contents.', 'When you reserve: your name, phone and the product.', 'When you register by email: your name and email. The password is stored by Google Firebase, the store never sees it.', 'Your browser (localStorage) keeps your cart, wishlist, language and city on your own device.'] },
        { h: 'Why we need it', p: ['To process and deliver your order, show your order history and contact you about it.', 'We never sell your data or share it with third parties, except where delivery or payment requires it (courier, bank).'] },
        { h: 'Lina assistant', p: ['Chat questions are answered by the Google Gemini model: Google processes the question text and may use it to improve its services. We do not send your name, phone, cart or orders. Please do not share personal data in the chat.'] },
        { h: 'Payments', p: ['Card details are processed by the bank. Our site does not store them.'] },
        { h: 'Your rights', p: ['You can ask us to show, correct or delete your data by email. You can sign out at any time in “Profile”.', 'Data is processed under the Law of the Kyrgyz Republic “On Personal Information”.'] },
      ],
    },
  },

  terms: {
    ru: {
      title: 'Пользовательское соглашение',
      blocks: [
        { h: 'Общие положения', p: ['Пользуясь сайтом SAKU BEAUTY и оформляя заказ, вы соглашаетесь с этими условиями и с Политикой конфиденциальности.'] },
        { h: 'Цены и наличие', p: ['Цены указаны в сомах. Цена фиксируется в момент оформления заказа. Если товар закончился, мы свяжемся с вами и предложим замену или вернём деньги.'] },
        { h: 'Заказ', p: ['Заказ считается принятым после оплаты или подтверждения. Электронный чек сохраняется в вашем профиле.'] },
        { h: 'Отзывы', p: ['Отзывы публикуются после проверки. Мы не публикуем оскорбления, рекламу и личные данные других людей.'] },
      ],
    },
    kg: {
      title: 'Колдонуучу келишими',
      blocks: [
        { h: 'Жалпы жоболор', p: ['SAKU BEAUTY сайтын колдонуп жана заказ берип, сиз ушул шарттарга жана Купуялык саясатына макул болосуз.'] },
        { h: 'Баалар жана бар болушу', p: ['Баалар сом менен көрсөтүлгөн. Баа заказ берилген учурда бекитилет. Товар түгөнсө, сиз менен байланышып, башкасын сунуштайбыз же акчаны кайтарабыз.'] },
        { h: 'Заказ', p: ['Заказ төлөнгөндөн же ырасталгандан кийин кабыл алынды деп эсептелет. Электрондук чек профилиңизде сакталат.'] },
        { h: 'Пикирлер', p: ['Пикирлер текшерилгенден кийин жарыяланат. Кордоо, жарнама жана башка адамдардын жеке маалыматтары жарыяланбайт.'] },
      ],
    },
    en: {
      title: 'Terms of use',
      blocks: [
        { h: 'General', p: ['By using SAKU BEAUTY and placing an order you agree to these terms and to our Privacy policy.'] },
        { h: 'Prices and stock', p: ['Prices are in KGS and are fixed when you place the order. If an item runs out we will contact you to offer a replacement or a refund.'] },
        { h: 'Orders', p: ['An order is accepted once it is paid or confirmed. Your e-receipt is saved in your profile.'] },
        { h: 'Reviews', p: ['Reviews are published after moderation. We do not publish insults, advertising or other people’s personal data.'] },
      ],
    },
  },
}
