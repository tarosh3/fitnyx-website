export const routes = [
  ['app', '/#app', 'The app'],
  ['roam', '/#roam', 'Roam'],
  ['plans', '/#plans', 'Plans'],
  ['faq', '/#faq', 'FAQ'],
  ['blog', '/blog', 'Blog'],
]

/** Index of the route on screen, or -1 between them. */
export function whereAmI(pathname) {
  if (pathname.startsWith('/blog')) return routes.length - 1
  if (pathname !== '/') return -1
  return routes.findIndex(([id]) => {
    const box = document.getElementById(id)?.getBoundingClientRect()
    const middle = innerHeight / 2
    return box && box.top <= middle && box.bottom > middle
  })
}
