import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow } from './ui'

const shots = [
  [
    'sprint',
    'Outrun',
    'yesterday.',
    'Personalized workouts, run tracking and nutrition, all connected by one AI coach.',
  ],
  [
    'lift',
    'One more',
    'rep.',
    'Build a strength plan around your equipment, then track every set with FitNyx.',
  ],
  [
    'recover',
    'Read your',
    'recovery.',
    'See how sleep and heart rate compare with your baseline before you set today’s pace.',
  ],
]

export default function Hero({ reduced, intro }) {
  const [slide, show] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(true)
  const playing = !reduced && !intro && !paused && visible
  const section = useRef(null),
    touch = useRef(null)
  const [, top, bottom, copy] = shots[slide]
  const advance = (delta) =>
    show((i) => (i + delta + shots.length) % shots.length)
  useEffect(() => {
    if (reduced) return
    const node = section.current
    function scroll() {
      const p = Math.min(1, Math.max(0, scrollY / node.clientHeight))
      node.style.setProperty('--scroll', p)
      setVisible(!document.hidden && p < 0.25)
    }
    function point(e) {
      if (e.pointerType !== 'mouse' || scrollY > innerHeight) return
      node.style.setProperty('--mx', (e.clientX / innerWidth - 0.5) * 14 + 'px')
      node.style.setProperty(
        '--my',
        (e.clientY / innerHeight - 0.5) * 10 + 'px',
      )
    }
    scroll()
    document.addEventListener('visibilitychange', scroll)
    addEventListener('resize', scroll)
    addEventListener('scroll', scroll, { passive: true })
    addEventListener('pointermove', point)
    return () => {
      document.removeEventListener('visibilitychange', scroll)
      removeEventListener('resize', scroll)
      removeEventListener('scroll', scroll)
      removeEventListener('pointermove', point)
    }
  }, [reduced])
  return (
    <div className="opening" id="top">
      <section
        className="hero"
        data-playing={playing}
        ref={section}
        aria-label="FitNyx training"
        aria-roledescription="carousel"
        onFocus={(e) => {
          if (
            !e.currentTarget.contains(e.relatedTarget) &&
            e.target.matches(':focus-visible')
          )
            setPaused(true)
        }}
        onTouchStart={(e) => (touch.current = e.touches[0])}
        onTouchEnd={(e) => {
          if (!touch.current) return
          const dx = e.changedTouches[0].clientX - touch.current.clientX
          if (
            Math.abs(dx) > 60 &&
            Math.abs(e.changedTouches[0].clientY - touch.current.clientY) < 45
          )
            advance(dx < 0 ? 1 : -1)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
            advance(e.key === 'ArrowLeft' ? -1 : 1)
        }}
      >
        <div className="camera">
          {shots.map(([name], i) => (
            <div
              key={name}
              className={'shot ' + name + (i === slide ? ' active' : '')}
            >
              <img
                alt=""
                fetchPriority={i ? 'low' : 'high'}
                src={'/home/' + name + '.webp'}
              />
            </div>
          ))}
        </div>
        <div
          className="lead"
          aria-live={playing ? 'off' : 'polite'}
          aria-atomic="true"
        >
          <div key={slide} className="campaign">
            <h1 id="hero-title">
              <span>
                <b>{top}</b>
              </span>{' '}
              <span>
                <b>{bottom}</b>
              </span>
            </h1>
            <p>{copy}</p>
          </div>
        </div>
        <div className="heroFoot">
          <Link className="explore" to="/#app">
            <span className="circle">
              <Arrow angle={90} />
            </span>
            Scroll to explore
          </Link>
          <div className="pager">
            <div className="frameCount">
              0{slide + 1}
              <span className="ticks" aria-hidden="true">
                {Array.from({ length: 25 }, (_, i) => (
                  <i key={i} className={i === slide * 12 ? 'lit' : ''} />
                ))}
              </span>
              <span>03</span>
            </div>
            {!reduced && (
              <button
                className="circle playback"
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                onClick={() => setPaused((value) => !value)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d={paused ? 'M7 4v16l13-8Z' : 'M5 4h5v16H5zM14 4h5v16h-5z'}
                  />
                </svg>
                {/* The ring is the slide clock, so pausing keeps the remaining time. */}
                {!intro && (
                  <svg
                    className="slideClock"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <circle
                      key={slide}
                      cx="24"
                      cy="24"
                      r="23"
                      pathLength="1"
                      onAnimationEnd={() => advance(1)}
                    />
                  </svg>
                )}
              </button>
            )}
            <button
              className="circle"
              aria-label="Previous slide"
              onClick={() => advance(-1)}
            >
              <Arrow angle={180} />
            </button>
            <button
              className="circle"
              aria-label="Next slide"
              onClick={() => advance(1)}
            >
              <Arrow />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
