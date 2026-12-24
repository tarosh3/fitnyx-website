import { useLayoutEffect } from 'react'
import { Access } from './ui'
import FAQ from './FAQ'
import Membership from './Membership'
import useReducedMotion from './useReducedMotion'

// Each element's top travels between these fractions of the viewport.
// Small controls finish sooner so they stay readable near the bottom edge.
const reveals = [
  ['.memberArt', 0.91, 0.24],
  ['.memberSelector', 0.97, 0.73],
  ['#planFeatures li, .faqRow', 0.98, 0.8],
  ['.faqHeading', 0.86, 0.31],
  ['.closeup picture', 1, -0.65],
  ['.closeupCopy', 0.96, 0.68],
  ['.memberActions, .faqSupport, .closeupCopy .access', 0.99, 0.88],
]

function useScrollReveals() {
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced || window.__PRERENDER__) return
    const items = reveals.flatMap(([selector, start, end]) =>
      Array.from(document.querySelectorAll(selector), (node) => ({
        node,
        start,
        end,
      })),
    )

    function update() {
      for (const item of items) {
        const progress = Math.min(
          1,
          Math.max(0, (scrollY - item.from) / item.distance),
        )
        if (progress === item.last) continue
        item.node.style.setProperty('--reveal', progress)
        item.last = progress
      }
    }

    // Measure layout rather than the animated transform. Only resize and
    // reflow (including an opening answer) need fresh document positions.
    function measure() {
      const height = window.innerHeight
      for (const item of items) {
        let top = 0
        for (let el = item.node; el; el = el.offsetParent) top += el.offsetTop
        item.from = top - height * item.start
        // The heading sits lower on wide, short screens. Finish its drawing
        // by the time a direct FAQ link has aligned the section.
        const finish = item.node.classList.contains('faqHeading')
          ? Math.max(
              height * item.end,
              Math.min(height * 0.48, item.node.offsetTop),
            )
          : height * item.end
        item.distance = height * item.start - finish
      }
      update()
    }
    const resize = new ResizeObserver(measure)
    resize.observe(document.getElementById('main-content'))
    items.forEach(({ node }) => resize.observe(node))
    measure()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', measure)
    return () => {
      resize.disconnect()
      removeEventListener('scroll', update)
      removeEventListener('resize', measure)
      items.forEach(({ node }) => node.style.removeProperty('--reveal'))
    }
  }, [reduced])
}

export default function End({ open }) {
  useScrollReveals()
  return (
    <>
      <Membership open={open} />
      <FAQ open={open} />
      <div className="closeup" id="show-up">
        <picture>
          <source
            media="(max-aspect-ratio: 2/3)"
            srcSet="/home/chalk-portrait.webp"
          />
          <img loading="lazy" src="/home/chalk.webp" alt="" />
        </picture>
        <div className="closeupCopy">
          <h2>
            <span>Show up.</span>{' '}
            <span>
              <em>Get stronger.</em>
            </span>
          </h2>
          <Access open={open} />
        </div>
      </div>
    </>
  )
}
