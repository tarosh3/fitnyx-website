import { lazy } from 'react'

const KEY = 'fitnyx-reloaded'

function reloadedJustNow() {
  try {
    const last = Number(sessionStorage.getItem(KEY))
    if (Date.now() - last < 60_000) return true
    sessionStorage.setItem(KEY, Date.now())
    return false
  } catch {
    // Without a way to remember, reloading could go on forever.
    return true
  }
}

/**
 * A page that loads when it is first opened. Each release replaces the page
 * files, so a tab opened before a release can ask for one that is gone. The
 * address has already changed by then, and reloading fetches the new release.
 */
export default function lazyPage(load) {
  return lazy(() =>
    load().catch((error) => {
      if (!navigator.onLine || reloadedJustNow()) throw error
      location.reload()
      return new Promise(() => {}) // Keep waiting; the reload takes over.
    }),
  )
}
