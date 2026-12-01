import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { makeT } from './i18n.js'
import { read, save, byId, setShop, useShop, setDocs, loadCatalog, setRatings } from './store.js'
import { firebaseReady, googleSignIn, firebaseSignOut, onAuth, person } from '../firebase.js'
import { cloudOn, isAdmin, sendReview, sendOrder, watchApproved, watchMyOrders, watchShop, watchProducts, watchProductReviews, watchMyProductReviews } from './cloud.js'
import { CartContext, LOCK, cleanCart, limit } from './cart.js'
import DropBackground from './components/DropBackground.jsx'
import Header from './components/Header.jsx'
import BurgerPanel from './components/BurgerPanel.jsx'
import BottomNav from './components/BottomNav.jsx'
import Hero from './components/Hero.jsx'
import Carousel3D from './components/Carousel3D.jsx'
import Catalog from './components/Catalog.jsx'
import Showroom from './components/Showroom.jsx'
import Quiz from './components/Quiz.jsx'
import StoryDeck from './components/StoryDeck.jsx'
import WhyFlips from './components/WhyFlips.jsx'
import Reviews from './components/Reviews.jsx'
import SiteRating, { RatePrompt } from './components/SiteRating.jsx'
import Footer from './components/Footer.jsx'
import PageModal from './components/PageModal.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import ReceiptModal from './components/Receipt.jsx'
import ProfileSheet from './components/ProfileSheet.jsx'
import ProductModal from './components/ProductModal.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import CityPicker, { CITIES } from './components/CityPicker.jsx'
import { ReviewAsk } from './components/ProductReviews.jsx'
import OrderToast from './components/OrderToast.jsx'
import AddToast from './components/AddToast.jsx'
import Assistant from './components/Assistant.jsx'
import useReveal from './useReveal.js'

// Новый сайт SAKU BEAUTY (дизайн «Люкс»). Здесь общее состояние:
// язык, день/ночь, кто вошёл, корзина, избранное, заказы, поиск и открытые окна.
const darkQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null
const scrollTo$ = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
const toTop = () => scrollTo({ top: 0, behavior: 'smooth' })

export default function LuxApp() {
  // ---- живые цены: админ сохранил — сайт сразу перерисовался ----
  useShop()
  useEffect(() => watchShop(setShop, () => {}), [])
  useEffect(() => { loadCatalog() }, []) // каталог с нашего API
  useEffect(() => watchProducts(setDocs, () => {}), []) // правки админа приходят сразу
  // ---- язык и тема ----
  const [lang, setLang] = useState(() => read('saku-lang', 'ru'))
  const t = makeT(lang)
  useEffect(() => { save('saku-lang', lang); document.documentElement.lang = lang === 'kg' ? 'ky' : lang }, [lang])
  const [day, setDay] = useState(() => !(darkQuery?.matches ?? true)) // как на телефоне или ПК, кнопкой можно переключить
  useEffect(() => { document.body.classList.toggle('day', day) }, [day])

  // ---- вход через Google (те же данные, что и на старом сайте) ----
  const [user, setUser] = useState(() => read('saku-user', null))
  useEffect(() => save('saku-user', user), [user])
  const signIn = async () => {
    if (!firebaseReady) return false
    try { const u = await googleSignIn(); setUser({ provider: 'google', ...u }); return true } catch { return false /* окно входа закрыли */ }
  }
  const signOut = () => { firebaseSignOut(); setUser(null) }
  // вход в самой базе Firebase (нужен, чтобы база знала, чей это отзыв или заказ)
  const [fbUid, setFbUid] = useState(null)
  useEffect(() => {
    if (!firebaseReady) return
    let first = true
    return onAuth(u => {
      setFbUid(u ? u.uid : null)
      if (!u) setUser(null) // имя, запомненное браузером, без настоящего входа не показываем
      // новый покупатель по номеру сначала пишет имя — его поставит сама форма входа
      else if (first || u.displayName || u.email) setUser(p => (p?.uid === u.uid && p.name ? p : { ...person(u), name: person(u).name || u.phoneNumber || 'SAKU' }))
      first = false
    })
  }, [])

  // ---- корзина, избранное, оттенки — те же ключи, что у старого сайта ----
  const [cart, setCart] = useState(() => cleanCart(read('saku-cart', {})))
  const [wish, setWish] = useState(() => read('saku-wish', []))
  const [shades, setShades] = useState(() => read('saku-shades', {})) // оттенок помады из шоурума — покажем в корзине и в чеке
  useEffect(() => save('saku-cart', cart), [cart])
  useEffect(() => save('saku-wish', wish), [wish])
  useEffect(() => save('saku-shades', shades), [shades])
  const [added, setAdded] = useState(null) // что только что добавили — для окошка «Товар добавлен»
  const lastAdd = useRef({}) // номер товара → когда добавили (защита от быстрых повторных нажатий)
  const closeAdded = useCallback(() => setAdded(null), [])
  // «В корзину»: первое нажатие кладёт товар, следующие его НЕ дублируют, а открывают корзину.
  // Возвращает true, если открылась корзина.
  const add = (id, shade, n = 1) => {
    if (byId[id]?.out) return false // товара нет в наличии
    const now = Date.now(), newShade = !!shade && shades[id] !== shade
    if (now - (lastAdd.current[id] || 0) < LOCK) return false // спам: то же нажатие в течение секунды не считаем
    if (cart[id] && !newShade) { goCart(); return true }
    lastAdd.current[id] = now
    setCart(c => (c[id] ? c : { ...c, [id]: limit(n) || 1 })) // уже в корзине — меняется только оттенок
    if (shade) setShades(s => ({ ...s, [id]: shade }))
    setAdded({ id, shade, at: now })
    return false
  }
  const setQty = useCallback((id, n) => {
    if (n <= 0) { delete lastAdd.current[id]; setAdded(a => (a && String(a.id) === String(id) ? null : a)) }
    setCart(c => { const r = { ...c }, k = limit(n); if (k) r[id] = k; else delete r[id]; return r })
  }, [])
  const inCart = useMemo(() => ({ cart, shades, setQty }), [cart, shades, setQty])
  const toggleWish = id => setWish(w => (w.includes(id) ? w.filter(x => x !== id) : [...w, id]))
  const cartCount = Object.values(cart).reduce((s, n) => s + n, 0)
  const cartSum = Object.entries(cart).reduce((s, [id, n]) => s + (byId[id]?.out ? 0 : byId[id]?.price || 0) * n, 0)

  // ---- заказы и чеки (пока в браузере; на шаге 5 — в общей базе, статус меняет админ) ----
  const [orders, setOrders] = useState(() => read('saku-orders', []))
  useEffect(() => save('saku-orders', orders), [orders])
  const [bought, setBought] = useState([]) // доставленные заказы вошедшего покупателя
  const [receipt, setReceipt] = useState(null) // null | 'list' | номер заказа в списке
  const onOrder = o => {
    setOrders(list => [o, ...list]); setCart({}); setShades({}); setCartOpen(false); setReceipt(0)
    // отправляем заказ в общую базу — его увидит магазин в админ-панели; если база недоступна, копия остаётся в браузере
    if (cloudOn()) sendOrder(o).then(id => setOrders(list => list.map(x => (x.no === o.no ? { ...x, cloudId: id } : x)))).catch(() => {})
  }
  // статус своих заказов обновляется сам, когда админ его меняет
  useEffect(() => {
    if (!fbUid) { setBought([]); setOrders(list => list.some(x => x.remote) ? list.filter(x => !x.remote) : list); return }
    return watchMyOrders(cloud => { setBought(cloud.filter(o => (o.step || 0) === 3 && Array.isArray(o.pids))); setOrders(list => list.map(x => { const c = cloud.find(y => y.cloudId === x.cloudId || y.no === x.no); return c ? { ...x, cloudId: c.cloudId, step: c.step || 0 } : x }).concat(
      // заказы этого же человека с другого устройства (после выхода убираются); о старых статусах не уведомляем
      cloud.filter(c => Array.isArray(c.items) && !list.some(x => x.cloudId === c.cloudId || x.no === c.no)).map(({ createdAt, uid, ...c }) => ({ ...c, remote: true, seen: c.step || 0 }))
    ).sort((a, b) => new Date(b.at) - new Date(a.at))) }, () => {})
  }, [fbUid])
  const seenOrder = no => setOrders(list => list.map(x => (x.no === no ? { ...x, seen: x.step || 0 } : x)))
  // ---- отзывы о товарах: опубликованные видят все, свои — только сам покупатель ----
  const [prodRevs, setProdRevs] = useState([]), [myRevs, setMyRevs] = useState(null)
  useEffect(() => watchProductReviews(l => { setProdRevs(l); setRatings(l) }, () => {}), [])
  useEffect(() => { setMyRevs(null); if (fbUid) return watchMyProductReviews(setMyRevs, () => {}) }, [fbUid])
  // доставленные товары, на которые ещё нет отзыва (пока список своих отзывов не пришёл — не спрашиваем)
  const toReview = myRevs ? bought.flatMap(o => [...new Set(o.pids)].map(productId => ({ orderId: o.cloudId, productId, no: o.no }))).filter(x => !myRevs.some(r => r.orderId === x.orderId && r.productId === x.productId)) : []

  // ---- каталог: выбранная вкладка и поиск ----
  const [tab, setTab] = useState('all')
  const [q, setQ] = useState('')
  const pickCat = useCallback(k => { setQ(''); setTab(k); scrollTo$('catalog') }, [])

  // ---- открытые окна ----
  const [menu, setMenu] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [bookings, setBookings] = useState(() => read('saku-bookings', []))
  useEffect(() => save('saku-bookings', bookings), [bookings])
  const [cityOpen, setCityOpen] = useState(false)
  const [place, setPlace] = useState(() => { const p = read('saku-place', null); return p?.id === 'me' && p.lat && p.lon ? p : CITIES.find(c => c.id === p?.id) || CITIES[0] }) // город доставки
  useEffect(() => save('saku-place', place), [place])
  const closeCity = useCallback(() => setCityOpen(false), [])
  const [sheet, setSheet] = useState(false)
  const [page, setPage] = useState(null) // about, delivery, privacy…
  const [view, setView] = useState(null) // открытый товар (окно товара)
  const closeView = useCallback(() => setView(null), [])
  const closeMenu = useCallback(() => setMenu(false), [])
  const closeCart = useCallback(() => setCartOpen(false), [])
  const closeSheet = useCallback(() => setSheet(false), [])
  const [cartStart, setCartStart] = useState('cart') // на каком шаге открыть корзину: cart | checkout
  const openCart = () => { setCartStart('cart'); setAdded(null); setCartOpen(true) }
  const goCart = () => { setView(null); setMenu(false); openCart() } // закрываем окно товара и показываем корзину
  const goCheckout = () => { goCart(); if (firebaseReady && !user) needLogin(); else setCartStart('checkout') }
  const [wantOrder, setWantOrder] = useState(false) // нажал «Оформить» без входа — после входа вернём в корзину
  const needLogin = () => { setCartOpen(false); setWantOrder(true); setSheet(true) }
  useEffect(() => { if (user && wantOrder) { setWantOrder(false); setSheet(false); openCart() } }, [user, wantOrder]) // eslint-disable-line react-hooks/exhaustive-deps
  const openProfile = () => { setWantOrder(false); setSheet(true) }

  // ---- отзывы о магазине, которые клиент оставил сам (пока в браузере; на шаге 5 — в Firebase) ----
  const [mine, setMine] = useState(() => read('saku-site-reviews', []))
  useEffect(() => save('saku-site-reviews', mine), [mine])
  const [ratePreset, setRatePreset] = useState(null)
  // опубликованные (проверенные админом) отзывы из общей базы — видят все
  const [approved, setApproved] = useState([])
  useEffect(() => watchApproved(setApproved, () => {}), [])
  const sendRate = async r => {
    let id = null
    if (cloudOn()) {
      try {
        if (!fbUid && !(await signIn())) throw new Error('no-auth') // база требует настоящий вход
        id = await sendReview(r)
      } catch { /* база недоступна — отзыв останется в браузере */ }
    }
    setMine(m => [{ ...r, id }, ...m])
  }

  useReveal([lang])

  return <CartContext.Provider value={inCart}>
    <DropBackground day={day} />
    <BurgerPanel open={menu} onClose={closeMenu} t={t} lang={lang} setLang={setLang} user={user}
      onCat={pickCat} onGo={scrollTo$} onHome={toTop} onCart={openCart} onProfile={openProfile} onPage={setPage} />
    <Header t={t} lang={lang} day={day} onTheme={() => setDay(d => !d)} menuOpen={menu} onMenu={() => setMenu(m => !m)}
      onCat={pickCat} onSale={() => pickCat('sale')} user={user} onProfile={openProfile} onWish={() => pickCat('wish')}
      cartCount={cartCount} cartSum={cartSum} onCart={openCart} q={q} setQ={setQ}
      onSearchGo={() => { setTab('all'); scrollTo$('catalog') }} onPick={setView} place={place} onCity={() => setCityOpen(true)} />
    <main className="wrap">
      <Hero t={t} lang={lang} user={user} onProfile={openProfile} onCat={pickCat} onCatalog={() => scrollTo$('catalog')} onQuiz={() => scrollTo$('quiz')} onAdd={add} />
      <ErrorBoundary small><Carousel3D t={t} onAdd={add} onOpen={setView} /></ErrorBoundary>
      <ErrorBoundary small><Catalog t={t} lang={lang} tab={tab} setTab={setTab} q={q} setQ={setQ} wish={wish} onWish={toggleWish} onAdd={add} onOpen={setView} /></ErrorBoundary>
      <ErrorBoundary small><Showroom t={t} onAdd={add} /></ErrorBoundary>
      <ErrorBoundary small><Quiz t={t} onAdd={add} /></ErrorBoundary>
      <ErrorBoundary small><StoryDeck t={t} lang={lang} onAdd={add} /></ErrorBoundary>
      <ErrorBoundary small><WhyFlips t={t} /></ErrorBoundary>
      {/* свой отзыв, который админ уже опубликовал, показываем один раз — среди настоящих */}
      <Reviews t={t} lang={lang} real={approved} mine={mine.filter(m => !m.id || !approved.some(a => a.id === m.id))}>
        <SiteRating t={t} user={user} onLogin={signIn} mine={mine} preset={ratePreset} onSend={sendRate} />
      </Reviews>
    </main>
    <Footer t={t} onCat={pickCat} onPage={setPage} />

    <ErrorBoundary small><ProductModal p={view} onClose={closeView} onPick={setView} t={t} lang={lang} wished={!!view && wish.includes(view.id)} onWish={toggleWish} onAdd={add} user={user} list={prodRevs} myRevs={myRevs || []} todo={view ? toReview.find(x => x.productId === view.id) : null} bookings={bookings} onBook={b => setBookings(l => [b, ...l.filter(x => x.until > Date.now())])} shade={view ? shades[view.id] : null} /></ErrorBoundary>
    <PageModal page={page} setPage={setPage} t={t} lang={lang} />
    <CartDrawer open={cartOpen} start={cartStart} onClose={closeCart} t={t} lang={lang} cart={cart} shades={shades} setQty={setQty} user={user} onLogin={firebaseReady && !user ? needLogin : null} onOrder={onOrder} place={place} />
    <CityPicker open={cityOpen} place={place} lang={lang} onPick={setPlace} onClose={closeCity} closeLabel={t('close')} />
    <ReceiptModal view={receipt} setView={setReceipt} orders={orders} t={t} lang={lang} toReview={toReview} onReview={id => { setReceipt(null); setView(byId[id]); setTimeout(() => document.getElementById('pdrevs')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 500) }} />
    <ProfileSheet why={wantOrder} open={sheet} onClose={closeSheet} t={t} lang={lang} setLang={setLang} user={user} canSignIn={firebaseReady}
      onSignIn={() => { setSheet(false); signIn() }} onSignOut={signOut} cartCount={cartCount} cartSum={cartSum} wishCount={wish.length}
      ordersCount={orders.length} onOrders={() => setReceipt('list')} onCart={openCart} onWish={() => pickCat('wish')} onQuiz={() => scrollTo$('quiz')}
      onUser={u => setUser({ provider: u.phone ? 'phone' : 'email', ...u })}
      onAdmin={isAdmin(user) ? () => window.open('/admin.html', '_blank') : null} />
    <ErrorBoundary small><Assistant t={t} lang={lang} user={user} cart={{ n: cartCount, sum: cartSum }} orders={orders} onOpen={setView} onAdd={add} /></ErrorBoundary>
    <OrderToast orders={orders} lang={lang} closeLabel={t('close')} onSeen={seenOrder} onOpen={i => { setCartOpen(false); setView(null); setReceipt(i) }} />
    {!cartOpen && !sheet && <AddToast added={added} t={t} sum={cartSum} onCheckout={goCheckout} onCart={goCart} onClose={closeAdded} />}
    <ReviewAsk todo={toReview} user={user} lang={lang} t={t} />
    <RatePrompt t={t} mineCount={mine.length} onPick={n => { setRatePreset({ n }); document.getElementById('rate')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }} />
    <BottomNav t={t} user={user} cartCount={cartCount} onHome={toTop}
      onCatalog={() => scrollTo$('catalog')} onReviews={() => scrollTo$('best')} onCart={openCart} onProfile={openProfile} />
  </CartContext.Provider>
}
