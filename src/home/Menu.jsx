import { useEffect, useEffectEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { routes, whereAmI } from './routes'

const Route = () => (
  <svg viewBox="0 0 200 120" fill="none" strokeLinecap="round">
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <path
        key={i}
        className="laneContour"
        d={'M-10 ' + (i * 24 - 30) + 'q50 40 100 14t110 10'}
      />
    ))}
    <path
      className="laneGhost"
      d="M8 104C40 98 40 62 72 66S108 104 128 80 142 32 180 24"
    />
    <path
      className="laneRun"
      pathLength="1"
      d="M8 104C40 98 40 62 72 66S108 104 128 80 142 32 180 24"
    />
    <circle className="laneRunner" cx="180" cy="24" r="8" />
  </svg>
)
const Passes = () => (
  <>
    <b>Free</b>
    <b>Pro</b>
  </>
)

// Each lane is a small scene from the section it leads to.
const scenes = {
  app: <img src="/home/screen-1.webp" alt="" />,
  roam: <Route />,
  plans: <Passes />,
  faq: '?',
  blog: <img src="/home/lift.webp" alt="" />,
}

/**
 * The phone menu: a deck of slanted lanes. The lane under the thumb grows, and
 * the chosen one floods the screen, then wipes away with the new page beneath.
 *
 * phase: open, closing, going (flooding), covered (waiting for the page).
 */
export default function Menu({ phase, setPhase, reduced }) {
  const { pathname, key } = useLocation()
  const navigate = useNavigate()
  const [hot, setHot] = useState(() => whereAmI(pathname))
  const [steered, steer] = useState(false)
  const [pressed, press] = useState(null)
  const [chosen, choose] = useState(null)
  const [from, setFrom] = useState(null)
  // The router keeps the old page until the new one has loaded.
  const leaving = phase === 'covered' && key !== from

  useEffect(() => {
    const menu = document.getElementById('navigation')
    const page = [...document.getElementById('root').children].filter(
      (el) => !el.contains(menu) && !el.inert,
    )
    page.forEach((el) => (el.inert = true))
    const wide = matchMedia('(min-width: 901px)')
    const close = () => setPhase('closed')
    addEventListener('popstate', close)
    wide.addEventListener('change', close)
    return () => {
      page.forEach((el) => (el.inert = false))
      removeEventListener('popstate', close)
      wide.removeEventListener('change', close)
    }
  }, [setPhase])

  function go(i) {
    if (phase !== 'open') return
    if (reduced) {
      navigate(routes[i][1], { state: { instant: true } })
      return setPhase('closed')
    }
    choose(i)
    setPhase('going')
  }
  // What follows each movement.
  function next() {
    if (phase === 'going') {
      setFrom(key)
      setPhase('covered')
      navigate(routes[chosen][1], { state: { instant: true } })
    } else if (phase === 'closing' || leaving) setPhase('closed')
  }
  function moved(e) {
    if (e.propertyName !== 'transform') return
    const last =
      phase === 'closing'
        ? e.target === e.currentTarget.firstChild
        : e.target.classList.contains('chosen')
    if (last) next()
  }
  // The page is locked meanwhile, so never depend on that event alone.
  const overdue = useEffectEvent(next)
  useEffect(() => {
    if (phase === 'open') return
    const timer = setTimeout(overdue, 1200)
    return () => clearTimeout(timer)
  }, [phase, leaving])

  const over = (i) => {
    if (phase !== 'open' || i === hot) return
    steer(true)
    setHot(i)
  }
  const laneAt = (e) => {
    const lane = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest('[data-lane]')
    return lane ? +lane.dataset.lane : null
  }

  // Lane tops, in units of an even fifth of the screen.
  const share = (i) => (hot < 0 ? 1 : i === hot ? 1.8 : 0.8)
  const top = (i) => routes.slice(0, i).reduce((sum, _, j) => sum + share(j), 0)

  return (
    <nav
      id="navigation"
      aria-label="Menu"
      className={
        'lanes ' + (leaving ? 'leaving' : phase) + (steered ? ' steered' : '')
      }
      onTransitionEnd={moved}
      onPointerDown={(e) => {
        const i = laneAt(e)
        press(i)
        if (i !== null) over(i)
      }}
      onPointerMove={(e) => {
        const i = laneAt(e)
        if (i !== null) over(i)
      }}
      onPointerUp={(e) => {
        // Slid to another lane and let go there. A plain tap is a click.
        const i = laneAt(e)
        if (pressed !== null && i !== null && i !== pressed) go(i)
        press(null)
      }}
      onPointerCancel={() => press(null)}
    >
      <div className="lane laneSheet" />
      {routes.map(([id, to, label], i) => (
        <div
          key={id}
          className={
            'lane lane-' +
            id +
            (i === hot ? ' hot' : '') +
            (i === chosen ? ' chosen' : '')
          }
          style={{ '--i': i + 1, '--at': top(i), '--share': share(i) }}
        >
          <Link
            to={to}
            data-lane={i}
            draggable={false}
            onFocus={() => over(i)}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return
              e.preventDefault()
              go(i)
            }}
          >
            <span className="laneTrack">
              <span className="laneArt" aria-hidden="true">
                {scenes[id]}
              </span>
              <span className="laneWord">
                <span>{label}</span>
              </span>
            </span>
          </Link>
        </div>
      ))}
    </nav>
  )
}
