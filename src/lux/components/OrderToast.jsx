// Уведомление: магазин изменил статус заказа. Показывается и сразу, и при следующем заходе на сайт,
// пока клиент его не закроет или не откроет заказ (тогда у заказа запоминается seen — последний увиденный статус).
const T = {
  ru: { t: ['', 'Магазин собирает ваш заказ', 'Ваш заказ в пути', 'Ваш заказ доставлен'], p: ['', 'Мы сообщим, когда он поедет к вам.', 'Курьер уже везёт его к вам.', 'Спасибо за покупку!'], no: 'Заказ', open: 'Посмотреть' },
  kg: { t: ['', 'Дүкөн заказыңызды чогултуп жатат', 'Заказыңыз жолдо', 'Заказыңыз жеткирилди'], p: ['', 'Жолго чыкканда кабар беребиз.', 'Курьер сизге алып баратат.', 'Сатып алганыңызга рахмат!'], no: 'Заказ', open: 'Көрүү' },
  en: { t: ['', 'The store is packing your order', 'Your order is on the way', 'Your order is delivered'], p: ['', 'We will tell you when it ships.', 'The courier is bringing it to you.', 'Thank you for your purchase!'], no: 'Order', open: 'View' },
}
const ICON = [null, <><path d="M21 8 12 3 3 8v8l9 5 9-5Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>, <><path d="M3 5h11v11H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>, <path d="M20 6 9 17l-5-5" />]
export const isNews = o => (o.step || 0) > (o.seen || 0)

export default function OrderToast({ orders, lang, onOpen, onSeen, closeLabel }) {
  const l = T[lang], i = orders.findIndex(isNews), o = orders[i]
  if (!o) return null
  const s = Math.min(3, o.step)
  return (
    <div className="otoast" role="status" key={o.no + s}>
      <span className="oi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICON[s]}</svg></span>
      <div><b>{l.t[s]}</b><p>{l.no} {o.no}. {l.p[s]}</p><button onClick={() => { onSeen(o.no); onOpen(i) }}>{l.open}</button></div>
      <button className="x" aria-label={closeLabel} onClick={() => onSeen(o.no)}>✕</button>
    </div>
  )
}
