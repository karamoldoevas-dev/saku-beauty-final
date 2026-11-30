import { useEffect, useRef } from 'react'
import { pages, UPDATED } from '../../legal.js'
import { EXTRA_PAGES } from '../i18n-more.js'

// Окно-страница (О нас, Доставка, Возврат, Политика…): слева меню страниц, справа текст.
// Тексты правил — из src/legal.js (те же, что на старом сайте), остальные — из EXTRA_PAGES. Всё на 3 языках.
const ORDER = ['about', 'partners', 'delivery', 'returns', 'help', 'contacts', 'privacy', 'terms', 'cookies', 'requisites']
const LEGAL = ['privacy', 'terms', 'cookies', 'requisites'], BUY = ['delivery', 'returns']

export default function PageModal({ page, setPage, t, lang }) {
  const body = useRef(null)
  useEffect(() => { if (body.current) body.current.scrollTop = 0 }, [page])
  useEffect(() => {
    if (!page) return
    const esc = e => e.key === 'Escape' && setPage(null)
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [page, setPage])
  const src = page && (pages[page]?.[lang] || EXTRA_PAGES[page]?.[lang])
  const date = new Date(UPDATED).toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'kg' ? 'ky-KG' : 'ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div className={'pg' + (page ? ' on' : '')} role="dialog" aria-modal="true" aria-hidden={!page} onClick={e => { if (e.target === e.currentTarget) setPage(null) }}>
      <div className="pgbox">
        <aside className="pgnav"><div className="logo">SAKU<small>BEAUTY</small></div>
          {ORDER.map(k => <button key={k} className={k === page ? 'on' : ''} onClick={() => setPage(k)}>{t('pgNames')[k]}</button>)}</aside>
        <article className="pgbody" ref={body}><button className="pgx" aria-label={t('close')} onClick={() => setPage(null)}>✕</button>
          {src && <>
            <div className="k">{LEGAL.includes(page) ? t('pgLegal') : BUY.includes(page) ? t('pgBuyers') : t('pgCompany')}</div>
            <h2>{src.title}</h2>
            <div className="pgupd">{pages[page] ? `${t('pgUpd')} ${date}` : ''}</div>
            <div>{src.blocks.map((b, i) => <div key={i}><h3>{b.h}</h3>{b.p.map((x, j) => <p key={j}>{x}</p>)}</div>)}
              {src.note && <div className="note">{src.note}</div>}</div>
          </>}
        </article>
      </div>
    </div>
  )
}
