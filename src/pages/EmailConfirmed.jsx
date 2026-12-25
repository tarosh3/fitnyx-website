import { useEffect, useState } from 'react'
import { StatusPage } from './StatusPage'

const APP_SCHEME = 'fitnyxmobile://auth/callback'

function readCallback() {
  const query = new URLSearchParams(window.location.search)
  const hash = new URLSearchParams(window.location.hash.slice(1))
  const get = (k) => query.get(k) || hash.get(k)
  const code = get('code')
  const previous = history.state?.confirmationFailure
  const error =
    get('error_description') || get('error') || get('error_code') || previous
  const expired =
    get('error_code') === 'otp_expired' || /expired/i.test(error || '')
  const mobile = /android|iphone|ipad|ipod/i.test(navigator.userAgent)
  const appLink = code
    ? `${APP_SCHEME}?code=${encodeURIComponent(code)}&type=signup`
    : `${APP_SCHEME}?type=signup`
  return { code, error, expired, mobile, appLink }
}

export default function EmailConfirmed() {
  const [{ code, error, expired, mobile, appLink }] = useState(readCallback)
  useEffect(() => {
    // Scrub the one-time code and only attempt automatic handoff once.
    if (!location.search && !location.hash) return
    // Remember just the failure state so reload can't turn an expired link into success.
    const confirmationFailure = error ? (expired ? 'expired' : 'failed') : null
    history.replaceState(
      { ...history.state, confirmationFailure },
      '',
      location.pathname,
    )
    if (mobile && code && !error) location.href = appLink
  }, [appLink, code, error, expired, mobile])

  return (
    <StatusPage
      label="Account verification"
      confirmed={!error}
      first={expired ? 'Link' : error ? 'Try' : 'Email'}
      accent={expired ? 'expired' : error ? 'again' : 'confirmed'}
      message={
        error
          ? 'We couldn’t confirm your email with this link. Sign in to FitNyx or request a new link with the same email address.'
          : mobile
            ? 'Open FitNyx to continue. If you’re asked to sign in, use the email address you signed up with.'
            : 'You can close this tab. Open FitNyx on your phone and sign in with the email address you signed up with.'
      }
      appLink={mobile && !error ? appLink : null}
    />
  )
}
