import { Component } from 'react'

// Error Boundary: если какой-то блок сломался, вместо белого экрана — понятное сообщение.
// with small — сломалась только часть страницы, остальное продолжает работать.
const T = {
  ru: ['Что-то пошло не так', 'Этот блок не загрузился. Обновите страницу, корзина сохранится.', 'Обновить'],
  kg: ['Бир нерсе туура эмес болду', 'Бул бөлүк жүктөлгөн жок. Баракты жаңыртыңыз, себет сакталат.', 'Жаңыртуу'],
  en: ['Something went wrong', 'This part did not load. Refresh the page, your cart is saved.', 'Refresh'],
}
export default class ErrorBoundary extends Component {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch(e, info) { console.error('SAKU:', e, info?.componentStack) }
  render() {
    if (!this.state.bad) return this.props.children
    const t = T[document.documentElement.lang === 'ky' ? 'kg' : document.documentElement.lang] || T.ru
    return <div role="alert" className={'ebox' + (this.props.small ? ' small' : '')}><h2>{t[0]}</h2><p>{t[1]}</p><button className="mag gold" onClick={() => location.reload()}>{t[2]}</button></div>
  }
}
