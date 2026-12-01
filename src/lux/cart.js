import { createContext, useContext } from 'react'

// Корзина, доступная любой кнопке «В корзину» на сайте (React Context — не нужно передавать через все компоненты).
export const MAX_QTY = 10 // больше 10 штук одного товара положить нельзя
export const LOCK = 1000 // мс: случайные быстрые нажатия сразу после добавления не считаются
export const limit = n => Math.min(MAX_QTY, Math.max(0, Math.floor(+n) || 0))
// корзина из памяти браузера: раньше товар мог накопиться от лишних нажатий — приводим к лимиту
export const cleanCart = c => Object.fromEntries(Object.entries(c || {}).map(([id, n]) => [id, limit(n)]).filter(([, n]) => n > 0))

export const CartContext = createContext({ cart: {}, shades: {}, setQty: () => {} })
export const useCart = () => useContext(CartContext)
