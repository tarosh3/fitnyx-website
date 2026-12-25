import { memo, useEffect, useRef, useState } from 'react'

// Two illustrative 5K efforts. Times are cumulative seconds at each kilometre.
const today = [0, 308, 602, 899, 1184, 1468],
  yesterday = [0, 302, 617, 907, 1218, 1512]
const clock = (seconds) =>
  Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
const lerp = (list, km) => {
  const i = Math.min(Math.floor(km), 4)
  return Math.round(list[i] + (list[i + 1] - list[i]) * (km - i))
}
const d =
  'M96 411 Q74 411 70 390 L50 307 Q46 293 63 286 L178 243 Q193 237 190 221 L176 162 Q173 145 190 137 L271 102 Q293 92 306 109 L345 161 C380 206 418 164 443 130 S497 63 540 71 Q587 79 585 118 L572 241 Q570 263 554 267 L465 288 Q448 291 455 308 L475 362 Q480 380 462 387 L365 422 Q343 430 331 416 L281 353 Q271 342 253 349 L120 404 Q107 411 96 411'
const Terrain = memo(function Terrain() {
  return (
    <g fill="none" stroke="#48554d" strokeWidth=".8">
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          d={
            'M-80 ' +
            (i * 12 - 277) +
            ' q110 ' +
            (40 + 70 * Math.sin(i / 8)) +
            ' 180 94 t180 72 q125 -23 186 -104 T732 ' +
            (i * 11 - 122)
          }
          opacity={i % 6 ? 0.5 : 1}
        />
      ))}
    </g>
  )
})
export default function Roam({ reduced }) {
  const section = useRef(null),
    route = useRef(null),
    active = useRef(null),
    ghost = useRef(null)
  const [km, seek] = useState(0)
  const startAt = useRef(0)
  const [playing, play] = useState(false)
  useEffect(() => {
    if (reduced) {
      seek(3.8)
      section.current.style.setProperty('--approach', 0)
      return
    }
    const track = section.current
    const update = () => {
      const y =
        -track.getBoundingClientRect().top / track.firstChild.offsetHeight
      track.style.setProperty('--approach', Math.min(1, Math.max(0, -y)))
      play(false)
      seek(5 * Math.min(1, Math.max(0, (y + 0.32) / 1.94)))
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [reduced])
  useEffect(() => {
    if (!playing) return
    let start, frame
    const next = (t) => {
      start ??= t
      const p = startAt.current + (t - start) / 2800
      seek(Math.min(5, p))
      if (p < 5) frame = requestAnimationFrame(next)
      else play(false)
    }
    frame = requestAnimationFrame(next)
    return () => cancelAnimationFrame(frame)
  }, [playing])
  const time = lerp(today, km)
  const diff = lerp(yesterday, km) - time
  useEffect(() => {
    const line = route.current,
      length = line.getTotalLength()
    const move = (el, dist) => {
      const { x, y } = line.getPointAtLength((dist * length) / 5)
      el.setAttribute('transform', 'translate(' + x + ' ' + y + ')')
    }
    const i = yesterday.findLastIndex((t) => t <= time)
    move(active.current, km)
    move(
      ghost.current,
      i + (time - yesterday[i]) / (yesterday[i + 1] - yesterday[i]),
    )
  }, [time, km])
  return (
    <section id="roam" ref={section} aria-label="Roam race demo">
      <div className="race">
        <div className="story">
          <div className="kicker">
            <span className="bars">
              <i />
              <i />
              <i />
            </span>{' '}
            Roam &nbsp;/&nbsp; Pro &nbsp;/&nbsp; 5 km demo
          </div>
          <h2>
            Race your
            <br />
            <em>past self.</em>
          </h2>
          <p>
            Pick a saved run. Roam puts your previous pace on the map so you can
            see when you pull ahead.
          </p>
          <div className="timing">
            <div>
              <strong>{km.toFixed(2)}</strong>
              <small>Distance (km)</small>
            </div>
            <div>
              <strong>{clock(time)}</strong>
              <small>Moving time</small>
            </div>
            <div>
              <strong>{Math.abs(diff)}s</strong>
              <small>{diff < 0 ? 'Behind' : diff > 0 ? 'Ahead' : 'Even'}</small>
            </div>
          </div>
        </div>
        <div className="mapPanel">
          <svg
            viewBox="0 0 640 480"
            className="map"
            role="img"
            aria-label="Illustrative five kilometre route with current and previous run markers"
          >
            <Terrain />
            <path
              d={d}
              ref={route}
              fill="none"
              stroke="#abb2aa"
              strokeWidth="2"
              strokeDasharray="4 6"
            />
            <path
              d={d}
              fill="none"
              stroke="var(--mint)"
              strokeWidth="5"
              strokeLinecap="round"
              pathLength="5"
              strokeDasharray="5"
              strokeDashoffset={5 - km}
            />
            <g ref={ghost}>
              <circle r="10" fill="white" stroke="#101512" strokeWidth="3" />
            </g>
            <g ref={active}>
              <circle r="25" fill="var(--mint)" opacity=".2" />
              <circle
                fill="var(--mint)"
                stroke="#101512"
                strokeWidth="3"
                r="11"
              />
            </g>
          </svg>
          <div className="scrub">
            <button
              className="circle"
              aria-label={
                playing ? 'Pause run' : km >= 5 ? 'Replay run' : 'Play run'
              }
              onClick={() => {
                startAt.current = km >= 5 ? 0 : km
                play(!playing)
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                {playing ? (
                  <path d="M4 3h4v14H4zM12 3h4v14h-4z" />
                ) : (
                  <path d="M5 2l13 8-13 8z" />
                )}
              </svg>
            </button>
            <input
              type="range"
              aria-label="Replay position in kilometres"
              min="0"
              max="5"
              step=".01"
              value={km}
              onChange={(e) => {
                play(false)
                seek(+e.target.value)
              }}
            />
            <div className="key">
              <span>Today</span>
              <span>Past run</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
