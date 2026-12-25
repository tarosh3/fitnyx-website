import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigationType } from 'react-router-dom'
import { Arrow, Bars } from '../home/ui'
import PageMeta from '../support/PageMeta'
import Emblem from '../policy/Emblem'
import { documents } from '../policy/documents'
import '../policy/policy.css'

const number = (value) => String(value).padStart(2, '0')

function Contents({ sections, active }) {
  const nav = useRef(null)
  const toggle = useRef(null)
  const [expanded, setExpanded] = useState(false)
  useLayoutEffect(() => {
    if (!expanded) return
    // Keep the entire section list within reach on short screens.
    const list = nav.current.querySelector('ol')
    if (list.getBoundingClientRect().bottom > window.innerHeight) {
      toggle.current.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    function outside(e) {
      if (!nav.current.contains(e.target)) setExpanded(false)
    }
    function escape(e) {
      if (e.key === 'Escape') {
        setExpanded(false)
        toggle.current.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [expanded])

  return (
    <nav className="policy-index" ref={nav} aria-label="On this page">
      <div className="kicker">
        <Bars />
        On this page
      </div>
      <button
        ref={toggle}
        aria-expanded={expanded}
        aria-controls="policy-links"
        onClick={() => setExpanded(!expanded)}
      >
        <strong className="kicker">
          <Bars />
          On this page
        </strong>
        <small>
          {number(active + 1)} / {number(sections.length)}
        </small>
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path stroke="currentColor" strokeWidth="1.8" d="m4 7 6 6 6-6" />
        </svg>
      </button>
      <ol id="policy-links">
        {sections.map(({ id, title }, i) => (
          <li key={id}>
            <Link
              to={'#' + id}
              aria-current={active === i ? 'location' : undefined}
              onClick={() => setExpanded(false)}
            >
              <span aria-hidden="true">{number(i + 1)}</span>
              {title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default function PolicyPage({ slug }) {
  const { title, lines, description, sections, symbol, updated } =
    documents[slug]
  const page = useRef(null)
  const { hash, key } = useLocation()
  const navigation = useNavigationType()
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    if (!hash) return
    const heading = document.getElementById(hash.slice(1))
    if (!heading?.matches('.policy-section h2')) return
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({
      behavior: navigation === 'POP' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    })
  }, [key, hash, navigation])

  useLayoutEffect(() => {
    const root = page.current
    const banner = root.querySelector('.policy-banner')
    const headings = Array.from(root.querySelectorAll('.policy-section h2'))
    let frame = 0
    function update() {
      frame = 0
      const { top, height } = banner.getBoundingClientRect()
      const line =
        parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 24
      const index = headings.findLastIndex(
        (heading) => heading.getBoundingClientRect().top <= line,
      )
      setActive(Math.max(index, 0))
      banner.style.setProperty(
        '--progress',
        Math.min(1, Math.max(0, -top / height)),
      )
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const index = root.querySelector('.policy-index')
    const observer = new ResizeObserver(() => {
      // Leave enough room for the whole index when jumping to the final heading.
      root.style.setProperty('--index-height', index.offsetHeight + 'px')
      schedule()
    })
    observer.observe(index)
    observer.observe(root)
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    update()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
    }
  }, [])
  return (
    <main id="main-content" className="fn policy" ref={page} tabIndex={-1}>
      <PageMeta
        path={'/' + slug}
        title={title + ' · FitNyx'}
        description={description}
      />
      <div className="policy-banner">
        <div className="policy-width">
          <div className="kicker">
            <Bars />
            {updated ? 'FitNyx legal' : 'Account & data'}
          </div>
          <h1 className="policy-title">
            <span>
              <b>{lines[0]}</b>
            </span>{' '}
            <span>
              <b>{lines[1]}</b>
            </span>
          </h1>
          {updated ? (
            <p>Last updated {updated}</p>
          ) : (
            <Link to="#email-request">
              Can’t sign in? Request by email <Arrow angle={45} size={18} />
            </Link>
          )}
          <Emblem symbol={symbol} />
        </div>
      </div>
      <div className="policy-paper">
        <div className="policy-width policy-reading">
          <Contents sections={sections} active={active} />
          <article aria-label={title}>
            {sections.map(({ title, id, body }, i) => (
              <section className="policy-section" key={id} aria-labelledby={id}>
                <h2 id={id} tabIndex={-1}>
                  <span aria-hidden="true">{number(i + 1)}</span>
                  {title}
                </h2>
                {body}
                {i === sections.length - 1 && (
                  <Link
                    className="policy-top"
                    to={'/' + slug}
                    onClick={() => page.current.focus({ preventScroll: true })}
                  >
                    Back to top <Arrow angle={-90} size={18} />
                  </Link>
                )}
              </section>
            ))}
          </article>
        </div>
      </div>
      <nav className="policy-width policy-related" aria-label="Related pages">
        <div className="kicker">
          <Bars />
          Related pages
        </div>
        {Object.entries(documents)
          .filter(([id]) => id !== slug)
          .map(([id, page]) => (
            <Link key={id} to={'/' + id}>
              {page.title}
              <span className="circle">
                <Arrow angle={-45} />
              </span>
            </Link>
          ))}
        <Link to="/help">
          Help Center
          <span className="circle">
            <Arrow angle={-45} />
          </span>
        </Link>
      </nav>
    </main>
  )
}
