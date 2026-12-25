import { renderArticle } from '../server/page.js'
import { publishedPosts } from '../server/posts.js'

// Pages made by the build. They only change with a deployment, which also
// starts this function afresh.
const pages = new Map()
async function builtPage(req, name) {
  if (!pages.has(name)) {
    const { host, cookie } = req.headers
    const local = /^(localhost|127\.0\.0\.1):/.test(host)
    const response = await fetch(
      `${local ? 'http' : 'https'}://${host}/${name}.html`,
      // Preview deployments are behind a sign-in.
      process.env.VERCEL_ENV === 'preview' && cookie
        ? { headers: { cookie } }
        : undefined,
    )
    const html = await response.text()
    if (!html.includes('id="root"')) throw new Error(`No ${name} page`)
    pages.set(name, html)
  }
  return pages.get(name)
}

/** /blog/:slug, always from the latest saved text (see vercel.json). */
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  const post = (await publishedPosts()).find((p) => p.slug === req.query.slug)
  if (!post) {
    // Not cached, so the page appears as soon as it is published.
    res.setHeader('Cache-Control', 'no-store')
    return res.status(404).send(await builtPage(req, '404'))
  }
  res.setHeader(
    'Cache-Control',
    'public, max-age=0, s-maxage=60, stale-while-revalidate=60',
  )
  const template = await builtPage(req, 'article-template')
  return res.status(200).send(renderArticle(template, post))
}
