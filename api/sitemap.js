import { escapeHtml } from '../server/page.js'
import { publishedPosts } from '../server/posts.js'

const SITE = 'https://fitnyx.in'
const pages = [
  ['/', '1.0', 'weekly'],
  ['/blog', '0.9', 'weekly'],
  ['/filo', '0.8', 'monthly'],
  ['/about', '0.7', 'monthly'],
  ['/help', '0.5', 'monthly'],
  ['/privacy-policy', '0.3', 'yearly'],
  ['/terms-of-service', '0.3', 'yearly'],
  ['/delete-account', '0.3', 'yearly'],
]

const entry = (path, priority, changes, date) =>
  `  <url>
    <loc>${SITE}${escapeHtml(path)}</loc>${date ? `\n    <lastmod>${date}</lastmod>` : ''}
    <changefreq>${changes}</changefreq>
    <priority>${priority}</priority>
  </url>`

/** /sitemap.xml, so search engines find new posts without a deployment. */
export default async function handler(req, res) {
  const posts = await publishedPosts()
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600')
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
  ...pages.map((page) => entry(...page)),
  ...posts.map((p) => entry('/blog/' + p.slug, '0.8', 'yearly', p.date)),
].join('\n')}
</urlset>
`)
}
