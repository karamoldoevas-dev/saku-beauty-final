// «Почему выбирают нас»: 4 карточки с фото, при наведении переворачиваются — на обороте подробности
const PICS = ['silk-cleansing-milk', 'rose-dew-serum', 'promo-box', 'promo-gift']
const ICONS = [
  <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z" /><path d="M2 21c0-3 1.9-5.4 5.2-6" /></>,
  <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
  <><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38A1 1 0 0 0 17.52 9H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></>,
  <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" /></>,
]

export default function WhyFlips({ t }) {
  return (
    <section className="sec">
      <div className="sh rv"><small>{t('whyKick')}</small><h2>{t('whyTitle')}</h2><p>{t('whyText')}</p></div>
      <div className="flips">
        {t('why').map(([a, b, c, d], k) => (
          <div className="flip rv" key={k}><div className="in">
            <div className="f"><img src={`/photos/${PICS[k]}.jpg`} alt="" /><span>0{k + 1}</span>
              <i className="ic"><svg className="i" viewBox="0 0 24 24">{ICONS[k]}</svg></i>
              <div className="tx"><h3>{a}</h3><small>{b}</small></div><em className="hint">{t('hover')}</em></div>
            <div className="b"><h3>{c}</h3><p>{d}</p></div>
          </div></div>
        ))}
      </div>
    </section>
  )
}
