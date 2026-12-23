import { useEffect, useRef, useState } from 'react'
import LandingIcon from './LandingIcon'

export default function PreRegModal({ isOpen, onClose }) {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const requestRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return

    const dialog = dialogRef.current
    const previousOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    inputRef.current?.focus()

    return () => {
      requestRef.current?.abort()
      requestRef.current = null
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  const handleClose = () => {
    setEmail('')
    setWebsite('')
    setStatus('idle')
    setError(null)
    onClose()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!email.trim() || requestRef.current || status === 'success') return

    const request = new AbortController()
    requestRef.current = request
    setStatus('loading')
    setError(null)

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), website }),
        signal: request.signal,
      })
      const data = await response.json().catch(() => ({}))
      if (request.signal.aborted) return

      if (response.status === 400) {
        setStatus('idle')
        setError({ message: data?.error || 'Please enter a valid email.', canEmail: false })
        return
      }

      if (!response.ok || data?.ok !== true) throw new Error('Signup unavailable')
      setStatus('success')
    } catch {
      if (!request.signal.aborted) {
        setStatus('idle')
        setError({ message: 'We couldn’t save your signup. Please try again.', canEmail: true })
      }
    } finally {
      if (requestRef.current === request) requestRef.current = null
    }
  }

  const mailtoHref = `mailto:support@fitnyx.in?subject=${encodeURIComponent('FitNyx Pre-Registration')}&body=${encodeURIComponent(
    `Hi FitNyx team,\n\nPlease add me to early access.\n\nEmail: ${email.trim()}\n\nThanks`,
  )}`
  const success = status === 'success'
  const loading = status === 'loading'

  return (
    <dialog
      ref={dialogRef}
      className="fit-signup"
      aria-labelledby="fit-signup-title"
      aria-describedby="fit-signup-description"
      onClick={(event) => { if (event.target === dialogRef.current) handleClose() }}
      onCancel={(event) => { event.preventDefault(); handleClose() }}
    >
      <div className="fit-signup-inner">
        <button className="fit-signup-close" type="button" onClick={handleClose} aria-label="Close early access">
          <LandingIcon name="close" size={21} />
        </button>
        <p className="fit-eyebrow"><span className="fit-signal" /> Early access</p>
        <h2 className="fit-display" id="fit-signup-title">Get <em>FitNyx.</em></h2>
        <p id="fit-signup-description">Leave your email and we’ll let you know when FitNyx launches on iOS and Android.</p>
        <form className="fit-signup-form" onSubmit={handleSubmit}>
          <label htmlFor="fit-signup-email">Email address</label>
          <input
            ref={inputRef}
            id="fit-signup-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            readOnly={loading || success}
          />
          <input
            className="fit-honeypot"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            aria-hidden="true"
          />
          <button className="fit-button fit-button--primary" type="submit" disabled={loading || success}>
            {success ? 'You’re on the list' : loading ? 'Registering…' : 'Get early access'}
            <LandingIcon name={success ? 'check' : 'diagonal'} size={17} />
          </button>
          {success && <p role="status">Check your inbox for your confirmation.</p>}
          {error && (
            <p className="fit-signup-error" role="alert">
              {error.message} {error.canEmail && <a href={mailtoHref}>Email us instead</a>}
            </p>
          )}
        </form>
      </div>
    </dialog>
  )
}
