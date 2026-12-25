import { useLayoutEffect, useState } from 'react'
import useReducedMotion from '../home/useReducedMotion'

const unit = (value) => Math.min(1, Math.max(0, value))

// The text stays in normal document flow. The next photo sweeps in as the
// seam between two chapters crosses the middle of the reading area.
export default function useDayScroll(page) {
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  useLayoutEffect(() => {
    if (reduced || window.__PRERENDER__) return
    const root = page.current
    const intro = root.querySelector('.about-intro')
    const why = root.querySelector('.about-why')
    const stage = root.querySelector('.day-stage')
    const frames = Array.from(root.querySelectorAll('.day-frame'))
    const chapters = Array.from(root.querySelectorAll('.day-step'))
    const mark = root.querySelector('.about-mark')
    const underline = why.querySelector('em svg')
    let frame = 0,
      current = -1
    function update() {
      frame = 0
      const height = window.innerHeight
      const hero = intro.getBoundingClientRect()
      const line = underline.getBoundingClientRect()
      const last = mark.getBoundingClientRect()
      const boxes = chapters.map((chapter) => chapter.getBoundingClientRect())
      const start = parseFloat(getComputedStyle(chapters[0]).scrollMarginTop)
      const middle = start + (height - start) / 2
      intro.style.setProperty('--exit', unit(-hero.top / hero.height))
      why.style.setProperty(
        '--draw',
        unit((height - line.top) / (height * 0.34)),
      )
      mark.style.setProperty(
        '--spread',
        unit(
          (height - last.top - last.height * 0.16) /
            Math.min(last.height * 0.66, height * 0.54),
        ),
      )
      let step = 0
      boxes.forEach((box, i) => {
        const distance = (middle - box.top) / box.height
        if (distance >= 0) step = i
        const wipe = i === 0 ? 1 : unit(0.5 + distance * 3)
        frames[i].style.setProperty('--wipe', wipe)
        frames[i].style.setProperty('--travel', unit(0.5 + distance * 0.5))
        chapters[i].style.setProperty(
          '--in',
          unit(
            (height - box.top) /
              Math.min(box.height * 0.67, (height - start) * 0.7),
          ),
        )
      })
      if (current !== step) {
        setActive(step)
        current = step
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const resize = new ResizeObserver(schedule)
    for (const el of [intro, why, stage, ...chapters, mark]) resize.observe(el)
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [reduced, page])
  return active
}
