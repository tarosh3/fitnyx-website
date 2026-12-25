import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Arrow, Bars } from './ui'
import openDialog from './openDialog'

const ScrollScene = lazy(() => import('./ScrollScene'))

const chapters = [
  [
    'Training',
    'Start with',
    'a plan.',
    'Get a program built around your schedule. Your targets adapt to what you lifted last time.',
  ],
  [
    'Strength',
    'Own every',
    'set.',
    'Check your form with exercise demos. Log your reps and weights, even when the gym loses signal.',
  ],
  [
    'Nutrition',
    'Fuel the',
    'work.',
    'See what’s in your next meal, swap a dish or adjust your portion to hit your protein target.',
  ],
  [
    'Progress',
    'See it',
    'add up.',
    'Compare time spent running and lifting. Zoom out from a single week to see months of progress.',
  ],
].map(([label, top, bottom, copy], i) => ({
  label,
  top,
  bottom,
  copy,
  screen: i + 1,
}))

export default function Product({ reduced }) {
  const track = useRef(null),
    viewer = useRef(null)
  const [large, enlarge] = useState(0)
  const [load, setLoad] = useState(false)
  const [ready, setReady] = useState(false)
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const el = track.current
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true)
          observer.disconnect()
        }
      },
      // The section starts exactly at the fold. Leave the initial load for
      // the film and hero, then stream the model behind the still phone.
      { rootMargin: '0px 0px -1px' },
    )
    observer.observe(el)
    const update = () => {
      const y = -el.getBoundingClientRect().top / el.firstChild.clientHeight
      const step = Math.min(3, Math.max(0, y))
      setIndex(Math.round(step))
      el.style.setProperty('--step', step)
      const turn = Math.abs(step - Math.round(step))
      el.style.setProperty('--turn', turn)
      el.toggleAttribute('data-turning', turn >= 0.2)
      el.style.setProperty('--enter', Math.min(1, Math.max(0, 1 + y)))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      observer.disconnect()
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [])
  function jump(i) {
    const el = track.current
    window.scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top +
        el.firstChild.clientHeight * i,
      behavior: reduced ? 'instant' : 'smooth',
    })
  }
  return (
    <section
      id="app"
      ref={track}
      className={'product tone' + index}
      aria-label="Inside FitNyx"
    >
      <div className="phone-stage">
        <div className="sheet" />
        <div className="tracks" aria-hidden="true">
          <svg viewBox="0 0 1500 900" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                transform={'translate(0 ' + i * 31 + ')'}
                d="M-100 815C130 750 670 570 780 385S1040 55 1680 -145"
              />
            ))}
          </svg>
        </div>
        <div className="underprint" aria-hidden="true" key={index}>
          {chapters[index].label}
        </div>
        {load && !reduced && (
          <Suspense fallback={null}>
            <ScrollScene
              trackRef={track}
              features={chapters}
              onReady={setReady}
            />
          </Suspense>
        )}
        {(!ready || reduced) && (
          <img
            className="fallbackPhone"
            src={'/home/screen-' + (index + 1) + '.webp'}
            alt=""
          />
        )}
        <button
          className="magnify"
          aria-label={'Enlarge ' + chapters[index].label + ' screenshot'}
          onClick={() => {
            enlarge(index)
            openDialog(viewer.current)
          }}
        >
          <span aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              width="20"
              height="20"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6M6 10h8M10 6v8" />
            </svg>
          </span>
        </button>
        <dialog
          className="viewer"
          ref={viewer}
          aria-label="App screenshots"
          onClick={(e) => {
            if (e.target === viewer.current) viewer.current.close()
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') enlarge((large + 3) % 4)
            if (e.key === 'ArrowRight') enlarge((large + 1) % 4)
          }}
        >
          <button
            className="circle dismiss"
            aria-label="Close screenshot"
            onClick={() => viewer.current.close()}
          >
            ×
          </button>
          <img
            loading="lazy"
            key={large}
            src={'/home/screen-' + (large + 1) + '.webp'}
            alt={'FitNyx ' + chapters[large].label + ' on iPhone'}
          />
          <div className="viewerTools">
            <button
              className="circle"
              aria-label="Previous screen"
              onClick={() => enlarge((large + 3) % 4)}
            >
              <Arrow angle={180} />
            </button>
            <div aria-live="polite" className="kicker">
              {chapters[large].label}
            </div>
            <button
              className="circle"
              aria-label="Next screen"
              onClick={() => enlarge((large + 1) % 4)}
            >
              <Arrow />
            </button>
          </div>
        </dialog>
        <div className="narration" aria-live="polite">
          <div key={index}>
            <div className="kicker">
              <Bars /> 0{index + 1} &nbsp;/&nbsp; {chapters[index].label}
            </div>
            <h2>
              {chapters[index].top}
              <br />
              <em>{chapters[index].bottom}</em>
            </h2>
            <p>{chapters[index].copy}</p>
          </div>
        </div>
        <div className="chapters" aria-label="App screens">
          {chapters.map(({ label }, i) => (
            <button
              aria-pressed={index === i}
              onClick={() => jump(i)}
              key={label}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="phone-chapters" />
    </section>
  )
}
