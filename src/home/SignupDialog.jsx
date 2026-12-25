import { useEffect, useRef, useState } from 'react'
import { Arrow, Bars } from './ui'
import openDialog from './openDialog'

export default function SignupDialog({ isOpen, onClose }) {
  const dialog = useRef(null)
  const request = useRef(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const [email, setEmail] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const node = dialog.current
    openDialog(node)
    return () => {
      request.current?.abort()
      request.current = null
      node.close()
    }
  }, [isOpen])

  function close() {
    setStatus('idle')
    setError(null)
    setEmail('')
    onClose()
  }

  async function submit(event) {
    event.preventDefault()
    if (request.current) return
    const website = new FormData(event.currentTarget).get('website')
    const call = new AbortController()
    request.current = call
    setStatus('loading')
    setError(null)
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), website }),
        signal: call.signal,
      })
      const data = await response.json().catch(() => ({}))
      if (call.signal.aborted) return
      if (response.status === 400) {
        setStatus('idle')
        setError({ message: data?.error || 'Please enter a valid email.' })
        return
      }
      // Only say so once the signup is really saved.
      if (!response.ok || data?.ok !== true) throw new Error('Not saved')
      setStatus('saved')
    } catch {
      if (call.signal.aborted) return
      setStatus('idle')
      setError({
        message: 'We couldn’t save your signup. Please try again.',
        canEmail: true,
      })
    } finally {
      if (request.current === call) request.current = null
    }
  }

  const saved = status === 'saved'
  const mail =
    'mailto:support@fitnyx.in?subject=' +
    encodeURIComponent('FitNyx early access') +
    '&body=' +
    encodeURIComponent(
      'Hi FitNyx team,\n\nPlease add me to early access.\n\nEmail: ' +
        email.trim() +
        '\n\nThanks',
    )

  return (
    <dialog
      ref={dialog}
      aria-labelledby="accessTitle"
      onClick={(event) => {
        if (event.target === dialog.current) close()
      }}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <div className="modal">
        <button className="circle" aria-label="Close" onClick={close}>
          ×
        </button>
        <div className="kicker">
          <Bars />
          FitNyx
        </div>
        <h2 id="accessTitle">{saved ? 'All set.' : 'Early access.'}</h2>
        {saved ? (
          <>
            <p role="status">
              You’re on the list. We’ll email you when FitNyx launches.
            </p>
            <button className="access" onClick={close}>
              Back to FitNyx <Arrow />
            </button>
          </>
        ) : (
          <form onSubmit={submit}>
            <label>
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                value={email}
                readOnly={status === 'loading'}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            {/* Only bots fill this in */}
            <input
              className="honeypot"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            {error && (
              <p className="formError" role="alert">
                {error.message}{' '}
                {error.canEmail && <a href={mail}>Email us instead</a>}
              </p>
            )}
            <button className="access" disabled={status === 'loading'}>
              {status === 'loading' ? 'Saving…' : 'Join the waitlist'} <Arrow />
            </button>
            <small>
              We’ll email you when FitNyx launches on iOS and Android.
            </small>
          </form>
        )}
      </div>
    </dialog>
  )
}
