import { useEffect, useMemo, useState } from 'react'
import { PRODUCTS, CATS, fmt, snapshot, hiddenProducts, useShop, setShop, saleActive, promoCode, promoOk } from '../lux/store.js'
import { saveShop, saveProduct, dropProduct } from '../lux/cloud.js'
import { isSeed } from '../products.js'
import Editor from './Editor.jsx'
import { dict } from '../data.js'
import { waiting, when } from './time.js'

// Управление магазином: раздел «Акции» (скидки и дата конца) и «Товары» (цена, наличие).
// Сначала всё меняется в черновике; покупатели видят новое только после кнопки «Сохранить».
const pct = it => (it.sale > 0 && it.sale < it.base ? Math.round((1 - it.sale / it.base) * 100) : 0)
const withPct = (base, p) => Math.max(1, Math.round(base * (1 - p / 100)))
const toDay = ms => new Date(ms + 6 * 3600e3).toISOString().slice(0, 10) // дата по Бишкеку
const fromDay = s => Date.parse(s + 'T23:59:59+06:00')

// Черновик: один на все разделы, чтобы изменения не терялись при переходе
export function useDraft() {
  const ver = useShop()
  const live = useMemo(snapshot, [ver]) // eslint-disable-line react-hooks/exhaustive-deps
  const [d, setD] = useState(null), [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  const cur = d || live
  const diff = (d ? PRODUCTS.filter(p => d.items[p.id] && JSON.stringify(d.items[p.id]) !== JSON.stringify(live.items[p.id])).length : 0)
    + (d && JSON.stringify(d.promos) !== JSON.stringify(live.promos) ? 1 : 0)
    + (d && (d.saleOn !== live.saleOn || d.saleEnd !== live.saleEnd) ? 1 : 0)
  useEffect(() => {
    if (!diff) return
    const f = e => e.preventDefault() // закрывают вкладку с несохранёнными изменениями — браузер переспросит
    addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f)
  }, [diff])
  const setItem = (id, x) => { setMsg(''); setD({ ...cur, items: { ...cur.items, [id]: { ...cur.items[id], ...x } } }) }
  const setSale = x => { setMsg(''); setD({ ...cur, ...x }) }
  const save = async () => {
    if (cur.saleOn && !(cur.saleEnd > Date.now())) { setMsg('Дата конца акции уже прошла. Выберите новую или выключите акцию.'); return }
    if (cur.promos.some(p => !promoOk(p.code))) { setMsg('Промокод: от 3 до 16 букв и цифр, без пробелов.'); return }
    if (new Set(cur.promos.map(p => p.code)).size !== cur.promos.length) { setMsg('Два промокода с одинаковым словом. Измените один из них.'); return }
    setBusy(true)
    try { await saveShop({ ...cur, items: { ...live.items, ...cur.items } }); setShop(cur); setD(null); setMsg('') } catch (e) {
      setMsg(e?.code === 'permission-denied' ? 'База не разрешила сохранить: новые правила защиты ещё не опубликованы в Firebase.' : 'Не получилось сохранить. Проверьте интернет и попробуйте ещё раз.')
    }
    setBusy(false)
  }
  return { cur, diff, busy, msg, setItem, setSale, save, reset: () => { setD(null); setMsg('') } }
}

// Полоска внизу: «Есть несохранённые изменения»
export function SaveBar({ dr }) {
  if (!dr.diff) return null
  return <div className="savebar" role="status"><div><b>Не сохранено изменений: {dr.diff}</b><small>{dr.msg || 'Покупатели пока видят прежние цены.'}</small></div>
    <button className="btn ghost" disabled={dr.busy} onClick={dr.reset}>Отменить</button><button className="btn" disabled={dr.busy} onClick={dr.save}>{dr.busy ? 'Сохраняю…' : 'Сохранить'}</button></div>
}

// Поле с числом: принимает только целое в разрешённых пределах
function Num({ value, min, max, onChange, label }) {
  const [s, setS] = useState(String(value))
  useEffect(() => setS(String(value)), [value])
  const ok = v => /^\d+$/.test(v) && +v >= min && +v <= max
  return <input className={'num' + (ok(s) ? '' : ' bad')} inputMode="numeric" value={s} aria-label={label} aria-invalid={!ok(s)}
    onChange={e => { const v = e.target.value.trim(); setS(v); if (ok(v)) onChange(+v) }} onBlur={() => { if (!ok(s)) setS(String(value)) }} />
}
const Toggle = ({ on, label, onClick }) => <button className={'tg' + (on ? ' on' : '')} role="switch" aria-checked={on} aria-label={label} onClick={onClick} />
const Pic = ({ p }) => <span className="ph" style={{ '--c1': p.c1, '--c2': p.c2 }}>{p.img ? <img src={p.img} alt="" /> : p.name[0]}</span>

// Промокоды: слово, процент, включён или нет. Первый включённый показан в подвале сайта на золотом билете
function Promos({ dr }) {
  const { cur, setSale } = dr, set = (i, x) => setSale({ promos: cur.promos.map((p, k) => (k === i ? { ...p, ...x } : p)) })
  return <section className="panel promos"><div className="pt"><h2>Промокоды</h2>{cur.promos.length < 20 && <button className="link" onClick={() => setSale({ promos: [...cur.promos, { code: '', off: 10, on: false }] })}>+ Добавить</button>}</div>
    {cur.promos.map((p, i) => <div className="row" key={i}>
      <input className={'code' + (promoOk(p.code) ? '' : ' bad')} value={p.code} maxLength={16} placeholder="СЛОВО" aria-label="Промокод" onChange={e => set(i, { code: promoCode(e.target.value) })} />
      <span className="pc"><Num value={p.off} min={1} max={50} label={`Скидка по промокоду ${p.code}, %`} onChange={v => set(i, { off: v })} /> %</span>
      <label className="stock">{p.on ? 'Действует' : 'Выключен'}<Toggle on={p.on} label={`Промокод ${p.code}`} onClick={() => set(i, { on: !p.on })} /></label>
      <button className="link" onClick={() => setSale({ promos: cur.promos.filter((_, k) => k !== i) })}>Убрать</button></div>)}
    {!cur.promos.length && <p className="none">Промокодов нет, билет в подвале сайта скрыт.</p>}
    <p className="note">Первый действующий промокод показан внизу сайта. Он складывается со скидкой на товар, поэтому больше 50% поставить нельзя.</p></section>
}

// ---------- Акции ----------
export function Sales({ dr }) {
  const { cur, setItem, setSale } = dr
  const [q, setQ] = useState(''), [f, setF] = useState('all')
  const list = PRODUCTS.filter(p => cur.items[p.id]).filter(p => (f === 'all' || (f === 'on' ? pct(cur.items[p.id]) > 0 : p.cat === f)) && p.name.toLowerCase().includes(q.trim().toLowerCase()))
  const n = PRODUCTS.filter(p => cur.items[p.id] && pct(cur.items[p.id]) > 0).length, left = cur.saleEnd - Date.now()
  return <>
    <section className="panel salehead">
      <div className="set"><Toggle on={cur.saleOn} label="Акция на сайте" onClick={() => setSale({ saleOn: !cur.saleOn })} /><div><b>{cur.saleOn ? (left > 0 ? 'Акция включена' : 'Акция закончилась') : 'Акция выключена'}</b>
        <small>{cur.saleOn && left > 0 ? `Осталось ${waiting(new Date(Date.now() - left))}, товаров со скидкой: ${n}` : 'Покупатели видят обычные цены, без скидок и таймера.'}</small></div></div>
      <label className="set">Последний день<input type="date" value={toDay(cur.saleEnd)} min={toDay(Date.now())} onChange={e => e.target.value && setSale({ saleEnd: fromDay(e.target.value) })} /><small>до {when(new Date(cur.saleEnd))}</small></label>
    </section>
    <Promos dr={dr} />
    <p className="note">Когда акция закончится, бирки, таймер и скидки исчезнут сами, а цена станет обычной. Обычная цена должна быть настоящей: той, по которой товар продаётся без скидки.</p>
    <div className="tools"><div className="chips">{[['all', 'Все'], ['on', `Со скидкой ${n}`], ...CATS.map(k => [k, dict.ru[k]])].map(([k, l]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}</button>)}</div>
      <input placeholder="Поиск товара" value={q} onChange={e => setQ(e.target.value)} /></div>
    <section className="panel">{list.map((p, i) => {
      const it = cur.items[p.id], x = pct(it)
      return <div className="row prow" key={p.id} style={{ '--i': Math.min(i, 12) }}><Pic p={p} /><span><b>{p.name}</b><small>{x ? <><s>{fmt(it.base)}</s> → <b className="red">{fmt(it.sale)} сом</b></> : `${fmt(it.base)} сом`}</small></span>
        {x ? <span className="pc"><Num value={x} min={1} max={90} label={`Скидка на ${p.name}, %`} onChange={v => setItem(p.id, { sale: withPct(it.base, v) })} /> %</span> : null}
        <Toggle on={x > 0} label={`Скидка на ${p.name}`} onClick={() => setItem(p.id, { sale: x ? 0 : withPct(it.base, 10) })} /></div>
    })}{!list.length && <p className="none">Ничего не нашлось.</p>}</section>
  </>
}

// ---------- Товары: добавить, изменить, удалить, цена и наличие (по 10 на странице) ----------
const PER = 10
export function Products({ dr }) {
  const { cur, setItem } = dr
  const [c, setC] = useState('all'), [q, setQ] = useState(''), [pg, setPg] = useState(1), [ed, setEd] = useState(null), [msg, setMsg] = useState('')
  const all = PRODUCTS.filter(p => cur.items[p.id])
  const list = all.filter(p => (c === 'all' || (c === 'out' ? cur.items[p.id].out : p.cat === c)) && p.name.toLowerCase().includes(q.trim().toLowerCase()))
  const out = all.filter(p => cur.items[p.id].out).length, pages = Math.max(1, Math.ceil(list.length / PER)), page = Math.min(pg, pages)
  const del = async p => {
    if (!confirm(`Удалить товар «${p.name}»? Он пропадёт с сайта.`)) return
    // товар из начального каталога помечаем скрытым, добавленный админом удаляем из базы
    try { await (isSeed(p.id) ? saveProduct({ id: p.id, hidden: true }) : dropProduct(p.id)); setMsg(`Товар «${p.name}» удалён с сайта.`) } catch (e) { setMsg(e?.code === 'permission-denied' ? 'База не разрешила: новые правила защиты ещё не опубликованы в Firebase.' : 'Не получилось удалить. Проверьте интернет.') }
  }
  const gone = hiddenProducts()
  const back = async p => { try { await dropProduct(p.id); setMsg(`Товар «${p.name}» снова на сайте.`) } catch { setMsg('Не получилось вернуть. Проверьте доступ и интернет.') } }
  return <>
    <div className="tools"><div className="chips">{[['all', `Все ${all.length}`], ...(out ? [['out', `Нет в наличии ${out}`]] : []), ...CATS.map(k => [k, dict.ru[k]])].map(([k, l]) => <button key={k} className={c === k ? 'on' : ''} onClick={() => { setC(k); setPg(1) }}>{l}</button>)}</div>
      <input placeholder="Поиск товара" value={q} onChange={e => { setQ(e.target.value); setPg(1) }} /><button className="btn" onClick={() => { setMsg(''); setEd({}) }}>+ Добавить товар</button></div>
    {msg && <div className="okmsg" role="status">{msg}</div>}
    <p className="note">Здесь обычная цена, без скидки. Скидку ставьте в разделе «Акции».{saleActive() ? '' : ' Сейчас акции на сайте нет.'}</p>
    <section className="panel">{list.slice((page - 1) * PER, page * PER).map((p, i) => {
      const it = cur.items[p.id], x = pct(it)
      return <div className={'row prow' + (it.out ? ' isout' : '')} key={p.id} style={{ '--i': i }}><Pic p={p} /><span><b>{p.name}</b><small>{dict.ru[p.cat]}{p.rating ? ` · ★ ${p.rating}` : ' · новинка'}{x ? ` · со скидкой ${fmt(it.sale)} сом` : ''}</small>
        <span className="rowa"><button className="link" onClick={() => { setMsg(''); setEd({ ...p, base: it.base }) }}>Изменить</button><button className="link" onClick={() => del(p)}>Удалить</button></span></span>
        <span className="pc"><Num value={it.base} min={1} max={1000000} label={`Цена ${p.name}`} onChange={v => setItem(p.id, { base: v, sale: x ? withPct(v, x) : 0 })} /> сом</span>
        <label className="stock">{it.out ? 'Нет' : 'В наличии'}<Toggle on={!it.out} label={`${p.name} в наличии`} onClick={() => setItem(p.id, { out: !it.out })} /></label></div>
    })}{!list.length && <p className="none">Ничего не нашлось.</p>}</section>
    {pages > 1 && <nav className="pager" aria-label="Страницы">{Array.from({ length: pages }, (_, i) => <button key={i} className={page === i + 1 ? 'on' : ''} aria-current={page === i + 1 ? 'page' : undefined} onClick={() => setPg(i + 1)}>{i + 1}</button>)}</nav>}
    {gone.length > 0 && <section className="panel gone"><h2>Удалённые</h2>{gone.map(p => <div className="row" key={p.id}><span>{p.name}</span><button className="link" onClick={() => back(p)}>Вернуть</button></div>)}</section>}
    {ed && <Editor key={ed.id || 'new'} p={ed} onClose={() => setEd(null)} onDone={m => { setEd(null); setMsg(m) }} />}
  </>
}
