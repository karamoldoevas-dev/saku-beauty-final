import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Heart, ShoppingBag, Sun, Moon, LayoutGrid, Flower2, Palette, Droplets, Leaf, Volume2, VolumeX, Music, X, User, MapPin, Home, SlidersHorizontal, ChevronDown } from 'lucide-react'
import { play, isSoundOn, setSound } from './sound.js'
import { startMusic, stopMusic } from './music.js'
import { dict, products, contact } from './data.js'
import { bestIds, newIds } from './sections.js'
import ProductCard from './components/ProductCard.jsx'
import { ProductRow, Why, Reviews } from './components/Sections.jsx'
import Hero from './components/Hero.jsx'
import Cart from './components/Cart.jsx'
import PromoSlider from './components/PromoSlider.jsx'
import Product from './components/Product.jsx'
import Assistant from './components/Assistant.jsx'
import Login from './components/Login.jsx'
import Profile from './components/Profile.jsx'
import MapPicker, { CITIES, placeName } from './components/MapPicker.jsx'
import { extra, off, W } from './extra.js'

const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }
const cats = ['skincare', 'makeup', 'perfume', 'body']
const sideCats = ['all', 'perfume', 'makeup', 'skincare', 'body']
const icons = { all: LayoutGrid, perfume: Flower2, makeup: Palette, skincare: Droplets, body: Leaf }
const darkQuery = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
const systemPrefers = () => (darkQuery?.matches ? 'dark' : 'light')
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export default function App() {
  const [lang, setLang] = useState(() => read('saku-lang', 'ru'))
  // Тема всегда берётся из настроек телефона или ПК (день/ночь).
  // Кнопка ☀/🌙 меняет тему только до перезагрузки или до смены режима на устройстве.
  const [themeChoice, setThemeChoice] = useState(null)
  const [systemTheme, setSystemTheme] = useState(systemPrefers)
  const theme = themeChoice || systemTheme
  const [cart, setCart] = useState(() => read('saku-cart', {}))
  const [wish, setWish] = useState(() => read('saku-wish', []))
  const [onlyWish, setOnlyWish] = useState(false)
  const [open, setOpen] = useState(false)
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  // фильтры магазина (как на маркетплейсе)
  const [sort, setSort] = useState(0)     // 0 популярные, 1 дешевле, 2 дороже, 3 рейтинг, 4 скидка
  const [price, setPrice] = useState(0)   // 0 любая, 1 до 3000, 2 3000–6000, 3 от 6000
  const [days, setDays] = useState(0)     // 0 любой срок, 1 завтра, 2 до 2 дней
  const [saleOnly, setSaleOnly] = useState(false)
  // местоположение клиента (город доставки), запоминается в браузере
  const [place, setPlace] = useState(() => read('saku-place', CITIES[0]))
  const [mapOpen, setMapOpen] = useState(false)
  useEffect(() => save('saku-place', place), [place])
  const [music, setMusic] = useState(false) // фоновая музыка: включается только кнопкой
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')
  const [sent, setSent] = useState('')
  const [view, setView] = useState(null) // товар, открытый в окне
  const [soundOn, setSoundOn] = useState(isSoundOn)
  const closeView = useCallback(() => setView(null), [])

  const t = k => dict[lang][k] ?? dict.en[k] ?? k
  const money = n => n.toLocaleString('ru-RU') + ' ' + t('cur')

  useEffect(() => { save('saku-lang', lang); document.documentElement.lang = lang === 'kg' ? 'ky' : lang }, [lang])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff')
  }, [theme])
  // Следим, если человек переключит день/ночь на телефоне, пока сайт открыт
  useEffect(() => {
    if (!darkQuery) return
    // устройство сменило режим — сайт сразу следует за ним (ручной выбор сбрасывается)
    const follow = next => setSystemTheme(prev => { if (prev !== next) setThemeChoice(null); return next })
    const onChange = e => follow(e.matches ? 'dark' : 'light')
    // запасной вариант: проверяем ещё раз, когда человек вернулся на вкладку (например, из настроек)
    const recheck = () => { if (!document.hidden) follow(systemPrefers()) }
    darkQuery.addEventListener('change', onChange)
    document.addEventListener('visibilitychange', recheck)
    window.addEventListener('focus', recheck)
    return () => {
      darkQuery.removeEventListener('change', onChange)
      document.removeEventListener('visibilitychange', recheck)
      window.removeEventListener('focus', recheck)
    }
  }, [])
  // Ручное переключение кнопкой ☀/🌙 (временно, не запоминается)
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setThemeChoice(next === systemTheme ? null : next)
  }
  useEffect(() => { try { localStorage.removeItem('saku-theme-choice'); localStorage.removeItem('saku-theme') } catch { /* ignore */ } }, [])
  useEffect(() => save('saku-cart', cart), [cart])
  useEffect(() => save('saku-wish', wish), [wish])
  useEffect(() => { const id = setTimeout(() => setLoading(false), 1200); return () => clearTimeout(id) }, [])

  const flash = m => { setToast(m); setTimeout(() => setToast(''), 1600) }

  // ---- Аккаунт (демо-вход через Google / Apple) ----
  const [user, setUser] = useState(() => read('saku-user', null))
  useEffect(() => save('saku-user', user), [user])
  const [login, setLogin] = useState(null)   // null | 'promo' | 'checkout' | 'account'
  const afterLogin = useRef(null)            // что сделать после входа (например, оплатить)
  const [profile, setProfile] = useState(false) // страница «Профиль»
  // старый демо-вход без имени — просим войти заново, чтобы был полноценный профиль
  useEffect(() => { if (user && !user.name) setUser(null) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const openProfile = () => (user ? setProfile(true) : setLogin('account'))
  const doLogin = (provider, info = {}) => {
    const fromAccount = login === 'account'
    setUser({ provider, ...info })
    setLogin(null)
    if (fromAccount) setTimeout(() => setProfile(true), 350) // вошли из «Профиля» → сразу открываем профиль
    play('paid')
    const next = afterLogin.current
    afterLogin.current = null
    if (next) setTimeout(next, 350)
  }
  const needLogin = next => { afterLogin.current = next; setLogin('checkout') }

  // добавили товар → корзина открывается только первые 2 раза, потом просто уведомление
  const adds = useRef(0)
  const add = (id, n = 1) => {
    setCart(c => ({ ...c, [id]: (c[id] || 0) + n })); flash(t('added')); play('add')
    adds.current += 1
    if (adds.current <= 2) { setView(null); setOpen(true) }
  }
    const openProduct = p => setView(p) // открыть товар (без звука)
  // закрыли корзину после покупки → один раз за визит приглашаем войти в аккаунт
  const closeCart = () => {
    setOpen(false)
    let shown = false
    try { shown = sessionStorage.getItem('saku-invite') === '1' } catch { /* ignore */ }
    if (!user && !shown && Object.keys(cart).length > 0) {
      try { sessionStorage.setItem('saku-invite', '1') } catch { /* ignore */ }
      setTimeout(() => setLogin('promo'), 450)
    }
  }
  const toggleSound = () => { const on = !soundOn; setSound(on); setSoundOn(on); if (on) play('tap') }
  const toggleMusic = () => {
    if (music) { stopMusic(); setMusic(false) } else if (startMusic()) setMusic(true)
  }
  useEffect(() => () => stopMusic(), [])
  const changeQty = (id, d) => setCart(c => {
    const n = (c[id] || 0) + d
    const rest = { ...c }
    delete rest[id]
    return n > 0 ? { ...rest, [id]: n } : rest
  })
  const remove = id => setCart(c => { const rest = { ...c }; delete rest[id]; return rest })
  const toggleWish = id => setWish(w => (w.includes(id) ? w.filter(x => x !== id) : [...w, id]))

  // общие свойства для всех карточек товаров
  const card = { lang, t, money, wish, onWish: toggleWish, onAdd: id => add(id), onOpen: openProduct }
  const showCat = c => { setCat(c); setOnlyWish(false); go('shop') }

  const items = products.filter(p => cart[p.id]).map(p => ({ p, qty: cart[p.id] }))
  const count = items.reduce((s, i) => s + i.qty, 0)
  const subtotal = items.reduce((s, i) => s + i.qty * i.p.price, 0)
  const needle = q.trim().toLowerCase()
  const dayOf = p => extra[p.id]?.days || 3
  const list = products.filter(p =>
    (cat === 'all' || p.cat === cat) &&
    (!onlyWish || wish.includes(p.id)) &&
    (p.name + ' ' + p.d[lang]).toLowerCase().includes(needle) &&
    (!saleOnly || off(p) > 0) &&
    (price === 0 || (price === 1 && p.price < 3000) || (price === 2 && p.price >= 3000 && p.price <= 6000) || (price === 3 && p.price > 6000)) &&
    (days === 0 || dayOf(p) <= days))
  if (sort === 1) list.sort((x, y) => x.price - y.price)
  if (sort === 2) list.sort((x, y) => y.price - x.price)
  if (sort === 3) list.sort((x, y) => y.rating - x.rating)
  if (sort === 4) list.sort((x, y) => off(y) - off(x))
  const w = W[lang]

  const subscribe = e => {
    e.preventDefault()
    const v = e.target.elements.email.value.trim()
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setSent('thanks'); e.target.reset() } else setSent('badEmail')
  }

  return (
    <>
      <AnimatePresence>
        {loading && (
          <motion.div className="splash" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <motion.span initial={{ opacity: 0, letterSpacing: '0.1em' }} animate={{ opacity: 1, letterSpacing: '0.38em' }} transition={{ duration: 1 }}>SAKU BEAUTY</motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      <header>
        <div className="promo-strip" aria-label="promo">
          <div className="ps-track">{/* текст повторяем 6 раз, чтобы строка всегда была во всю ширину даже на большом экране */}{Array(6).fill(w.strip).flat().map((s, i) => <span key={i}>{s}</span>)}</div>
        </div>
        <div className="wrap bar">
          <a className="logo" href="#top" aria-label="SAKU BEAUTY"><span className="logo-img sb" aria-hidden="true">SB</span><span className="logo-txt">SAKU<br />BEAUTY</span></a>
          {/* наверху — быстрые категории (Главная, Корзина и др. теперь в нижнем меню) */}
          <nav className="links" aria-label="categories">
            <button className={'hot' + (saleOnly ? ' on' : '')} onClick={() => { setSaleOnly(true); setCat('all'); go('shop') }}>🔥 {w.sale}</button>
            {cats.map(c => (
              <button key={c} className={cat === c && !saleOnly ? 'on' : ''} onClick={() => { setSaleOnly(false); showCat(c) }}>{t(c)}</button>
            ))}
          </nav>
          <div className="tools">
            {/* переключатель языка: розовая «таблетка» переезжает к выбранному языку */}
            <div className="langs" role="group" aria-label="Language">
              {['ru', 'kg', 'en'].map(l => (
                <button key={l} className={l === lang ? 'on' : ''} aria-pressed={l === lang} onClick={() => setLang(l)}>
                  {l === lang && <motion.span className="lang-pill" layoutId="lang-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className="lang-txt">{l.toUpperCase()}</span>
                </button>
              ))}
            </div>
            <button className={'icon' + (music ? ' playing' : '')} aria-pressed={music} aria-label={t(music ? 'musicOff' : 'musicOn')} title={t(music ? 'musicOff' : 'musicOn')} onClick={toggleMusic}>
              <Music size={19} />
            </button>
            <button className="icon snd" aria-label={t(soundOn ? 'soundOff' : 'soundOn')} title={t(soundOn ? 'soundOff' : 'soundOn')} onClick={toggleSound}>
              {soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
            <button className={'icon acc' + (user ? ' in' : '')} aria-label="account" title={user ? (user.provider === 'google' ? 'Google' : 'Apple') : ''} onClick={openProfile}>
              {user ? <span className="acc-dot">{user.provider === 'google' ? 'G' : ''}</span> : <User size={20} />}
            </button>
            <button className="icon" aria-label={t('theme')} onClick={toggleTheme}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.25 }}>
                  {theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
        <form className="wrap msearch" role="search" onSubmit={e => { e.preventDefault(); go('shop') }}>
          <label className="ms-box">
            <Search size={18} aria-hidden="true" />
            <input type="search" value={q} onChange={e => setQ(e.target.value)} onFocus={() => go('shop')} placeholder={t('searchPh')} aria-label={t('search')} />
            {q && <button type="button" className="search-clear" aria-label={t('close')} onClick={() => setQ('')}><X size={14} /></button>}
          </label>
          {/* справа от поиска, как у маркетплейсов: Адрес · Войти */}
          <div className="ms-acts">
            <button type="button" className="ms-act" onClick={() => setMapOpen(true)}><MapPin size={22} /><span>{placeName(place, lang)}</span></button>
            <button type="button" className={'ms-act' + (user ? ' in' : '')} onClick={openProfile}>
              {user ? <span className="ms-ava">{(user.name || '?')[0].toUpperCase()}</span> : <User size={22} />}
              <span>{user ? (user.name || '').split(' ')[0] : { ru: 'Войти', kg: 'Кирүү', en: 'Sign in' }[lang]}</span>
            </button>
          </div>
        </form>
      </header>

      <main>
        <Hero t={t} onExplore={() => go('shop')} onStory={() => go('story')} />
        <PromoSlider t={t} lang={lang} onPick={showCat} />

        <ProductRow id="best" ids={bestIds} badge="hit" kick="bestKick" title="bestTitle" onAll={() => showCat('all')} card={card} />

        <section id="shop" className="sec wrap">
          <h2>{t('shopTitle')}</h2>
          {/* фильтры: сортировка, распродажа, цена, срок доставки */}
          <div className="wb-top">
            <button className="wb-sort" onClick={() => setSort(s => (s + 1) % 5)}>{w.sort[sort]} <ChevronDown size={16} /></button>
            <SlidersHorizontal size={20} aria-hidden="true" />
          </div>
          <button className={'wb-sale' + (saleOnly ? ' on' : '')} role="switch" aria-checked={saleOnly} onClick={() => setSaleOnly(s => !s)}>
            <span>{w.sale}</span><i />
          </button>
          <div className="wb-chips">
            <button className={price ? 'on' : ''} onClick={() => setPrice(s => (s + 1) % 4)}>{w.price[price]} <ChevronDown size={15} /></button>
            <button className={days ? 'on' : ''} onClick={() => setDays(s => (s + 1) % 3)}>{w.days[days]} <ChevronDown size={15} /></button>
            {(sort || price || days || saleOnly || q || cat !== 'all') ? <button className="wb-reset" onClick={() => { setSort(0); setPrice(0); setDays(0); setSaleOnly(false); setQ(''); setCat('all') }}>✕</button> : null}
          </div>
          <div className="shop-layout">
          <aside className="side" aria-label={t('shopTitle')}>
            {sideCats.map(c => {
              const Icon = icons[c]
              return (
                <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>
                  <Icon size={18} />
                  <span>{t(c)}</span>
                  <em>{products.filter(p => c === 'all' || p.cat === c).length}</em>
                </button>
              )
            })}
          </aside>
          <div className="shop-main">
          {list.length === 0 ? <p className="none">{t('none')}</p> : (
            <div className="grid">
              {list.map(p => (
                <ProductCard key={p.id} p={p} {...card} wished={wish.includes(p.id)}
                  badge={bestIds.includes(p.id) ? 'hit' : newIds.includes(p.id) ? 'new' : null} />
              ))}
            </div>
          )}
          </div>
          </div>
        </section>

        <ProductRow id="new" ids={newIds} badge="new" kick="newKick" title="newTitle" onAll={() => showCat('all')} card={card} />

        <section id="collections" className="sec wrap">
          <h2>{t('collTitle')}</h2>
          <div className="tiles">
            {cats.map(c => (
              <motion.button key={c} className="tile" whileHover={{ y: -6 }} onClick={() => showCat(c)}>
                <img className="tile-img" src={`/photos/coll-${c}.jpg`} alt="" loading="lazy" />
                <h3>{t(c)}</h3>
                <span>{products.filter(p => p.cat === c).length} {t('items')}</span>
              </motion.button>
            ))}
          </div>
        </section>

        <section id="story" className="sec wrap story">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <h2>{t('storyTitle')}</h2>
            <p>{t('storyText')}</p>
          </motion.div>
        </section>

        <Why t={t} lang={lang} />
        <Reviews t={t} lang={lang} onOpen={openProduct} />
      </main>

      <footer id="contact">
        <div className="wrap foot">
          <div><h3>{t('contactTitle')}</h3>
            <p><a className="contact-link" href={'mailto:' + contact.email}>✉️ {contact.email}</a></p>
            {contact.phone && <p><a className="contact-link" href={'tel:' + contact.phone.replace(/s/g, '')}>📞 {contact.phone}</a></p>}
          </div>
          <form onSubmit={subscribe} noValidate>
            <h3>{t('newsTitle')}</h3>
            <p>{t('newsText')}</p>
            <div className="nl">
              <input name="email" type="email" placeholder={t('email')} aria-label={t('email')} />
              <button className="btn sm">{t('subscribe')}</button>
            </div>
            {sent && <p role="status" className={sent === 'badEmail' ? 'err' : ''}>{t(sent)}</p>}
          </form>
        </div>
        <p className="rights">{t('rights')}</p>
      </footer>


      {/* нижнее меню на телефоне: Главная · Каталог · Корзина · Избранное · Профиль */}
      <nav className="tabbar" aria-label="mobile">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Home size={22} /><span>{w.home}</span></button>
        <button onClick={() => setOpen(true)}><ShoppingBag size={22} />{count > 0 && <b className="tb-badge">{count}</b>}<span>{w.cart}</span></button>
        <button className={onlyWish ? 'on' : ''} onClick={() => { setOnlyWish(v => !v); go('shop') }}><Heart size={22} fill={onlyWish ? 'currentColor' : 'none'} />{wish.length > 0 && <b className="tb-badge">{wish.length}</b>}<span>{w.wish}</span></button>
        <button className={user || profile ? 'on' : ''} onClick={openProfile}><User size={22} />{user && <b className="tb-badge dot" />}<span>{w.account}</span></button>
      </nav>

      {/* помощник «Есть вопросы?» справа внизу */}
      <Assistant lang={lang} t={t} money={money} onOpen={openProduct} onAdd={id => add(id)} cart={{ n: count, sum: subtotal }} user={user} />

      <Cart open={open} lang={lang} onClose={closeCart} items={items} subtotal={subtotal} t={t} onQty={changeQty} onRemove={remove} onClear={() => setCart({})} onAdd={id => add(id)} user={user} onNeedLogin={needLogin} />

      <MapPicker open={mapOpen} place={place} lang={lang} onPick={setPlace} onClose={() => setMapOpen(false)} />

      <Login mode={login} lang={lang} onClose={() => { setLogin(null); afterLogin.current = null }} onLogin={doLogin} />

      <Profile open={profile} user={user} lang={lang} t={t} money={money} wish={wish} placeLabel={placeName(place, lang)} theme={theme} music={music}
        onClose={() => setProfile(false)} onLogout={() => { setUser(null); setProfile(false) }}
        onOpen={p => { setProfile(false); openProduct(p) }} onAdd={id => add(id)}
        onLang={setLang} onTheme={toggleTheme} onMusic={toggleMusic} onMap={() => setMapOpen(true)} />

      <AnimatePresence>
        {view && (
          <Product key="pd" p={view} lang={lang} t={t} money={money} wished={wish.includes(view.id)}
            onWish={() => toggleWish(view.id)} onAdd={(id, n) => add(id, n)} onClose={closeView} onPick={openProduct} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{toast}</motion.div>}
      </AnimatePresence>
    </>
  )
}
