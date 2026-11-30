import { details2 } from './catalog2.js'
// Подробная информация о товарах для страницы товара.
// vol — объём/вес, long — описание, ing — состав, ben — польза (3 пункта), use — как применять.
export const details = {
  1: {
    vol: '30 ml',
    long: {
      ru: 'Лёгкая сыворотка на основе дамасской розовой воды и гиалуроновой кислоты. Мгновенно впитывается, выравнивает тон и возвращает коже естественное сияние.',
      kg: 'Дамаск роза суусу жана гиалурон кислотасы негизиндеги жеңил сыворотка. Тез сиңет, тери түсүн теңдейт жана табигый жаркыроосун кайтарат.',
      en: 'A weightless serum with Damask rose water and hyaluronic acid. It absorbs instantly, evens out skin tone and restores a natural glow.'
    },
    ing: {
      ru: 'Розовая вода, гиалуроновая кислота, ниацинамид, витамин C, экстракт пиона, пантенол',
      kg: 'Роза суусу, гиалурон кислотасы, ниацинамид, С витамини, пион экстракты, пантенол',
      en: 'Rose water, hyaluronic acid, niacinamide, vitamin C, peony extract, panthenol'
    },
    ben: {
      ru: ['Интенсивное увлажнение на 24 часа', 'Ровный и сияющий тон кожи', 'Подходит для всех типов кожи'],
      kg: ['24 саатка терең нымдандыруу', 'Тери түсү тегиз жана жаркыраган', 'Теринин бардык түрлөрүнө ылайыктуу'],
      en: ['Intense 24-hour hydration', 'Even, radiant skin tone', 'Suitable for all skin types']
    },
    use: {
      ru: 'Нанесите 2–3 капли на чистую кожу утром и вечером, затем крем.',
      kg: 'Таза териге эртең менен жана кечинде 2–3 тамчы сүйкөп, андан кийин крем колдонуңуз.',
      en: 'Apply 2–3 drops to clean skin morning and evening, then follow with cream.'
    }
  },
  2: {
    vol: '50 ml',
    long: {
      ru: 'Бархатный ночной крем с пептидами и маслом ши. Пока вы спите, он восстанавливает кожу и утром она выглядит отдохнувшей и упругой.',
      kg: 'Пептиддер жана ши майы кошулган бархат сымал түнкү крем. Сиз уктап жатканда терини калыбына келтирет, эртең менен тери эс алган жана серпилгич көрүнөт.',
      en: 'A velvety night cream with peptides and shea butter. It repairs skin while you sleep so you wake up to a rested, firm complexion.'
    },
    ing: {
      ru: 'Масло ши, пептиды, церамиды, сквалан, масло шиповника, витамин E',
      kg: 'Ши майы, пептиддер, церамиддер, сквалан, итмурун майы, Е витамини',
      en: 'Shea butter, peptides, ceramides, squalane, rosehip oil, vitamin E'
    },
    ben: {
      ru: ['Глубокое ночное восстановление', 'Повышает упругость кожи', 'Смягчает сухие участки'],
      kg: ['Түнкүсүн терең калыбына келтирүү', 'Теринин серпилгичтигин жогорулатат', 'Кургак жерлерди жумшартат'],
      en: ['Deep overnight repair', 'Improves skin firmness', 'Softens dry areas']
    },
    use: {
      ru: 'Вечером нанесите на лицо и шею лёгкими массажными движениями.',
      kg: 'Кечинде бетке жана моюнга жеңил укалоо кыймылдары менен сүйкөңүз.',
      en: 'In the evening, massage gently into face and neck.'
    }
  },
  3: {
    vol: '200 ml',
    long: {
      ru: 'Нежное очищающее молочко, которое растворяет макияж и загрязнения, не пересушивая кожу. Оставляет ощущение мягкости и комфорта.',
      kg: 'Макияжды жана кирди терини кургатпай эритүүчү назик тазалоочу сүт. Териде жумшактык жана жайлуулук сезимин калтырат.',
      en: 'A gentle cleansing milk that melts away makeup and impurities without drying the skin. Leaves it soft and comfortable.'
    },
    ing: {
      ru: 'Овсяное молочко, масло миндаля, алоэ вера, глицерин, экстракт ромашки',
      kg: 'Сулу сүтү, бадам майы, алоэ вера, глицерин, ромашка экстракты',
      en: 'Oat milk, sweet almond oil, aloe vera, glycerin, chamomile extract'
    },
    ben: {
      ru: ['Бережно снимает макияж', 'Не стягивает кожу', 'Успокаивает чувствительную кожу'],
      kg: ['Макияжды аяр тазалайт', 'Терини тартпайт', 'Сезгич терини тынчтандырат'],
      en: ['Gently removes makeup', 'No tight feeling', 'Soothes sensitive skin']
    },
    use: {
      ru: 'Нанесите на сухую кожу, помассируйте и смойте тёплой водой.',
      kg: 'Кургак териге сүйкөп, укалап, жылуу суу менен жууп салыңыз.',
      en: 'Massage onto dry skin and rinse off with warm water.'
    }
  },
  4: {
    vol: '3.5 g',
    long: {
      ru: 'Матовая помада с бархатной текстурой и насыщенным цветом с первого нанесения. Не сушит губы и держится до 8 часов.',
      kg: 'Бархат текстуралуу, биринчи сүйкөгөндө эле каныккан түс берген мат помада. Эринди кургатпайт жана 8 саатка чейин сакталат.',
      en: 'A matte lipstick with a velvet texture and rich colour in one swipe. Non-drying and lasts up to 8 hours.'
    },
    ing: {
      ru: 'Масло жожоба, масло ши, витамин E, пчелиный воск, минеральные пигменты',
      kg: 'Жожоба майы, ши майы, Е витамини, аары мому, минералдык пигменттер',
      en: 'Jojoba oil, shea butter, vitamin E, beeswax, mineral pigments'
    },
    ben: {
      ru: ['Стойкость до 8 часов', 'Насыщенный цвет за один слой', 'Ухаживает за губами'],
      kg: ['8 саатка чейин туруктуу', 'Бир катмарда каныккан түс', 'Эринге кам көрөт'],
      en: ['Lasts up to 8 hours', 'Full colour in one coat', 'Cares for lips']
    },
    use: {
      ru: 'Наносите от центра губ к уголкам. Для точного контура используйте карандаш.',
      kg: 'Эриндин ортосунан четине карай сүйкөңүз. Так контур үчүн карандаш колдонуңуз.',
      en: 'Apply from the centre of the lips outwards. Use a liner for a precise edge.'
    }
  },
  5: {
    vol: '4 × 3 g',
    long: {
      ru: 'Палетка из четырёх оттенков румян: от нежно-розового до тёплого персикового. Шелковистая текстура легко растушёвывается и создаёт естественный румянец.',
      kg: 'Төрт түстөгү румяна палитрасы: назик кызгылттан жылуу шабдаалы түскө чейин. Жибек сымал текстура оңой жайылып, табигый кызаруу берет.',
      en: 'A palette of four blush shades from soft pink to warm peach. The silky texture blends easily for a natural flush.'
    },
    ing: {
      ru: 'Слюда, тальк без примесей, масло камелии, минеральные пигменты, витамин E',
      kg: 'Слюда, таза тальк, камелия майы, минералдык пигменттер, Е витамини',
      en: 'Mica, purified talc, camellia oil, mineral pigments, vitamin E'
    },
    ben: {
      ru: ['4 оттенка для любого образа', 'Легко растушёвывается', 'Естественный свежий вид'],
      kg: ['Ар кандай образ үчүн 4 түс', 'Оңой жайылат', 'Табигый жана сергек көрүнүш'],
      en: ['4 shades for any look', 'Blends effortlessly', 'Natural, fresh finish']
    },
    use: {
      ru: 'Нанесите кистью на «яблочки» щёк и растушуйте к вискам.',
      kg: 'Щётка менен жаактын томпок жерине сүйкөп, чыкыйга карай жайыңыз.',
      en: 'Sweep onto the apples of the cheeks and blend towards the temples.'
    }
  },
  6: {
    vol: '10 ml',
    long: {
      ru: 'Тушь с изогнутой щёточкой, которая разделяет и подкручивает каждую ресницу. Глубокий чёрный цвет, объём и длина без комочков.',
      kg: 'Ар бир кирпикти бөлүп, ийрилтүүчү ийри щёткалуу тушь. Терең кара түс, көлөм жана узундук, тоголок болбойт.',
      en: 'A mascara with a curved brush that separates and lifts every lash. Deep black colour, volume and length with no clumps.'
    },
    ing: {
      ru: 'Карнаубский воск, пантенол, кератин, касторовое масло, чёрный оксид железа',
      kg: 'Карнауба мому, пантенол, кератин, кастор майы, кара темир оксиди',
      en: 'Carnauba wax, panthenol, keratin, castor oil, black iron oxide'
    },
    ben: {
      ru: ['Объём и длина', 'Не осыпается весь день', 'Укрепляет ресницы'],
      kg: ['Көлөм жана узундук', 'Күн бою төгүлбөйт', 'Кирпикти бекемдейт'],
      en: ['Volume and length', 'Smudge-free all day', 'Strengthens lashes']
    },
    use: {
      ru: 'Ведите щёточку от корней к кончикам зигзагообразными движениями.',
      kg: 'Щётканы кирпиктин түбүнөн учуна карай зигзаг менен жүргүзүңүз.',
      en: 'Sweep from root to tip with a gentle zigzag motion.'
    }
  },
  7: {
    vol: '8 g',
    long: {
      ru: 'Хайлайтер с оттенком шампанского и тонко измельчёнными частицами. Дарит коже мягкое сияние, как будто она светится изнутри.',
      kg: 'Шампан түстөгү, майда бөлүкчөлүү хайлайтер. Териге ичинен нур чачкандай жумшак жаркыроо берет.',
      en: 'A champagne-toned highlighter with finely milled pearls. It gives skin a soft, lit-from-within glow.'
    },
    ing: {
      ru: 'Перламутровая слюда, масло арганы, сквалан, диоксид титана, витамин E',
      kg: 'Седеп слюдасы, аргана майы, сквалан, титан диоксиди, Е витамини',
      en: 'Pearl mica, argan oil, squalane, titanium dioxide, vitamin E'
    },
    ben: {
      ru: ['Мягкое сияние без блёсток', 'Подходит для всех оттенков кожи', 'Не подчёркивает поры'],
      kg: ['Жылтырагы жок жумшак жаркыроо', 'Теринин бардык түсүнө ылайыктуу', 'Тешикчелерди байкатпайт'],
      en: ['Soft glow without glitter', 'Flatters every skin tone', 'Does not emphasise pores']
    },
    use: {
      ru: 'Нанесите на скулы, спинку носа и над верхней губой.',
      kg: 'Бет сөөгүнө, мурундун үстүнө жана үстүңкү эриндин үстүнө сүйкөңүз.',
      en: 'Apply to cheekbones, the bridge of the nose and the cupid’s bow.'
    }
  },
  8: {
    vol: '50 ml',
    long: {
      ru: 'Фирменный аромат SAKU BEAUTY. Свежая роза и пион в сердце, лёгкий мускус в шлейфе. Нежный, женственный и запоминающийся.',
      kg: 'SAKU BEAUTY брендинин фирмалык жыты. Ортосунда жаңы роза жана пион, изинде жеңил мускус. Назик, аялдык жана эстен кеткис.',
      en: 'The SAKU BEAUTY signature scent. Fresh rose and peony at the heart with a soft musk trail. Delicate, feminine and memorable.'
    },
    ing: {
      ru: 'Верхние ноты: бергамот, личи. Сердце: роза, пион. База: белый мускус, кедр',
      kg: 'Үстүңкү ноталар: бергамот, личи. Ортосу: роза, пион. Негизи: ак мускус, кедр',
      en: 'Top: bergamot, lychee. Heart: rose, peony. Base: white musk, cedar'
    },
    ben: {
      ru: ['Стойкость 6–8 часов', 'Подходит для дня и вечера', 'Элегантный флакон в подарок'],
      kg: ['6–8 саатка чейин сакталат', 'Күндүз да, кечинде да ылайыктуу', 'Белекке кооз флакон'],
      en: ['Lasts 6–8 hours', 'Day-to-evening scent', 'Gift-worthy bottle']
    },
    use: {
      ru: 'Нанесите на запястья, шею и за ушами. Не растирайте.',
      kg: 'Билекке, моюнга жана кулактын артына чачыңыз. Сүртпөңүз.',
      en: 'Spray on wrists, neck and behind the ears. Do not rub.'
    }
  },
  9: {
    vol: '75 ml',
    long: {
      ru: 'Тёплый вечерний аромат с амброй, ванилью и нотами сандала. Глубокий, обволакивающий и чувственный, для особых вечеров.',
      kg: 'Амбра, ванил жана сандал ноталары бар жылуу кечки жыт. Терең, жумшак ороп алган жана сезимтал, өзгөчө кечтер үчүн.',
      en: 'A warm evening scent with amber, vanilla and sandalwood. Deep, enveloping and sensual, made for special nights.'
    },
    ing: {
      ru: 'Верхние ноты: розовый перец, мандарин. Сердце: жасмин, амбра. База: ваниль, сандал',
      kg: 'Үстүңкү ноталар: кызгылт мурч, мандарин. Ортосу: жасмин, амбра. Негизи: ванил, сандал',
      en: 'Top: pink pepper, mandarin. Heart: jasmine, amber. Base: vanilla, sandalwood'
    },
    ben: {
      ru: ['Стойкость до 10 часов', 'Насыщенный вечерний шлейф', 'Концентрация парфюма'],
      kg: ['10 саатка чейин сакталат', 'Каныккан кечки из', 'Парфюм концентрациясы'],
      en: ['Lasts up to 10 hours', 'Rich evening trail', 'Parfum concentration']
    },
    use: {
      ru: 'Достаточно 1–2 нажатий на шею и запястья.',
      kg: 'Моюнга жана билекке 1–2 жолу чачуу жетиштүү.',
      en: '1–2 sprays on neck and wrists are enough.'
    }
  },
  10: {
    vol: '100 ml',
    long: {
      ru: 'Лёгкий парфюмированный спрей для тела и волос с ароматом лепестков розы. Освежает в течение дня и оставляет нежный шлейф.',
      kg: 'Роза гүл желекчелеринин жыты бар, дене жана чач үчүн жеңил атыр спрейи. Күн бою сергитет жана назик из калтырат.',
      en: 'A light fragrance mist for body and hair with the scent of rose petals. Refreshes through the day and leaves a soft trail.'
    },
    ing: {
      ru: 'Розовая вода, алоэ вера, глицерин, экстракт личи, лёгкая парфюмерная композиция',
      kg: 'Роза суусу, алоэ вера, глицерин, личи экстракты, жеңил атыр курамы',
      en: 'Rose water, aloe vera, glycerin, lychee extract, light fragrance blend'
    },
    ben: {
      ru: ['Для тела и волос', 'Освежает в течение дня', 'Удобный формат для сумочки'],
      kg: ['Дене жана чач үчүн', 'Күн бою сергитет', 'Сумкага ыңгайлуу'],
      en: ['For body and hair', 'Refreshes all day', 'Handbag-friendly size']
    },
    use: {
      ru: 'Распылите на тело или волосы с расстояния 20 см.',
      kg: 'Денеге же чачка 20 см аралыктан чачыңыз.',
      en: 'Mist over body or hair from about 20 cm away.'
    }
  },
  11: {
    vol: '200 ml',
    long: {
      ru: 'Плотный баттер для тела с маслом ши и какао. Тает при контакте с кожей, глубоко питает и оставляет её шелковистой на весь день.',
      kg: 'Ши жана какао майы кошулган коюу дене баттери. Териге тийгенде эрийт, терең азыктандырат жана күн бою жибектей жумшак кылат.',
      en: 'A rich body butter with shea and cocoa butter. It melts on contact, deeply nourishes and leaves skin silky all day.'
    },
    ing: {
      ru: 'Масло ши, масло какао, кокосовое масло, масло сладкого миндаля, витамин E',
      kg: 'Ши майы, какао майы, кокос майы, таттуу бадам майы, Е витамини',
      en: 'Shea butter, cocoa butter, coconut oil, sweet almond oil, vitamin E'
    },
    ben: {
      ru: ['Глубокое питание сухой кожи', 'Шелковистость на весь день', 'Тёплый нежный аромат'],
      kg: ['Кургак терини терең азыктандыруу', 'Күн бою жибектей жумшак', 'Жылуу назик жыт'],
      en: ['Deeply nourishes dry skin', 'Silky feel all day', 'Warm, gentle scent']
    },
    use: {
      ru: 'Нанесите на чистую кожу после душа, особенно на локти и колени.',
      kg: 'Душтан кийин таза териге сүйкөңүз, айрыкча чыканакка жана тизеге.',
      en: 'Apply to clean skin after showering, focusing on elbows and knees.'
    }
  },
  12: {
    vol: '150 ml',
    long: {
      ru: 'Ароматное масло для ванны с лепестками розы. Превращает обычную ванну в спа-ритуал: расслабляет, смягчает кожу и наполняет комнату ароматом.',
      kg: 'Роза гүл желекчелери кошулган жыттуу ванна майы. Кадимки ваннаны спа-ритуалга айлантат: эс алдырат, терини жумшартат жана бөлмөнү жытка толтурат.',
      en: 'A fragrant bath oil with rose petals. It turns an ordinary bath into a spa ritual: relaxing, softening and filling the room with scent.'
    },
    ing: {
      ru: 'Масло розы, масло виноградной косточки, масло жожоба, лепестки розы, витамин E',
      kg: 'Роза майы, жүзүм данегинин майы, жожоба майы, роза желекчелери, Е витамини',
      en: 'Rose oil, grapeseed oil, jojoba oil, rose petals, vitamin E'
    },
    ben: {
      ru: ['Расслабляет после долгого дня', 'Смягчает и питает кожу', 'Спа-атмосфера дома'],
      kg: ['Узак күндөн кийин эс алдырат', 'Терини жумшартып, азыктандырат', 'Үйдө спа атмосферасы'],
      en: ['Relaxes after a long day', 'Softens and nourishes skin', 'Spa mood at home']
    },
    use: {
      ru: 'Добавьте 1–2 колпачка в тёплую воду. Также можно наносить на влажную кожу.',
      kg: 'Жылуу сууга 1–2 капкак кошуңуз. Нымдуу териге да сүйкөсө болот.',
      en: 'Add 1–2 capfuls to warm water, or apply to damp skin.'
    }
  }
}

// подробности для 28 новых товаров (catalog2.js)
Object.assign(details, details2)
