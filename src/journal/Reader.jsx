import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Arrow } from '../home/ui'

function CopyLink({ url }) {
  const [status, setStatus] = useState('')
  useEffect(() => {
    if (status !== 'Copied') return
    const timer = setTimeout(() => setStatus(''), 2600)
    return () => clearTimeout(timer)
  }, [status])
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Copied')
    } catch {
      setStatus('Select link')
    }
  }
  return status === 'Select link' ? (
    <input
      aria-label="Article link"
      readOnly
      value={url}
      autoFocus
      onFocus={(e) => e.target.select()}
      onBlur={() => setStatus('')}
    />
  ) : (
    <button
      type="button"
      className="journal-copy"
      onClick={copy}
      aria-live="polite"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="M10 13a5 5 0 0 1 0-7l3-3a5 5 0 1 1 7 7l-2 2M14 11a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l2-2" />
      </svg>
      {status || 'Copy link'}
    </button>
  )
}

// The dashboard supplies HTML. Preserve existing deep links and provide
// stable section targets for older posts that only have heading text.
function outline(content) {
  const template = document.createElement('template')
  template.innerHTML = content
  const entries = Array.from(
    template.content.querySelectorAll('h2'),
    (h, i) => {
      if (!h.id) h.id = 'section-' + (i + 1)
      h.tabIndex = -1
      return { id: h.id, label: h.textContent.trim() }
    },
  )
  return { entries, html: { __html: template.innerHTML } }
}

export default function Reader({ content }) {
  const { entries, html } = useMemo(() => outline(content), [content])
  const [current, setCurrent] = useState('')
  const body = useRef(null)
  const meter = useRef(null)
  const menu = useRef(null)
  const url = location.origin + location.pathname
  useEffect(() => {
    const list = menu.current
    if (!list) return
    function close(event) {
      if (!list.contains(event.target)) list.open = false
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
    }
  }, [entries])

  useLayoutEffect(() => {
    const node = body.current
    const headings = Array.from(node.querySelectorAll('h2'))
    const initial = headings.find(
      (h) => '#' + encodeURIComponent(h.id) === location.hash,
    )
    initial?.scrollIntoView({ behavior: 'instant' })
    function update() {
      const box = node.getBoundingClientRect()
      const end = innerHeight * 0.78
      const progress = Math.min(1, Math.max(0, (end - box.top) / box.height))
      meter.current.style.transform = 'scaleX(' + progress + ')'
      const active = headings.findLast(
        (h) =>
          h.getBoundingClientRect().top < Math.max(180, innerHeight * 0.34),
      )
      setCurrent(active?.id || '')
    }
    update()
    const resize = new ResizeObserver(update)
    resize.observe(node)
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      resize.disconnect()
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [entries])

  return (
    <div className="journal-paper">
      <div className="journal-shell journal-reader">
        <aside className="journal-sections">
          <div className="journal-progress" aria-hidden="true">
            <div ref={meter} />
          </div>
          {entries.length > 0 && (
            <>
              <h2>In this article</h2>
              <nav aria-label="In this article">
                {entries.map(({ id, label }, i) => (
                  <a
                    key={id}
                    href={'#' + encodeURIComponent(id)}
                    aria-current={id === current ? 'location' : undefined}
                  >
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    {label}
                  </a>
                ))}
              </nav>
              <details
                ref={menu}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    menu.current.open = false
                    menu.current.querySelector('summary').focus()
                  }
                }}
              >
                <summary>
                  In this article <Arrow size={16} angle={90} />
                </summary>
                <nav aria-label="Article sections">
                  {entries.map(({ id, label }) => (
                    <a
                      key={id}
                      href={'#' + encodeURIComponent(id)}
                      aria-current={id === current ? 'location' : undefined}
                      onClick={() => {
                        menu.current.open = false
                      }}
                    >
                      {label}
                    </a>
                  ))}
                </nav>
              </details>
            </>
          )}
          <CopyLink url={url} />
        </aside>
        <div
          className="journal-body"
          ref={body}
          dangerouslySetInnerHTML={html}
        />
      </div>
    </div>
  )
}
