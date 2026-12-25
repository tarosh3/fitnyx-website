import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { routes, whereAmI } from './routes'

/**
 * The desktop links. One slanted plate marks the section on screen, and glides
 * to whichever link is pointed at.
 */
export default function Links() {
  const { pathname, hash } = useLocation()
  const [here, setHere] = useState(-1)
  const [pointed, point] = useState(-1)
  const nav = useRef(null)
  const plate = useRef(null)
  const target = pointed < 0 ? here : pointed

  useEffect(() => {
    const update = () => setHere(whereAmI(pathname))
    const frame = requestAnimationFrame(update)
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [pathname, hash])

  useEffect(() => {
    if (target < 0) return
    const { style, classList } = plate.current
    const link = nav.current.querySelectorAll('a')[target]
    const place = () => {
      style.setProperty('--x', link.offsetLeft + 'px')
      style.setProperty('--w', link.offsetWidth + 'px')
    }
    // Coming out of hiding, it appears in place instead of sliding in.
    if (!classList.contains('placed')) {
      style.transition = 'none'
      place()
      void plate.current.offsetWidth
      style.transition = ''
    }
    classList.add('placed')
    // Reports once straight away, then when the font or window changes size.
    const watch = new ResizeObserver(place)
    watch.observe(link)
    return () => watch.disconnect()
  }, [target])
  useEffect(() => {
    if (target < 0) plate.current.classList.remove('placed')
  }, [target])

  return (
    <nav
      ref={nav}
      className={'links' + (pointed < 0 ? '' : ' pointed')}
      aria-label="Main"
      onPointerLeave={() => point(-1)}
      onBlur={() => point(-1)}
    >
      <span className="plate" ref={plate} aria-hidden="true" />
      {routes.map(([id, to, label], i) => (
        <Link
          key={id}
          to={to}
          state={
            pathname !== '/' && to.startsWith('/#')
              ? { instant: true }
              : undefined
          }
          className={i === target ? 'on' : ''}
          aria-current={
            i !== here ? undefined : to.includes('#') ? 'location' : 'page'
          }
          onPointerEnter={() => point(i)}
          onFocus={(e) => {
            if (e.target.matches(':focus-visible')) point(i)
          }}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
