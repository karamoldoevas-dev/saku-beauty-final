import { useEffect } from 'react'

// Блоки с классом .rv плавно появляются, когда до них долистали (один раз).
export default function useReveal(deps = []) {
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12 })
    document.querySelectorAll('.rv:not(.in)').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
}
