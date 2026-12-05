import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

// useLayoutEffect warns during server rendering
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Layout of a horizontal row of equal round thumbnails.
 * - all thumbnails fit with a normal gap: normal gap
 * - they fit with a tighter gap: the gap shrinks (no scroll for a few pixels)
 * - they do not fit: the gap is chosen so the last visible thumbnail is cut in half
 *   at the edge, which reads as "there is more, scroll"
 * Also tells whether content is hidden on the left / right, for the fades.
 * The scrollbar is hidden, so a mouse wheel over the row scrolls it sideways;
 * at either end the wheel scrolls the page again.
 */
export function useSwatchRow(count, { item = 40, gap = 8, minGap = 4, peek = 0.5 } = {}) {
  const ref = useRef(null)
  const [rowGap, setRowGap] = useState(gap)
  const [edges, setEdges] = useState({ start: false, end: false })

  const updateEdges = useCallback(() => {
    const el = ref.current
    if (!el) return
    const start = el.scrollLeft > 1
    const end = el.scrollWidth - el.clientWidth - el.scrollLeft > 1
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
  }, [])

  const updateGap = useCallback(() => {
    const el = ref.current
    if (!el || count < 2) return
    const style = getComputedStyle(el)
    const padStart = parseFloat(style.paddingLeft) || 0
    const padEnd = parseFloat(style.paddingRight) || 0
    const inner = el.clientWidth - padStart - padEnd
    const needed = (g) => count * item + (count - 1) * g

    let next = gap
    if (needed(gap) <= inner) {
      next = gap
    } else if (needed(minGap) <= inner) {
      next = Math.floor((inner - count * item) / (count - 1))
    } else {
      // k whole thumbnails, k gaps and half of the next one end exactly at the row edge
      const visible = el.clientWidth - padStart
      const gapFor = (k) => (visible - peek * item - k * item) / k
      const base = Math.max(1, Math.floor((visible - peek * item) / (item + gap)))
      const candidates = [base, base + 1].filter((k) => gapFor(k) >= minGap)
      const k = candidates.sort((a, b) => Math.abs(gapFor(a) - gap) - Math.abs(gapFor(b) - gap))[0] ?? base
      next = Math.max(minGap, gapFor(k))
    }
    setRowGap((prev) => (Math.abs(prev - next) < 0.5 ? prev : next))
  }, [count, item, gap, minGap, peek])

  useIsomorphicLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    updateGap()
    updateEdges()
    const handleWheel = (e) => {
      // trackpads already scroll sideways
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return
      const max = el.scrollWidth - el.clientWidth
      if (max <= 1) return
      const atStart = el.scrollLeft <= 0
      const atEnd = el.scrollLeft >= max - 1
      if ((e.deltaY < 0 && atStart) || (e.deltaY > 0 && atEnd)) return
      e.preventDefault()
      el.scrollLeft = Math.max(0, Math.min(max, el.scrollLeft + e.deltaY))
    }

    el.addEventListener('scroll', updateEdges, { passive: true })
    el.addEventListener('wheel', handleWheel, { passive: false })
    const observer = new ResizeObserver(() => {
      updateGap()
      updateEdges()
    })
    observer.observe(el)
    return () => {
      el.removeEventListener('scroll', updateEdges)
      el.removeEventListener('wheel', handleWheel)
      observer.disconnect()
    }
  }, [updateGap, updateEdges])

  // a new gap changes the scroll width
  useIsomorphicLayoutEffect(updateEdges, [rowGap, updateEdges])

  return { ref, gap: rowGap, edges }
}
