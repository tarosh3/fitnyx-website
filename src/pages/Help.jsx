import { useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Arrow, Bars } from '../home/ui'
import PageMeta from '../support/PageMeta'
import { topics } from '../support/topics'
import openDialog from '../home/openDialog'
import '../support/help.css'

function Screen({ topic }) {
  const dialog = useRef(null)
  const src = '/home/screen-' + topic.screen + '.webp'
  return (
    <>
      <button
        className="guide-screen"
        onClick={() => openDialog(dialog.current)}
        aria-label={'Enlarge screenshot of ' + topic.title}
        aria-haspopup="dialog"
      >
        <img loading="lazy" src={src} alt={topic.alt} />
        <svg
          aria-hidden="true"
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="14" cy="14" r="7" />
          <path d="M19 19l6 6M10 14h8m-4-4v8" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        className="guide-zoom"
        aria-label={topic.title}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <img loading="lazy" src={src} alt={topic.alt} />
        <button
          onClick={() => dialog.current.close()}
          aria-label="Close screenshot"
        >
          ×
        </button>
      </dialog>
    </>
  )
}

function Entry({ item, selected }) {
  const [expanded, setExpanded] = useState(selected)

  async function toggle(event) {
    const node = event.currentTarget
    setExpanded(!expanded)
    if (expanded) return
    const answer = document.getElementById('body-' + item.id)
    await new Promise(requestAnimationFrame)
    await Promise.allSettled(answer.getAnimations().map((a) => a.finished))
    if (!node.isConnected || node.getAttribute('aria-expanded') !== 'true')
      return
    const { top, bottom } = node.closest('article').getBoundingClientRect()
    if (top > 100 && top < innerHeight && bottom > innerHeight)
      node.scrollIntoView({ block: 'start' })
  }

  return (
    <article className="help-entry" data-open={expanded}>
      <h3>
        <button
          id={item.id}
          aria-expanded={expanded}
          aria-controls={'body-' + item.id}
          onClick={toggle}
        >
          {item.image && (
            <span className="help-thumb">
              <img src={item.image} alt="" loading="lazy" />
            </span>
          )}
          <span>
            {item.title}
            {item.summary && <small>{item.summary}</small>}
          </span>
          <i aria-hidden="true" />
        </button>
      </h3>
      <div
        id={'body-' + item.id}
        className="help-fold"
        role="region"
        inert={!expanded}
        aria-labelledby={item.id}
      >
        <div>
          {item.image ? (
            <div className="guide-detail">
              <ol>
                {item.paragraphs.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ol>
              {item.screen && <Screen topic={item} />}
            </div>
          ) : (
            <div className="help-answer">
              {item.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {item.link && (
                <Link
                  className="support-link"
                  to={item.link[0]}
                  state={{ instant: true }}
                >
                  {item.link[1]} <Arrow angle={-45} size={18} />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

function matches(item, group, query) {
  const text = [
    group.title,
    item.title,
    item.summary,
    item.keywords,
    ...item.paragraphs,
  ]
    .join(' ')
    .toLowerCase()
  return query.split(/\s+/).every((word) => text.includes(word))
}

export default function Help() {
  const { hash } = useLocation()
  const [input, setInput] = useState('')
  const [category, setCategory] = useState('All')
  const search = useRef(null)
  const results = useRef(null)
  const query = input.trim().toLowerCase()
  const visible = topics
    .filter((group) => category === 'All' || group.label === category)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => matches(item, group, query)),
    }))
    .filter((group) => group.items.length)
  const count = visible.reduce((n, group) => n + group.items.length, 0)
  useLayoutEffect(() => {
    if (!hash) return
    const node = document.getElementById(hash.slice(1))
    if (!results.current?.contains(node)) return
    node.focus({ preventScroll: true })
    node.scrollIntoView({ behavior: 'instant' })
  }, [hash])
  if (hash === '#about-fitnyx') return <Navigate to="/about" replace />
  if (hash === '#filo') return <Navigate to="/filo" replace />
  function clear() {
    setInput('')
    setCategory('All')
    search.current.focus()
  }
  function submit(event) {
    event.preventDefault()
    if (!query) return search.current.focus()
    const first = results.current.querySelector('h3 button') || results.current
    first.focus({ preventScroll: true })
    results.current.scrollIntoView()
  }
  return (
    <main id="main-content" tabIndex={-1} className="fn support help-center">
      <PageMeta
        title="Help Center & App Guides · FitNyx"
        path="/help"
        description="Find step-by-step FitNyx guides for workouts, meals, Roam GPS tracking, progress and Filo AI coaching. Get help with your account."
      />
      <div className="help-hero">
        <div className="help-photo" aria-hidden="true">
          <img alt="" src="/home/ascent.webp" fetchPriority="high" />
        </div>
        <div className="support-width">
          <h1>
            Help <em>Center.</em>
          </h1>
          <form role="search" className="help-search" onSubmit={submit}>
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7.3" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              type="search"
              ref={search}
              value={input}
              onChange={(e) => {
                setCategory('All')
                setInput(e.target.value)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') clear()
              }}
              placeholder="Search guides and questions"
              aria-label="Search all help topics"
              aria-controls="help-results"
              enterKeyHint="search"
            />
            {input && (
              <button
                type="button"
                className="help-clear"
                onClick={clear}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
            <button type="submit" aria-label="Go to search results">
              <Arrow size={26} />
            </button>
          </form>
          <div className="help-popular">
            <strong>Popular</strong>
            <Link to="/help#log-workout">Workouts</Link>
            <Link to="/help#gps-activity">GPS tracking</Link>
            <Link to="/help#coach-memory">Coach memory</Link>
          </div>
        </div>
      </div>
      <div className="support-width help-directory">
        <div className="help-sidebar">
          <div className="kicker">
            <Bars />
            Browse topics
          </div>
          <nav aria-label="Filter help topics">
            {['All', ...topics.map((group) => group.label)].map((label) => (
              <button
                key={label}
                aria-pressed={category === label}
                onClick={() => {
                  setCategory(label)
                  setInput('')
                  if (results.current.getBoundingClientRect().top < 90)
                    results.current.scrollIntoView()
                }}
              >
                {label}
                <span>{label === 'All' ? ' topics' : ''}</span>
                <Arrow size={20} />
              </button>
            ))}
          </nav>
          <Link to="/filo" className="help-filo">
            <img src="/home/filo.png" alt="" />
            Meet Filo <Arrow angle={-45} size={18} />
          </Link>
        </div>
        <div id="help-results" ref={results} tabIndex={-1}>
          <div role="status" className="help-status">
            {query &&
              (count === 0
                ? 'No matching topics'
                : count +
                  ' ' +
                  (count === 1 ? 'result' : 'results') +
                  ' for “' +
                  input.trim() +
                  '”')}
          </div>
          {count === 0 && (
            <div className="help-empty">
              <p>Try “workout”, “meal” or “GPS”.</p>
              <button className="support-link" onClick={clear}>
                Clear search <Arrow angle={-45} />
              </button>
            </div>
          )}
          {visible.map((group) => (
            <section key={group.label} className="help-group">
              <h2>
                {group.title}
                <small>{String(group.items.length).padStart(2, '0')}</small>
              </h2>
              {group.label === 'Filo' && (
                <Link className="help-filo mobile-filo" to="/filo">
                  <img src="/home/filo.png" alt="" />
                  Try the Filo demo <Arrow angle={-45} size={18} />
                </Link>
              )}
              {group.items.map((item) => (
                <Entry
                  key={item.id}
                  item={item}
                  selected={hash === '#' + item.id}
                />
              ))}
            </section>
          ))}
        </div>
      </div>
      <section className="support-width support-end">
        <h2>
          Still need <em>help?</em>
        </h2>
        <a href="mailto:support@fitnyx.in" className="access">
          Email support <Arrow angle={-45} />
        </a>
      </section>
    </main>
  )
}
