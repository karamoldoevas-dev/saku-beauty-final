// Настоящий вход через Google (Firebase Authentication) и общая база данных (Cloud Firestore).
// Ключи берутся из файла .env.local (см. .env.example) — в коде их нет.
// Если ключей нет — сайт работает как раньше, в демо-режиме.
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendPasswordResetEmail, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseReady = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId)

// у админки свой отдельный вход: если на сайте войти другим аккаунтом, из админки не выбросит (и наоборот)
const onAdminPage = typeof location !== 'undefined' && location.pathname.includes('/admin')
const app = firebaseReady ? (onAdminPage ? initializeApp(config, 'saku-admin') : initializeApp(config)) : null
export const auth = app ? getAuth(app) : null
export const db = app ? getFirestore(app) : null // база: отзывы о магазине и заказы

// Открывает окно Google и возвращает имя, почту и фото настоящего аккаунта
export async function googleSignIn() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  const { user } = await signInWithPopup(auth, provider)
  return { name: user.displayName || user.email.split('@')[0], email: user.email, photo: user.photoURL, uid: user.uid }
}

// Вход и регистрация по почте и паролю
export const person = u => ({ name: u.displayName || (u.email || '').split('@')[0], email: u.email || '', phone: u.phoneNumber || '', photo: u.photoURL, uid: u.uid })
export async function emailSignUp(name, email, pass) {
  const { user } = await createUserWithEmailAndPassword(auth, email, pass)
  await updateProfile(user, { displayName: name })
  return { ...person(user), name }
}
export const emailSignIn = async (email, pass) => person((await signInWithEmailAndPassword(auth, email, pass)).user)
export const emailReset = email => sendPasswordResetEmail(auth, email)

// Вход по номеру: Firebase сам отправляет SMS и проверяет код; невидимая капча защищает от роботов.
// На компьютере разработчика (localhost) капча недоступна, поэтому там работают только тестовые номера из консоли Firebase.
let captcha = null
export async function phoneCode(phone, el, lang) {
  auth.languageCode = lang === 'kg' ? 'ky' : lang
  if (import.meta.env.DEV) auth.settings.appVerificationDisabledForTesting = true
  try { captcha?.clear() } catch { /* прошлая капча уже убрана */ }
  const spot = el.appendChild(document.createElement('div'))
  captcha = new RecaptchaVerifier(auth, spot, { size: 'invisible' })
  const res = await signInWithPhoneNumber(auth, phone, captcha)
  return { check: async code => person((await res.confirm(code)).user) }
}
export const phoneName = name => updateProfile(auth.currentUser, { displayName: name })

export function firebaseSignOut() {
  if (auth) signOut(auth).catch(() => {})
}

// следим, вошёл ли человек в Firebase (нужно, чтобы база знала, кто пишет отзыв или заказ)
export const onAuth = cb => (auth ? onAuthStateChanged(auth, cb) : () => {})
