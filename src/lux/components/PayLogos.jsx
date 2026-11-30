// Логотипы оплаты: корзина и подвал. Сами картинки — в public/pay
const F = { mbank: ['mbank.png'], optima: ['optima.png'], elcart: ['elcart.png'], card: ['visa.svg', 'mastercard.svg'], cash: ['cash.webp'] }
const NAME = { 'mbank.png': 'MBank', 'optima.png': 'Optima Bank', 'elcart.png': 'Элкарт', 'visa.svg': 'Visa', 'mastercard.svg': 'Mastercard' }
const img = (f, alt) => <img key={f} src={'/pay/' + f} alt={alt} loading="lazy" decoding="async" />

// значок способа оплаты в корзине; название написано рядом, поэтому картинка без подписи
export const PayIcon = ({ k }) => <i className={'plogo p-' + k}>{F[k].map(f => img(f, ''))}</i>

// ряд логотипов в подвале
export default function PayLogos({ t }) {
  return <div className="fpay rv"><span>{t('fPay')}</span><ul>{Object.values(F).flat().filter(f => f !== 'cash.webp').map(f => <li key={f} className={'fp-' + f.split('.')[0]}>{img(f, NAME[f])}</li>)}</ul></div>
}
