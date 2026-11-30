// Работа с общей базой Firestore: отзывы о магазине и заказы.
// Если база ещё не включена или нет интернета — функции тихо возвращают ошибку,
// а сайт продолжает работать с копией в браузере (localStorage).
import { db, auth } from '../firebase.js'
import { START_PROMOS } from './store.js'
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore'

// Администратор магазина — только этот Google-аккаунт может открыть админ-панель.
// (Та же почта записана в правилах базы firestore.rules — проверка идёт и на сервере.)
export const ADMIN_EMAIL = 'karamoldoevasakush08@gmail.com'
export const isAdmin = user => !!user && String(user.email || '').toLowerCase() === ADMIN_EMAIL

export const cloudOn = () => !!db
const uid = () => auth?.currentUser?.uid || null

// ---------- отзывы о магазине ----------
// новый отзыв сначала «на проверке» (pending); админ публикует (approved) или скрывает (hidden)
export async function sendReview(r) {
  if (!db || !uid()) throw new Error('no-auth')
  const ref = await addDoc(collection(db, 'reviews'), { name: r.name, photo: r.photo || '', stars: r.stars, text: r.text || '', uid: uid(), status: 'pending', at: serverTimestamp() })
  return ref.id
}
// опубликованные отзывы — видят все
export function watchApproved(cb, onErr) {
  if (!db) return () => {}
  // сортируем сами, в браузере — так базе не нужен отдельный «составной индекс»
  return onSnapshot(query(collection(db, 'reviews'), where('status', '==', 'approved')),
    s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.at?.seconds || 0) - (a.at?.seconds || 0))), onErr)
}
// для админа — все отзывы
export function watchAllReviews(cb, onErr) {
  if (!db) return () => {}
  return onSnapshot(query(collection(db, 'reviews'), orderBy('at', 'desc')), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), onErr)
}
export const setReviewStatus = (id, status) => updateDoc(doc(db, 'reviews', id), { status })
export const removeReview = id => deleteDoc(doc(db, 'reviews', id))

// ---------- заказы ----------
// заказ сохраняется в базу, чтобы магазин его увидел; покупатель без входа тоже может заказать
export async function sendOrder(o) {
  if (!db) throw new Error('no-db')
  const ref = await addDoc(collection(db, 'orders'), { ...o, uid: uid(), step: 0, createdAt: serverTimestamp() })
  return ref.id
}
// свои заказы (если вошёл) — статус обновляется сам, когда админ его меняет
export function watchMyOrders(cb, onErr) {
  if (!db || !uid()) return () => {}
  return onSnapshot(query(collection(db, 'orders'), where('uid', '==', uid())), s => cb(s.docs.map(d => ({ cloudId: d.id, ...d.data() }))), onErr)
}
// для админа — все заказы, новые сверху
export function watchAllOrders(cb, onErr) {
  if (!db) return () => {}
  return onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), s => cb(s.docs.map(d => ({ cloudId: d.id, ...d.data() }))), onErr)
}
// Статус лежит ещё и отдельно, без имени, телефона и адреса: его видит и тот, кто заказал без входа (по номеру документа)
const putStatus = (id, step) => setDoc(doc(db, 'orderStatus', id), { step, at: serverTimestamp() })
export async function setOrderStep(id, step) {
  await updateDoc(doc(db, 'orders', id), { step })
  await putStatus(id, step).catch(() => {})
}
// админка один раз за сеанс выравнивает статусы заказов, изменённых раньше
const synced = {}
export function syncOrderStatus(orders) {
  for (const o of orders.slice(0, 40)) if (o.step > 0 && synced[o.cloudId] !== o.step) { synced[o.cloudId] = o.step; putStatus(o.cloudId, o.step).catch(() => {}) }
}
// клиент следит за статусом своих заказов: cb(номер документа, шаг)
export function watchOrderStatus(ids, cb) {
  if (!db) return () => {}
  const off = ids.map(id => onSnapshot(doc(db, 'orderStatus', id), s => { if (s.exists()) cb(id, s.data().step || 0) }, () => {}))
  return () => off.forEach(f => f())
}
export const removeOrder = async id => { await deleteDoc(doc(db, 'orders', id)); await deleteDoc(doc(db, 'orderStatus', id)).catch(() => {}) } // только админ (например, тестовый или ошибочный заказ)

// ---------- цены, акции и наличие (меняет только админ, читают все) ----------
export function watchShop(cb, onErr) {
  if (!db) return () => {}
  return onSnapshot(doc(db, 'shop', 'config'), s => cb(s.exists() ? s.data() : null), onErr)
}
export async function saveShop(c) {
  if (!db) throw new Error('no-db')
  // промокоды отправляем, только если их меняли: так прежние правила базы тоже разрешают сохранить цены
  const promos = JSON.stringify(c.promos) === JSON.stringify(START_PROMOS) ? {} : { promos: c.promos }
  await setDoc(doc(db, 'shop', 'config'), { saleOn: c.saleOn, saleEnd: c.saleEnd, items: c.items, ...promos, updatedAt: serverTimestamp() })
}

// ---------- товары (правки админа; читают все) ----------
export function watchProducts(cb, onErr) {
  if (!db) return () => {}
  return onSnapshot(collection(db, 'products'), s => cb(s.docs.map(d => d.data())), onErr)
}
export const saveProduct = p => setDoc(doc(db, 'products', String(p.id)), { ...p, updatedAt: serverTimestamp() })
export const dropProduct = id => deleteDoc(doc(db, 'products', String(id)))

// ---------- бронь: товар откладывают на 24 часа ----------
export async function sendBooking(b) {
  if (!db) throw new Error('no-db')
  const ref = await addDoc(collection(db, 'bookings'), { productId: b.productId, product: b.product, qty: b.qty, name: b.name, phone: b.phone, until: b.until, uid: uid(), status: 'new', createdAt: serverTimestamp() })
  return ref.id
}
export function watchAllBookings(cb, onErr) {
  if (!db) return () => {}
  return onSnapshot(query(collection(db, 'bookings'), orderBy('createdAt', 'desc')), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), onErr)
}
export const setBookingStatus = (id, status) => updateDoc(doc(db, 'bookings', id), { status })
export const removeBooking = id => deleteDoc(doc(db, 'bookings', id))

// ---------- отзывы о товарах (только от тех, кому товар доставлен) ----------
// номер документа = заказ + товар, поэтому второй отзыв на ту же покупку база не примет
export async function sendProductReview(r) {
  if (!db || !uid()) throw new Error('no-auth')
  await setDoc(doc(db, 'productReviews', r.orderId + '_' + r.productId), { orderId: r.orderId, productId: r.productId, product: String(r.product || '').slice(0, 80), name: String(r.name || '').slice(0, 80), photo: String(r.photo || '').slice(0, 500), stars: r.stars, text: String(r.text || '').slice(0, 600), uid: uid(), status: 'pending', at: serverTimestamp() })
}
const newest = s => s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.at?.seconds || 0) - (a.at?.seconds || 0))
export function watchProductReviews(cb, onErr) {
  if (!db) return () => {}
  return onSnapshot(query(collection(db, 'productReviews'), where('status', '==', 'approved')), s => cb(newest(s)), onErr)
}
export function watchMyProductReviews(cb, onErr) {
  if (!db || !uid()) return () => {}
  return onSnapshot(query(collection(db, 'productReviews'), where('uid', '==', uid())), s => cb(newest(s)), onErr)
}
export function watchAllProductReviews(cb, onErr) {
  if (!db) return () => {}
  return onSnapshot(collection(db, 'productReviews'), s => cb(newest(s)), onErr)
}
export const setProductReviewStatus = (id, status) => updateDoc(doc(db, 'productReviews', id), { status })
export const removeProductReview = id => deleteDoc(doc(db, 'productReviews', id))
